import uuid
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import or_, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.dependencies import get_current_user
from app.models.match import Match
from app.models.message import Message
from app.models.user import User
from app.schemas.message import MessageResponse, SendMessageRequest

router = APIRouter(prefix="/messages", tags=["messages"])


async def _verify_match_access(
    db: AsyncSession, match_id: uuid.UUID, user_id: uuid.UUID
) -> Match:
    """Verify user is part of this match. Returns the match or raises 403."""
    result = await db.execute(
        select(Match).where(
            Match.id == match_id,
            Match.is_active.is_(True),
            or_(Match.user1_id == user_id, Match.user2_id == user_id),
        )
    )
    match = result.scalar_one_or_none()
    if not match:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to access this conversation",
        )
    return match


@router.get("/{match_id}", response_model=list[MessageResponse])
async def get_messages(
    match_id: uuid.UUID,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
    limit: int = 50,
    before: str | None = None,
):
    await _verify_match_access(db, match_id, current_user.id)

    limit = min(limit, 100)
    query = (
        select(Message)
        .where(Message.match_id == match_id)
        .order_by(Message.created_at.desc())
        .limit(limit)
    )

    if before:
        query = query.where(Message.created_at < before)

    result = await db.execute(query)
    messages = result.scalars().all()

    # Mark unread messages from the other user as read
    for msg in messages:
        if msg.sender_id != current_user.id and msg.read_at is None:
            msg.read_at = datetime.now(timezone.utc)

    await db.flush()
    return list(reversed(messages))


@router.post("/{match_id}", response_model=MessageResponse, status_code=status.HTTP_201_CREATED)
async def send_message(
    match_id: uuid.UUID,
    req: SendMessageRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    await _verify_match_access(db, match_id, current_user.id)

    message = Message(
        match_id=match_id,
        sender_id=current_user.id,
        content=req.content,
        message_type=req.message_type,
    )
    db.add(message)
    await db.flush()
    await db.refresh(message)
    return message
