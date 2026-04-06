import uuid

from fastapi import APIRouter, WebSocket, WebSocketDisconnect

from app.realtime.ws_manager import manager
from app.services.auth_service import decode_access_token

router = APIRouter()


@router.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket, token: str = ""):
    """
    WebSocket endpoint for real-time messaging.
    Connect with: ws://host/ws?token=<jwt_access_token>
    """
    # Authenticate via JWT token in query param
    payload = decode_access_token(token)
    if not payload:
        await websocket.close(code=4001, reason="Invalid token")
        return

    user_id = uuid.UUID(payload["sub"])
    await manager.connect(user_id, websocket)

    try:
        while True:
            data = await websocket.receive_json()

            # Handle client-side events
            if data.get("type") == "typing":
                match_id = data.get("match_id")
                target_user_id = data.get("target_user_id")
                if target_user_id:
                    await manager.send_to_user(
                        uuid.UUID(target_user_id),
                        {
                            "type": "typing",
                            "match_id": match_id,
                            "user_id": str(user_id),
                        },
                    )

            elif data.get("type") == "read_receipt":
                target_user_id = data.get("target_user_id")
                if target_user_id:
                    await manager.send_to_user(
                        uuid.UUID(target_user_id),
                        {
                            "type": "read_receipt",
                            "match_id": data.get("match_id"),
                            "message_id": data.get("message_id"),
                        },
                    )

    except WebSocketDisconnect:
        manager.disconnect(user_id)
