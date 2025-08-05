from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session, joinedload
from typing import List, Optional
from datetime import datetime

from database import get_db
from models.user import User, UserRole
from models.inventory import Inventory
from models.product import Product
from models.transaction import Transaction, TransactionType
from models.alert import Alert, AlertType
from schemas.inventory import InventoryCreate, InventoryUpdate, InventoryResponse
from schemas.transaction import TransactionCreate, TransactionResponse
from utils.auth import get_current_user, require_manager_or_admin
from utils.websocket_manager import manager as ws_manager

router = APIRouter()

@router.get("/", response_model=List[InventoryResponse])
def get_inventory(
    branch_id: Optional[int] = Query(None),
    product_id: Optional[int] = Query(None),
    low_stock_only: bool = Query(False),
    expired_only: bool = Query(False),
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=1000),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    query = db.query(Inventory).options(joinedload(Inventory.product))
    
    # Non-admin users can only see their branch inventory
    if current_user.role != UserRole.ADMIN:
        query = query.filter(Inventory.branch_id == current_user.branch_id)
    elif branch_id:
        query = query.filter(Inventory.branch_id == branch_id)
    
    if product_id:
        query = query.filter(Inventory.product_id == product_id)
    
    if low_stock_only:
        query = query.join(Product).filter(Inventory.quantity <= Product.minimum_stock_level)
    
    if expired_only:
        from datetime import date
        query = query.filter(Inventory.expiry_date < date.today())
    
    inventory = query.offset(skip).limit(limit).all()
    return inventory

