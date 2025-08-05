from fastapi import APIRouter, WebSocket, WebSocketDisconnect, Depends, Query
from sqlalchemy.orm import Session
import json

from database import get_db
from models.user import User
from utils.websocket_manager import manager
from utils.auth import verify_token

router = APIRouter()

@router.websocket("/connect")
async def websocket_endpoint(
    websocket: WebSocket,
    token: str = Query(...),
    db: Session = Depends(get_db)
):
    try:
        # Verify token and get user
        username = verify_token(token)
        user = db.query(User).filter(User.username == username).first()
        
        if not user or not user.is_active:
            await websocket.close(code=4001, reason="Invalid or inactive user")
            return
        
        await manager.connect(websocket, user.id, user.branch_id)
        
        # Send connection confirmation
        await manager.send_personal_message(
            json.dumps({
                "type": "connection_established",
                "message": f"Connected to branch {user.branch_id}",
                "user_id": user.id,
                "branch_id": user.branch_id
            }),
            websocket
        )
        
        try:
            while True:
                # Keep connection alive and handle incoming messages
                data = await websocket.receive_text()
                message_data = json.loads(data)
                
                # Handle ping/pong for connection health
                if message_data.get("type") == "ping":
                    await manager.send_personal_message(
                        json.dumps({"type": "pong"}),
                        websocket
                    )
                
        except WebSocketDisconnect:
            manager.disconnect(websocket)
            
    except Exception as e:
        await websocket.close(code=4002, reason=f"Authentication failed: {str(e)}")

@router.get("/connections")
async def get_active_connections():
    """Get information about active WebSocket connections (for debugging)"""
    return {
        "total_connections": sum(len(connections) for connections in manager.active_connections.values()),
        "connections_by_branch": {
            branch_id: len(connections) 
            for branch_id, connections in manager.active_connections.items()
        }
    }