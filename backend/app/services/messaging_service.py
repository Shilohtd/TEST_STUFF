import uuid

from app.realtime.ws_manager import manager


async def notify_new_message(
    recipient_id: uuid.UUID,
    match_id: uuid.UUID,
    message_data: dict,
):
    """Send a real-time notification for a new message."""
    await manager.send_to_user(
        recipient_id,
        {
            "type": "new_message",
            "match_id": str(match_id),
            "message": message_data,
        },
    )


async def notify_new_match(
    user_id: uuid.UUID,
    match_data: dict,
):
    """Send a real-time notification for a new match."""
    await manager.send_to_user(
        user_id,
        {
            "type": "new_match",
            "match": match_data,
        },
    )