@router.get("/{inventory_id}", response_model=InventoryResponse)
def get_inventory_item(
    inventory_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    inventory = db.query(Inventory).options(joinedload(Inventory.product)).filter(
        Inventory.id == inventory_id
    ).first()
    
    if not inventory:
        raise HTTPException(status_code=404, detail="Inventory item not found")
    
    # Non-admin users can only see their branch inventory
    if current_user.role != UserRole.ADMIN and inventory.branch_id != current_user.branch_id:
        raise HTTPException(status_code=403, detail="Access denied")
    
    return inventory

@router.post("/", response_model=InventoryResponse)
def create_inventory_item(
    inventory: InventoryCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    # Employees can only add inventory to their own branch
    if current_user.role == UserRole.EMPLOYEE:
        inventory.branch_id = current_user.branch_id
    
    # Check if inventory item already exists for this product/branch/batch combination
    existing = db.query(Inventory).filter(
        Inventory.product_id == inventory.product_id,
        Inventory.branch_id == inventory.branch_id,
        Inventory.batch_number == inventory.batch_number
    ).first()
    
    if existing:
        raise HTTPException(
            status_code=400, 
            detail="Inventory item already exists for this product/branch/batch combination"
        )
    
    db_inventory = Inventory(**inventory.dict())
    db.add(db_inventory)
    db.commit()
    db.refresh(db_inventory)
    
    # Create transaction record
    transaction = Transaction(
        product_id=inventory.product_id,
        branch_id=inventory.branch_id,
        user_id=current_user.id,
        transaction_type=TransactionType.PURCHASE,
        quantity=inventory.quantity,
        batch_number=inventory.batch_number,
        expiry_date=inventory.expiry_date
    )
    db.add(transaction)
    db.commit()
    
    # Send real-time update
    ws_manager.broadcast_inventory_update(db_inventory)
    
    return db_inventory

@router.put("/{inventory_id}", response_model=InventoryResponse)
def update_inventory_item(
    inventory_id: int,
    inventory_update: InventoryUpdate,
    current_user: User = Depends(require_manager_or_admin),
    db: Session = Depends(get_db)
):
    inventory = db.query(Inventory).filter(Inventory.id == inventory_id).first()
    
    if not inventory:
        raise HTTPException(status_code=404, detail="Inventory item not found")
    
    # Non-admin users can only update their branch inventory
    if current_user.role != UserRole.ADMIN and inventory.branch_id != current_user.branch_id:
        raise HTTPException(status_code=403, detail="Access denied")
    
    old_quantity = inventory.quantity
    
    for field, value in inventory_update.dict(exclude_unset=True).items():
        setattr(inventory, field, value)
    
    db.commit()
    db.refresh(inventory)
    
    # Create adjustment transaction if quantity changed
    if inventory_update.quantity is not None and inventory_update.quantity != old_quantity:
        quantity_diff = inventory.quantity - old_quantity
        transaction = Transaction(
            product_id=inventory.product_id,
            branch_id=inventory.branch_id,
            user_id=current_user.id,
            transaction_type=TransactionType.ADJUSTMENT,
            quantity=quantity_diff,
            notes=f"Manual adjustment by {current_user.full_name}"
        )
        db.add(transaction)
        db.commit()
    
    # Send real-time update
    ws_manager.broadcast_inventory_update(inventory)
    
    return inventory

@router.delete("/{inventory_id}")
def delete_inventory_item(
    inventory_id: int,
    current_user: User = Depends(require_manager_or_admin),
    db: Session = Depends(get_db)
):
    inventory = db.query(Inventory).filter(Inventory.id == inventory_id).first()
    
    if not inventory:
        raise HTTPException(status_code=404, detail="Inventory item not found")
    
    # Non-admin users can only delete their branch inventory
    if current_user.role != UserRole.ADMIN and inventory.branch_id != current_user.branch_id:
        raise HTTPException(status_code=403, detail="Access denied")
    
    db.delete(inventory)
    db.commit()
    
    return {"message": "Inventory item deleted successfully"}

@router.post("/transaction", response_model=TransactionResponse)
def create_transaction(
    transaction: TransactionCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    # Employees can only create transactions for their own branch
    if current_user.role == UserRole.EMPLOYEE:
        transaction.branch_id = current_user.branch_id
    
    # Create transaction
    db_transaction = Transaction(
        **transaction.dict(),
        user_id=current_user.id
    )
    db.add(db_transaction)
    
    # Update inventory based on transaction type
    inventory = db.query(Inventory).filter(
        Inventory.product_id == transaction.product_id,
        Inventory.branch_id == transaction.branch_id,
        Inventory.batch_number == transaction.batch_number
    ).first()
    
    if not inventory and transaction.transaction_type in [TransactionType.PURCHASE, TransactionType.TRANSFER_IN]:
        # Create new inventory item
        inventory = Inventory(
            product_id=transaction.product_id,
            branch_id=transaction.branch_id,
            quantity=0,
            batch_number=transaction.batch_number,
            expiry_date=transaction.expiry_date.date() if transaction.expiry_date else None
        )
        db.add(inventory)
    
    if inventory:
        if transaction.transaction_type in [TransactionType.PURCHASE, TransactionType.TRANSFER_IN, TransactionType.RETURN]:
            inventory.quantity += transaction.quantity
        elif transaction.transaction_type in [TransactionType.SALE, TransactionType.TRANSFER_OUT]:
            if inventory.quantity < transaction.quantity:
                raise HTTPException(status_code=400, detail="Insufficient stock")
            inventory.quantity -= transaction.quantity
        elif transaction.transaction_type == TransactionType.ADJUSTMENT:
            inventory.quantity += transaction.quantity  # Can be negative for adjustments
            
        # Ensure quantity doesn't go negative
        if inventory.quantity < 0:
            raise HTTPException(status_code=400, detail="Transaction would result in negative stock")
    
    db.commit()
    db.refresh(db_transaction)
    
    # Send real-time update
    if inventory:
        ws_manager.broadcast_inventory_update(inventory)
    
    return db_transaction

@router.post("/transfer/{from_branch_id}/{to_branch_id}")
def transfer_inventory(
    from_branch_id: int,
    to_branch_id: int,
    inventory_id: int,
    quantity: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    # Get source inventory
    source_inventory = db.query(Inventory).filter(Inventory.id == inventory_id).first()
    if not source_inventory:
        raise HTTPException(status_code=404, detail="Source inventory not found")
    
    if source_inventory.branch_id != from_branch_id:
        raise HTTPException(status_code=400, detail="Inventory doesn't belong to source branch")
    
    # Check permissions
    if current_user.role == UserRole.EMPLOYEE and current_user.branch_id != from_branch_id:
        raise HTTPException(status_code=403, detail="Can only transfer from your own branch")
    
    if source_inventory.available_quantity < quantity:
        raise HTTPException(status_code=400, detail="Insufficient stock for transfer")
    
    # Create transfer out transaction
    transfer_out = Transaction(
        product_id=source_inventory.product_id,
        branch_id=from_branch_id,
        user_id=current_user.id,
        transaction_type=TransactionType.TRANSFER_OUT,
        quantity=quantity,
        related_branch_id=to_branch_id,
        batch_number=source_inventory.batch_number,
        notes=f"Transfer to branch {to_branch_id}"
    )
    db.add(transfer_out)
    
    # Update source inventory
    source_inventory.quantity -= quantity
    
    # Find or create destination inventory
    dest_inventory = db.query(Inventory).filter(
        Inventory.product_id == source_inventory.product_id,
        Inventory.branch_id == to_branch_id,
        Inventory.batch_number == source_inventory.batch_number
    ).first()
    
    if not dest_inventory:
        dest_inventory = Inventory(
            product_id=source_inventory.product_id,
            branch_id=to_branch_id,
            quantity=0,
            batch_number=source_inventory.batch_number,
            expiry_date=source_inventory.expiry_date,
            location=source_inventory.location
        )
        db.add(dest_inventory)
    
    # Create transfer in transaction
    transfer_in = Transaction(
        product_id=source_inventory.product_id,
        branch_id=to_branch_id,
        user_id=current_user.id,
        transaction_type=TransactionType.TRANSFER_IN,
        quantity=quantity,
        related_branch_id=from_branch_id,
        batch_number=source_inventory.batch_number,
        notes=f"Transfer from branch {from_branch_id}"
    )
    db.add(transfer_in)
    
    # Update destination inventory
    dest_inventory.quantity += quantity
    
    db.commit()
    
    # Send real-time updates
    ws_manager.broadcast_inventory_update(source_inventory)
    ws_manager.broadcast_inventory_update(dest_inventory)
    
    return {"message": f"Successfully transferred {quantity} units from branch {from_branch_id} to branch {to_branch_id}"}