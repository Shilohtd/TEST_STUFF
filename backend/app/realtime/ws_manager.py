import json
import uuid
from dataclasses import dataclass, field

from fastapi import WebSocket


class ConnectionManager:
    """Manages active WebSocket connections for real-time messaging."""

    def __init__(self):
        self._connections: dict[str, WebSocket] = {}

    async def connect(self, user_id: uuid.UUID, websocket: WebSocket):
        await websocket.accept()
        self._connections[str(user_id)] = websocket

    def disconnect(self, user_id: uuid.UUID):
        self._connections.pop(str(user_id), None)

    async def send_to_user(self, user_id: uuid.UUID, message: dict):
        ws = self._connections.get(str(user_id))
        if ws:
            try:
                await ws.send_json(message)
            except Exception:
                self.disconnect(user_id)

    def is_connected(self, user_id: uuid.UUID) -> bool:
        return str(user_id) in self._connections


# Global instance
manager = ConnectionManager()
