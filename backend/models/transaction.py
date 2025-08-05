from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Enum, Text, Numeric
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from database import Base
import enum

class TransactionType(enum.Enum):
    PURCHASE = "purchase"      # Adding stock
    SALE = "sale"             # Removing stock due to sale
    TRANSFER_OUT = "transfer_out"  # Sending to another branch
    TRANSFER_IN = "transfer_in"    # Receiving from another branch
    ADJUSTMENT = "adjustment"      # Manual adjustment (damage, loss, etc.)
    RETURN = "return"             # Customer return

class Transaction(Base):
    __tablename__ = "transactions"
    
    id = Column(Integer, primary_key=True, index=True)
    product_id = Column(Integer, ForeignKey("products.id"), nullable=False)
    branch_id = Column(Integer, ForeignKey("branches.id"), nullable=False)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    transaction_type = Column(Enum(TransactionType), nullable=False)
    quantity = Column(Integer, nullable=False)
    unit_price = Column(Numeric(10, 2))
    total_amount = Column(Numeric(10, 2))
    reference_number = Column(String)  # Invoice number, PO number, etc.
    notes = Column(Text)
    related_branch_id = Column(Integer, ForeignKey("branches.id"))  # For transfers
    batch_number = Column(String)
    expiry_date = Column(DateTime)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    # Relationships
    product = relationship("Product", back_populates="transactions")
    branch = relationship("Branch", back_populates="transactions", foreign_keys=[branch_id])
    related_branch = relationship("Branch", foreign_keys=[related_branch_id])
    user = relationship("User", back_populates="transactions")