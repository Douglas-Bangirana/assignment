from pydantic import BaseModel
from typing import Optional
from datetime import datetime
from decimal import Decimal

class ProductBase(BaseModel):
    name: str
    sku: str
    barcode: Optional[str] = None
    description: Optional[str] = None
    category: str
    brand: Optional[str] = None
    unit_of_measure: str = "pieces"
    cost_price: Decimal
    selling_price: Decimal
    minimum_stock_level: int = 10
    maximum_stock_level: int = 1000
    is_perishable: bool = False
    shelf_life_days: Optional[int] = None

class ProductCreate(ProductBase):
    pass

class ProductUpdate(BaseModel):
    name: Optional[str] = None
    sku: Optional[str] = None
    barcode: Optional[str] = None
    description: Optional[str] = None
    category: Optional[str] = None
    brand: Optional[str] = None
    unit_of_measure: Optional[str] = None
    cost_price: Optional[Decimal] = None
    selling_price: Optional[Decimal] = None
    minimum_stock_level: Optional[int] = None
    maximum_stock_level: Optional[int] = None
    is_perishable: Optional[bool] = None
    shelf_life_days: Optional[int] = None
    is_active: Optional[bool] = None

class ProductResponse(ProductBase):
    id: int
    is_active: bool
    created_at: datetime
    updated_at: Optional[datetime]
    
    class Config:
        from_attributes = True