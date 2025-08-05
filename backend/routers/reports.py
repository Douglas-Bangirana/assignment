from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from sqlalchemy import func, and_, or_
from typing import List, Optional
from datetime import datetime, date, timedelta

from database import get_db
from models.user import User, UserRole
from models.inventory import Inventory
from models.product import Product
from models.transaction import Transaction, TransactionType
from models.branch import Branch
from models.alert import Alert, AlertType
from utils.auth import get_current_user

router = APIRouter()

@router.get("/dashboard")
def get_dashboard_stats(
    branch_id: Optional[int] = Query(None),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    # Filter by branch based on user role
    branch_filter = []
    if current_user.role != UserRole.ADMIN:
        branch_filter.append(Inventory.branch_id == current_user.branch_id)
    elif branch_id:
        branch_filter.append(Inventory.branch_id == branch_id)
    
    # Total products
    total_products = db.query(Product).filter(Product.is_active == True).count()
    
    # Total inventory value
    inventory_value = db.query(
        func.sum(Inventory.quantity * Product.cost_price)
    ).join(Product).filter(
        and_(*branch_filter) if branch_filter else True
    ).scalar() or 0
    
    # Low stock items
    low_stock_count = db.query(Inventory).join(Product).filter(
        and_(
            Inventory.quantity <= Product.minimum_stock_level,
            *branch_filter
        ) if branch_filter else Inventory.quantity <= Product.minimum_stock_level
    ).count()
    
    # Expired items
    expired_count = db.query(Inventory).filter(
        and_(
            Inventory.expiry_date < date.today(),
            *branch_filter
        ) if branch_filter else Inventory.expiry_date < date.today()
    ).count()
    
    # Items expiring soon (within 7 days)
    expiring_soon_count = db.query(Inventory).filter(
        and_(
            Inventory.expiry_date.between(date.today(), date.today() + timedelta(days=7)),
            *branch_filter
        ) if branch_filter else Inventory.expiry_date.between(date.today(), date.today() + timedelta(days=7))
    ).count()
    
    # Recent transactions (last 7 days)
    recent_transactions = db.query(func.count(Transaction.id)).filter(
        and_(
            Transaction.created_at >= datetime.now() - timedelta(days=7),
            Transaction.branch_id == current_user.branch_id if current_user.role != UserRole.ADMIN else True
        )
    ).scalar() or 0
    
    # Active alerts
    active_alerts = db.query(Alert).filter(
        and_(
            Alert.is_resolved == False,
            Alert.branch_id == current_user.branch_id if current_user.role != UserRole.ADMIN else True
        )
    ).count()
    
    return {
        "total_products": total_products,
        "inventory_value": float(inventory_value),
        "low_stock_count": low_stock_count,
        "expired_count": expired_count,
        "expiring_soon_count": expiring_soon_count,
        "recent_transactions": recent_transactions,
        "active_alerts": active_alerts
    }

@router.get("/low-stock")
def get_low_stock_items(
    branch_id: Optional[int] = Query(None),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    query = db.query(Inventory, Product).join(Product).filter(
        Inventory.quantity <= Product.minimum_stock_level
    )
    
    if current_user.role != UserRole.ADMIN:
        query = query.filter(Inventory.branch_id == current_user.branch_id)
    elif branch_id:
        query = query.filter(Inventory.branch_id == branch_id)
    
    results = query.all()
    
    return [
        {
            "inventory_id": inventory.id,
            "product_name": product.name,
            "sku": product.sku,
            "current_quantity": inventory.quantity,
            "minimum_level": product.minimum_stock_level,
            "branch_id": inventory.branch_id
        }
        for inventory, product in results
    ]

@router.get("/expiry-report")
def get_expiry_report(
    days_ahead: int = Query(30, ge=1, le=365),
    branch_id: Optional[int] = Query(None),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    end_date = date.today() + timedelta(days=days_ahead)
    
    query = db.query(Inventory, Product).join(Product).filter(
        and_(
            Inventory.expiry_date.isnot(None),
            Inventory.expiry_date <= end_date,
            Inventory.quantity > 0
        )
    )
    
    if current_user.role != UserRole.ADMIN:
        query = query.filter(Inventory.branch_id == current_user.branch_id)
    elif branch_id:
        query = query.filter(Inventory.branch_id == branch_id)
    
    results = query.order_by(Inventory.expiry_date).all()
    
    return [
        {
            "inventory_id": inventory.id,
            "product_name": product.name,
            "sku": product.sku,
            "batch_number": inventory.batch_number,
            "quantity": inventory.quantity,
            "expiry_date": inventory.expiry_date,
            "days_to_expiry": (inventory.expiry_date - date.today()).days,
            "branch_id": inventory.branch_id,
            "is_expired": inventory.expiry_date < date.today()
        }
        for inventory, product in results
    ]

@router.get("/transaction-history")
def get_transaction_history(
    start_date: Optional[date] = Query(None),
    end_date: Optional[date] = Query(None),
    transaction_type: Optional[TransactionType] = Query(None),
    product_id: Optional[int] = Query(None),
    branch_id: Optional[int] = Query(None),
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=1000),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    query = db.query(Transaction, Product, User).join(Product).join(User)
    
    # Date filters
    if start_date:
        query = query.filter(Transaction.created_at >= start_date)
    if end_date:
        query = query.filter(Transaction.created_at <= end_date)
    
    # Transaction type filter
    if transaction_type:
        query = query.filter(Transaction.transaction_type == transaction_type)
    
    # Product filter
    if product_id:
        query = query.filter(Transaction.product_id == product_id)
    
    # Branch filter based on user role
    if current_user.role != UserRole.ADMIN:
        query = query.filter(Transaction.branch_id == current_user.branch_id)
    elif branch_id:
        query = query.filter(Transaction.branch_id == branch_id)
    
    results = query.order_by(Transaction.created_at.desc()).offset(skip).limit(limit).all()
    
    return [
        {
            "id": transaction.id,
            "product_name": product.name,
            "sku": product.sku,
            "transaction_type": transaction.transaction_type,
            "quantity": transaction.quantity,
            "unit_price": float(transaction.unit_price) if transaction.unit_price else None,
            "total_amount": float(transaction.total_amount) if transaction.total_amount else None,
            "reference_number": transaction.reference_number,
            "notes": transaction.notes,
            "user_name": user.full_name,
            "branch_id": transaction.branch_id,
            "created_at": transaction.created_at
        }
        for transaction, product, user in results
    ]

@router.get("/inventory-valuation")
def get_inventory_valuation(
    branch_id: Optional[int] = Query(None),
    category: Optional[str] = Query(None),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    query = db.query(
        Product.category,
        func.sum(Inventory.quantity * Product.cost_price).label('total_cost_value'),
        func.sum(Inventory.quantity * Product.selling_price).label('total_selling_value'),
        func.sum(Inventory.quantity).label('total_quantity'),
        func.count(Inventory.id).label('item_count')
    ).join(Inventory).group_by(Product.category)
    
    if current_user.role != UserRole.ADMIN:
        query = query.filter(Inventory.branch_id == current_user.branch_id)
    elif branch_id:
        query = query.filter(Inventory.branch_id == branch_id)
    
    if category:
        query = query.filter(Product.category == category)
    
    results = query.all()
    
    return [
        {
            "category": result.category,
            "total_cost_value": float(result.total_cost_value or 0),
            "total_selling_value": float(result.total_selling_value or 0),
            "total_quantity": int(result.total_quantity or 0),
            "item_count": result.item_count,
            "potential_profit": float((result.total_selling_value or 0) - (result.total_cost_value or 0))
        }
        for result in results
    ]

@router.get("/sales-analytics")
def get_sales_analytics(
    start_date: Optional[date] = Query(None),
    end_date: Optional[date] = Query(None),
    branch_id: Optional[int] = Query(None),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if not start_date:
        start_date = date.today() - timedelta(days=30)
    if not end_date:
        end_date = date.today()
    
    query = db.query(
        func.date(Transaction.created_at).label('date'),
        func.sum(Transaction.quantity).label('total_quantity'),
        func.sum(Transaction.total_amount).label('total_amount'),
        func.count(Transaction.id).label('transaction_count')
    ).filter(
        and_(
            Transaction.transaction_type == TransactionType.SALE,
            Transaction.created_at >= start_date,
            Transaction.created_at <= end_date
        )
    ).group_by(func.date(Transaction.created_at))
    
    if current_user.role != UserRole.ADMIN:
        query = query.filter(Transaction.branch_id == current_user.branch_id)
    elif branch_id:
        query = query.filter(Transaction.branch_id == branch_id)
    
    results = query.order_by(func.date(Transaction.created_at)).all()
    
    return [
        {
            "date": result.date,
            "total_quantity": int(result.total_quantity or 0),
            "total_amount": float(result.total_amount or 0),
            "transaction_count": result.transaction_count
        }
        for result in results
    ]