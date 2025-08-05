from sqlalchemy import Column, Integer, String, DateTime, Text
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from database import Base

class Branch(Base):
    __tablename__ = "branches"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False, index=True)
    code = Column(String, unique=True, nullable=False, index=True)
    country = Column(String, nullable=False)
    city = Column(String, nullable=False)
    address = Column(Text)
    phone = Column(String)
    email = Column(String)
    manager_name = Column(String)
    is_active = Column(String, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # Relationships
    users = relationship("User", back_populates="branch")
    inventories = relationship("Inventory", back_populates="branch")
    transactions = relationship("Transaction", back_populates="branch")