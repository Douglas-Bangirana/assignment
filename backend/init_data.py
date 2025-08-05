#!/usr/bin/env python3
"""
Initialize demo data for the inventory management system.
This script creates sample branches, users, products, and inventory data.
"""

import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from sqlalchemy.orm import Session
from database import SessionLocal, engine
from models.user import User, UserRole
from models.branch import Branch
from models.product import Product
from models.inventory import Inventory
from models.transaction import Transaction, TransactionType
from utils.auth import get_password_hash
from datetime import date, datetime, timedelta

def create_demo_data():
    """Create demo data for the system."""
    db = SessionLocal()
    
    try:
        # Check if data already exists
        if db.query(User).first():
            print("Demo data already exists. Skipping initialization.")
            return
        
        print("Creating demo data...")
        
        # Create branches
        branches = [
            Branch(
                name="New York Headquarters",
                code="NY-HQ",
                country="United States",
                city="New York",
                address="123 Business Ave, New York, NY 10001",
                phone="+1-555-0101",
                email="ny@company.com",
                manager_name="John Smith"
            ),
            Branch(
                name="London Office",
                code="LON-01",
                country="United Kingdom", 
                city="London",
                address="456 Commerce St, London EC1A 1BB, UK",
                phone="+44-20-7946-0958",
                email="london@company.com",
                manager_name="Sarah Johnson"
            ),
            Branch(
                name="Tokyo Branch",
                code="TKY-01",
                country="Japan",
                city="Tokyo",
                address="789 Business District, Tokyo 100-0001, Japan",
                phone="+81-3-1234-5678",
                email="tokyo@company.com",
                manager_name="Hiroshi Tanaka"
            )
        ]
        
        for branch in branches:
            db.add(branch)
        db.commit()
        
        # Create users
        users = [
            User(
                username="admin",
                email="admin@company.com",
                hashed_password=get_password_hash("admin123"),
                full_name="System Administrator",
                role=UserRole.ADMIN,
                branch_id=1
            ),
            User(
                username="manager",
                email="manager@company.com",
                hashed_password=get_password_hash("manager123"),
                full_name="Branch Manager",
                role=UserRole.MANAGER,
                branch_id=1
            ),
            User(
                username="employee",
                email="employee@company.com",
                hashed_password=get_password_hash("employee123"),
                full_name="Store Employee",
                role=UserRole.EMPLOYEE,
                branch_id=1
            ),
            User(
                username="london_manager",
                email="london.manager@company.com",
                hashed_password=get_password_hash("london123"),
                full_name="London Manager",
                role=UserRole.MANAGER,
                branch_id=2
            ),
            User(
                username="tokyo_employee",
                email="tokyo.employee@company.com",
                hashed_password=get_password_hash("tokyo123"),
                full_name="Tokyo Employee",
                role=UserRole.EMPLOYEE,
                branch_id=3
            )
        ]
        
        for user in users:
            db.add(user)
        db.commit()
        
        # Create products
        products = [
            Product(
                name="Wireless Bluetooth Headphones",
                sku="WBH-001",
                barcode="1234567890123",
                description="Premium wireless headphones with noise cancellation",
                category="Electronics",
                brand="TechCorp",
                unit_of_measure="pieces",
                cost_price=75.00,
                selling_price=149.99,
                minimum_stock_level=10,
                maximum_stock_level=100,
                is_perishable=False
            ),
            Product(
                name="Organic Coffee Beans",
                sku="OCB-001",
                barcode="2345678901234",
                description="Premium organic coffee beans from Colombia",
                category="Food & Beverage",
                brand="CoffeeMaster",
                unit_of_measure="kg",
                cost_price=12.50,
                selling_price=24.99,
                minimum_stock_level=20,
                maximum_stock_level=200,
                is_perishable=True,
                shelf_life_days=365
            ),
            Product(
                name="Smartphone Case",
                sku="SPC-001",
                barcode="3456789012345",
                description="Protective case for smartphones",
                category="Electronics",
                brand="ProtectPro",
                unit_of_measure="pieces",
                cost_price=8.00,
                selling_price=19.99,
                minimum_stock_level=25,
                maximum_stock_level=150,
                is_perishable=False
            ),
            Product(
                name="Vitamin C Tablets",
                sku="VCT-001",
                barcode="4567890123456",
                description="Vitamin C supplement tablets 1000mg",
                category="Health",
                brand="HealthPlus",
                unit_of_measure="bottles",
                cost_price=6.00,
                selling_price=14.99,
                minimum_stock_level=30,
                maximum_stock_level=120,
                is_perishable=True,
                shelf_life_days=730
            ),
            Product(
                name="Office Notebook",
                sku="ONB-001",
                barcode="5678901234567",
                description="A4 spiral bound notebook for office use",
                category="Office Supplies",
                brand="PaperCorp",
                unit_of_measure="pieces",
                cost_price=2.50,
                selling_price=6.99,
                minimum_stock_level=50,
                maximum_stock_level=300,
                is_perishable=False
            )
        ]
        
        for product in products:
            db.add(product)
        db.commit()
        
        # Create inventory items
        inventory_items = [
            # New York branch
            Inventory(product_id=1, branch_id=1, quantity=45, batch_number="WBH-2024-001", location="A1-01"),
            Inventory(product_id=2, branch_id=1, quantity=85, batch_number="OCB-2024-001", 
                     expiry_date=date.today() + timedelta(days=300), location="B2-03"),
            Inventory(product_id=3, branch_id=1, quantity=120, batch_number="SPC-2024-001", location="A1-02"),
            Inventory(product_id=4, branch_id=1, quantity=65, batch_number="VCT-2024-001", 
                     expiry_date=date.today() + timedelta(days=600), location="C1-01"),
            Inventory(product_id=5, branch_id=1, quantity=180, batch_number="ONB-2024-001", location="D1-01"),
            
            # London branch
            Inventory(product_id=1, branch_id=2, quantity=30, batch_number="WBH-2024-002", location="L-A1-01"),
            Inventory(product_id=2, branch_id=2, quantity=60, batch_number="OCB-2024-002", 
                     expiry_date=date.today() + timedelta(days=280), location="L-B2-03"),
            Inventory(product_id=3, branch_id=2, quantity=95, batch_number="SPC-2024-002", location="L-A1-02"),
            
            # Tokyo branch
            Inventory(product_id=1, branch_id=3, quantity=25, batch_number="WBH-2024-003", location="T-A1-01"),
            Inventory(product_id=4, branch_id=3, quantity=40, batch_number="VCT-2024-003", 
                     expiry_date=date.today() + timedelta(days=550), location="T-C1-01"),
            Inventory(product_id=5, branch_id=3, quantity=200, batch_number="ONB-2024-003", location="T-D1-01"),
        ]
        
        for item in inventory_items:
            db.add(item)
        db.commit()
        
        # Create some sample transactions
        transactions = [
            Transaction(
                product_id=1, branch_id=1, user_id=1,
                transaction_type=TransactionType.PURCHASE,
                quantity=50, unit_price=75.00, total_amount=3750.00,
                reference_number="PO-2024-001",
                notes="Initial stock purchase",
                batch_number="WBH-2024-001"
            ),
            Transaction(
                product_id=2, branch_id=1, user_id=2,
                transaction_type=TransactionType.SALE,
                quantity=5, unit_price=24.99, total_amount=124.95,
                reference_number="INV-2024-001",
                notes="Retail sale",
                batch_number="OCB-2024-001"
            ),
            Transaction(
                product_id=3, branch_id=1, user_id=3,
                transaction_type=TransactionType.TRANSFER_OUT,
                quantity=25, related_branch_id=2,
                reference_number="TRF-2024-001",
                notes="Transfer to London branch",
                batch_number="SPC-2024-001"
            )
        ]
        
        for transaction in transactions:
            db.add(transaction)
        db.commit()
        
        print("✅ Demo data created successfully!")
        print(f"   - {len(branches)} branches")
        print(f"   - {len(users)} users") 
        print(f"   - {len(products)} products")
        print(f"   - {len(inventory_items)} inventory items")
        print(f"   - {len(transactions)} transactions")
        
    except Exception as e:
        print(f"❌ Error creating demo data: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    create_demo_data()