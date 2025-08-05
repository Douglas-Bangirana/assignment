from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Date, Numeric, UniqueConstraint
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from database import Base

class Inventory(Base):
    __tablename__ = "inventory"
    
    id = Column(Integer, primary_key=True, index=True)
    product_id = Column(Integer, ForeignKey("products.id"), nullable=False)
    branch_id = Column(Integer, ForeignKey("branches.id"), nullable=False)
    quantity = Column(Integer, nullable=False, default=0)
    reserved_quantity = Column(Integer, default=0)  # For pending orders
    batch_number = Column(String)
    expiry_date = Column(Date)
    location = Column(String)  # Warehouse location/section
    last_updated = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
    
    # Relationships
    product = relationship("Product", back_populates="inventories")
    branch = relationship("Branch", back_populates="inventories")
    
    # Ensure unique product per branch per batch
    __table_args__ = (
        UniqueConstraint('product_id', 'branch_id', 'batch_number', name='unique_product_branch_batch'),
    )
    
    @property
    def available_quantity(self):
        return self.quantity - self.reserved_quantity
    
    @property
    def is_low_stock(self):
        return self.quantity <= self.product.minimum_stock_level
    
    @property
    def is_expired(self):
        if not self.expiry_date:
            return False
        from datetime import date
        return self.expiry_date < date.today()
    
    @property
    def days_to_expiry(self):
        if not self.expiry_date:
            return None
        from datetime import date
        return (self.expiry_date - date.today()).days