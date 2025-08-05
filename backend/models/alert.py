from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Enum, Text, Boolean
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from database import Base
import enum

class AlertType(enum.Enum):
    LOW_STOCK = "low_stock"
    EXPIRY_WARNING = "expiry_warning"
    EXPIRED = "expired"
    OVERSTOCK = "overstock"
    SYSTEM = "system"

class Alert(Base):
    __tablename__ = "alerts"
    
    id = Column(Integer, primary_key=True, index=True)
    alert_type = Column(Enum(AlertType), nullable=False)
    title = Column(String, nullable=False)
    message = Column(Text, nullable=False)
    product_id = Column(Integer, ForeignKey("products.id"))
    branch_id = Column(Integer, ForeignKey("branches.id"))
    inventory_id = Column(Integer, ForeignKey("inventory.id"))
    priority = Column(String, default="medium")  # low, medium, high, critical
    is_read = Column(Boolean, default=False)
    is_resolved = Column(Boolean, default=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    resolved_at = Column(DateTime(timezone=True))
    
    # Relationships
    product = relationship("Product")
    branch = relationship("Branch")
    inventory = relationship("Inventory")