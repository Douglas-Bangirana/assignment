from pydantic import BaseModel
from typing import Optional
from datetime import datetime, date

class InventoryBase(BaseModel):
    product_id: int
    branch_id: int
    quantity: int
    reserved_quantity: int = 0
    batch_number: Optional[str] = None
    expiry_date: Optional[date] = None
    location: Optional[str] = None

class InventoryCreate(InventoryBase):
    pass

class InventoryUpdate(BaseModel):
    quantity: Optional[int] = None
    reserved_quantity: Optional[int] = None
    batch_number: Optional[str] = None
    expiry_date: Optional[date] = None
    location: Optional[str] = None

class InventoryResponse(InventoryBase):
    id: int
    last_updated: datetime
    available_quantity: int
    is_low_stock: bool
    is_expired: bool
    days_to_expiry: Optional[int]
    
    class Config:
        from_attributes = True