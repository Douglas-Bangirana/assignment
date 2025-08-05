from pydantic import BaseModel
from typing import Optional
from datetime import datetime
from models.alert import AlertType

class AlertResponse(BaseModel):
    id: int
    alert_type: AlertType
    title: str
    message: str
    product_id: Optional[int]
    branch_id: Optional[int]
    inventory_id: Optional[int]
    priority: str
    is_read: bool
    is_resolved: bool
    created_at: datetime
    resolved_at: Optional[datetime]
    
    class Config:
        from_attributes = True