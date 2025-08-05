from sqlalchemy import Column, Integer, String, DateTime, Text, Numeric, Boolean
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from database import Base

class Product(Base):
    __tablename__ = "products"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False, index=True)
    sku = Column(String, unique=True, nullable=False, index=True)
    barcode = Column(String, unique=True, index=True)
    description = Column(Text)
    category = Column(String, nullable=False, index=True)
    brand = Column(String)
    unit_of_measure = Column(String, default="pieces")  # pieces, kg, liters, etc.
    cost_price = Column(Numeric(10, 2), nullable=False)
    selling_price = Column(Numeric(10, 2), nullable=False)
    minimum_stock_level = Column(Integer, default=10)
    maximum_stock_level = Column(Integer, default=1000)
    is_perishable = Column(Boolean, default=False)
    shelf_life_days = Column(Integer)  # For perishable items
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # Relationships
    inventories = relationship("Inventory", back_populates="product")
    transactions = relationship("Transaction", back_populates="product")