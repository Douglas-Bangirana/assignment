import asyncio
from datetime import datetime, date, timedelta
from sqlalchemy.orm import Session
from sqlalchemy import and_
import threading
import time

from database import SessionLocal
from models.inventory import Inventory
from models.product import Product
from models.alert import Alert, AlertType
from utils.websocket_manager import manager

def create_alert(db: Session, alert_type: AlertType, title: str, message: str, 
                priority: str = "medium", product_id: int = None, 
                branch_id: int = None, inventory_id: int = None):
    """Create a new alert"""
    alert = Alert(
        alert_type=alert_type,
        title=title,
        message=message,
        priority=priority,
        product_id=product_id,
        branch_id=branch_id,
        inventory_id=inventory_id
    )
    db.add(alert)
    db.commit()
    db.refresh(alert)
    
    # Broadcast alert via WebSocket
    manager.broadcast_alert(alert)
    
    return alert

def check_low_stock_alerts():
    """Check for low stock items and create alerts"""
    db = SessionLocal()
    try:
        # Get all inventory items with low stock
        low_stock_items = db.query(Inventory, Product).join(Product).filter(
            Inventory.quantity <= Product.minimum_stock_level,
            Inventory.quantity > 0  # Don't alert for zero stock (that's out of stock)
        ).all()
        
        for inventory, product in low_stock_items:
            # Check if alert already exists for this inventory item
            existing_alert = db.query(Alert).filter(
                and_(
                    Alert.alert_type == AlertType.LOW_STOCK,
                    Alert.inventory_id == inventory.id,
                    Alert.is_resolved == False
                )
            ).first()
            
            if not existing_alert:
                create_alert(
                    db=db,
                    alert_type=AlertType.LOW_STOCK,
                    title=f"Low Stock Alert - {product.name}",
                    message=f"Product {product.name} (SKU: {product.sku}) is running low. Current stock: {inventory.quantity}, Minimum level: {product.minimum_stock_level}",
                    priority="high" if inventory.quantity <= product.minimum_stock_level * 0.5 else "medium",
                    product_id=product.id,
                    branch_id=inventory.branch_id,
                    inventory_id=inventory.id
                )
    finally:
        db.close()

def check_expiry_alerts():
    """Check for items expiring soon and create alerts"""
    db = SessionLocal()
    try:
        today = date.today()
        warning_date = today + timedelta(days=7)  # 7 days warning
        
        # Items expiring within 7 days
        expiring_items = db.query(Inventory, Product).join(Product).filter(
            and_(
                Inventory.expiry_date.isnot(None),
                Inventory.expiry_date <= warning_date,
                Inventory.expiry_date > today,
                Inventory.quantity > 0
            )
        ).all()
        
        for inventory, product in expiring_items:
            # Check if alert already exists
            existing_alert = db.query(Alert).filter(
                and_(
                    Alert.alert_type == AlertType.EXPIRY_WARNING,
                    Alert.inventory_id == inventory.id,
                    Alert.is_resolved == False
                )
            ).first()
            
            if not existing_alert:
                days_to_expiry = (inventory.expiry_date - today).days
                priority = "critical" if days_to_expiry <= 2 else "high" if days_to_expiry <= 5 else "medium"
                
                create_alert(
                    db=db,
                    alert_type=AlertType.EXPIRY_WARNING,
                    title=f"Expiry Warning - {product.name}",
                    message=f"Product {product.name} (Batch: {inventory.batch_number}) will expire in {days_to_expiry} day(s) on {inventory.expiry_date}. Quantity: {inventory.quantity}",
                    priority=priority,
                    product_id=product.id,
                    branch_id=inventory.branch_id,
                    inventory_id=inventory.id
                )
        
        # Items already expired
        expired_items = db.query(Inventory, Product).join(Product).filter(
            and_(
                Inventory.expiry_date.isnot(None),
                Inventory.expiry_date < today,
                Inventory.quantity > 0
            )
        ).all()
        
        for inventory, product in expired_items:
            # Check if alert already exists
            existing_alert = db.query(Alert).filter(
                and_(
                    Alert.alert_type == AlertType.EXPIRED,
                    Alert.inventory_id == inventory.id,
                    Alert.is_resolved == False
                )
            ).first()
            
            if not existing_alert:
                days_expired = (today - inventory.expiry_date).days
                
                create_alert(
                    db=db,
                    alert_type=AlertType.EXPIRED,
                    title=f"Expired Product - {product.name}",
                    message=f"Product {product.name} (Batch: {inventory.batch_number}) expired {days_expired} day(s) ago on {inventory.expiry_date}. Quantity: {inventory.quantity}. Immediate action required!",
                    priority="critical",
                    product_id=product.id,
                    branch_id=inventory.branch_id,
                    inventory_id=inventory.id
                )
                
    finally:
        db.close()

def check_overstock_alerts():
    """Check for overstocked items"""
    db = SessionLocal()
    try:
        overstocked_items = db.query(Inventory, Product).join(Product).filter(
            Inventory.quantity >= Product.maximum_stock_level
        ).all()
        
        for inventory, product in overstocked_items:
            # Check if alert already exists
            existing_alert = db.query(Alert).filter(
                and_(
                    Alert.alert_type == AlertType.OVERSTOCK,
                    Alert.inventory_id == inventory.id,
                    Alert.is_resolved == False
                )
            ).first()
            
            if not existing_alert:
                create_alert(
                    db=db,
                    alert_type=AlertType.OVERSTOCK,
                    title=f"Overstock Alert - {product.name}",
                    message=f"Product {product.name} (SKU: {product.sku}) is overstocked. Current stock: {inventory.quantity}, Maximum level: {product.maximum_stock_level}",
                    priority="low",
                    product_id=product.id,
                    branch_id=inventory.branch_id,
                    inventory_id=inventory.id
                )
    finally:
        db.close()

def run_periodic_checks():
    """Run periodic checks for alerts"""
    while True:
        try:
            print(f"Running periodic checks at {datetime.now()}")
            check_low_stock_alerts()
            check_expiry_alerts()
            check_overstock_alerts()
            
            # Sleep for 1 hour
            time.sleep(3600)
            
        except Exception as e:
            print(f"Error in periodic checks: {e}")
            time.sleep(300)  # Sleep for 5 minutes on error

def start_background_tasks():
    """Start background tasks for monitoring"""
    # Start periodic checks in a separate thread
    thread = threading.Thread(target=run_periodic_checks, daemon=True)
    thread.start()
    print("Background monitoring tasks started")