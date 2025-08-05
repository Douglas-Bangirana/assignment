from fastapi import WebSocket
from typing import List, Dict
import json
import asyncio
from datetime import datetime

class ConnectionManager:
    def __init__(self):
        # Store connections by branch_id
        self.active_connections: Dict[int, List[WebSocket]] = {}
        # Store user info for each connection
        self.connection_info: Dict[WebSocket, dict] = {}
    
    async def connect(self, websocket: WebSocket, user_id: int, branch_id: int):
        await websocket.accept()
        
        if branch_id not in self.active_connections:
            self.active_connections[branch_id] = []
        
        self.active_connections[branch_id].append(websocket)
        self.connection_info[websocket] = {
            "user_id": user_id,
            "branch_id": branch_id,
            "connected_at": datetime.now()
        }
    
    def disconnect(self, websocket: WebSocket):
        if websocket in self.connection_info:
            branch_id = self.connection_info[websocket]["branch_id"]
            if branch_id in self.active_connections:
                self.active_connections[branch_id].remove(websocket)
                if not self.active_connections[branch_id]:
                    del self.active_connections[branch_id]
            del self.connection_info[websocket]
    
    async def send_personal_message(self, message: str, websocket: WebSocket):
        try:
            await websocket.send_text(message)
        except:
            self.disconnect(websocket)
    
    async def broadcast_to_branch(self, message: str, branch_id: int):
        if branch_id in self.active_connections:
            disconnected = []
            for connection in self.active_connections[branch_id]:
                try:
                    await connection.send_text(message)
                except:
                    disconnected.append(connection)
            
            # Clean up disconnected connections
            for connection in disconnected:
                self.disconnect(connection)
    
    async def broadcast_to_all(self, message: str):
        for branch_id in list(self.active_connections.keys()):
            await self.broadcast_to_branch(message, branch_id)
    
    def broadcast_inventory_update(self, inventory):
        """Send inventory update to relevant branch"""
        message = {
            "type": "inventory_update",
            "data": {
                "id": inventory.id,
                "product_id": inventory.product_id,
                "branch_id": inventory.branch_id,
                "quantity": inventory.quantity,
                "available_quantity": inventory.available_quantity,
                "is_low_stock": inventory.is_low_stock,
                "is_expired": inventory.is_expired,
                "last_updated": inventory.last_updated.isoformat()
            },
            "timestamp": datetime.now().isoformat()
        }
        
        # Use asyncio to run the async function
        asyncio.create_task(
            self.broadcast_to_branch(json.dumps(message), inventory.branch_id)
        )
    
    def broadcast_alert(self, alert):
        """Send alert to relevant branch or all branches"""
        message = {
            "type": "alert",
            "data": {
                "id": alert.id,
                "alert_type": alert.alert_type.value,
                "title": alert.title,
                "message": alert.message,
                "priority": alert.priority,
                "branch_id": alert.branch_id,
                "product_id": alert.product_id,
                "created_at": alert.created_at.isoformat()
            },
            "timestamp": datetime.now().isoformat()
        }
        
        if alert.branch_id:
            asyncio.create_task(
                self.broadcast_to_branch(json.dumps(message), alert.branch_id)
            )
        else:
            # System-wide alert
            asyncio.create_task(
                self.broadcast_to_all(json.dumps(message))
            )
    
    def broadcast_transaction(self, transaction):
        """Send transaction update to relevant branch"""
        message = {
            "type": "transaction",
            "data": {
                "id": transaction.id,
                "product_id": transaction.product_id,
                "branch_id": transaction.branch_id,
                "transaction_type": transaction.transaction_type.value,
                "quantity": transaction.quantity,
                "user_id": transaction.user_id,
                "created_at": transaction.created_at.isoformat()
            },
            "timestamp": datetime.now().isoformat()
        }
        
        asyncio.create_task(
            self.broadcast_to_branch(json.dumps(message), transaction.branch_id)
        )

manager = ConnectionManager()