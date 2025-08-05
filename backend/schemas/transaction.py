from pydantic import BaseModel
from typing import Optional
from datetime import datetime
from decimal import Decimal
from models.transaction import TransactionType

class TransactionBase(BaseModel):
    product_id: int
    branch_id: int
    transaction_type: TransactionType
    quantity: int
    unit_price: Optional[Decimal] = None
    total_amount: Optional[Decimal] = None
    reference_number: Optional[str] = None
    notes: Optional[str] = None
    related_branch_id: Optional[int] = None
    batch_number: Optional[str] = None
    expiry_date: Optional[datetime] = None

class TransactionCreate(TransactionBase):
    pass

class TransactionResponse(TransactionBase):
    id: int
    user_id: int
    created_at: datetime
    
    class Config:
        from_attributes = True