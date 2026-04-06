import uuid

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import or_, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.dependencies import get_current_user
from app.models.match import Match
from app.models.profile import Profile
from app.models.user import User

router = APIRouter(prefix="/matches", tags=["matches"])


@router.get("")
async def get_matches(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(Match)
        .where(
            Match.is_active.is_(True),
            or_(
                Match.user1_id == current_user.id,
                Match.user2_id == current_user.id,
            ),
        )
        .order_by(Match.matched_at.desc())
    )
    matches = result.scalars().all()

    response = []
    for match in matches:
        other_user_id = match.user2_id if match.user1_id == current_user.id else match.user1_id

        profile_result = await db.execute(
            select(Profile).where(Profile.user_id == other_user_id)
        )
        other_profile = profile_result.scalar_one_or_none()

        primary_photo = None
        if other_profile and other_profile.photos:
            photos = other_profile.photos if isinstance(other_profile.photos, list) else []
            for photo in photos:
                if isinstance(photo, dict) and photo.get("is_primary"):
                    primary_photo = photo.get("url")
                    break
            if not primary_photo and photos:
                primary_photo = photos[0].get("url") if isinstance(photos[0], dict) else None

        response.append({
            "id": str(match.id),
            "other_user_id": str(other_user_id),
            "other_user_display_name": other_profile.display_name if other_profile else "Unknown",
            "other_user_photo": primary_photo,
            "compatibility_score": match.compatibility_score,
            "matched_at": match.matched_at.isoformat(),
            "is_active": match.is_active,
        })

    return {"matches": response}


@router.delete("/{match_id}", status_code=status.HTTP_204_NO_CONTENT)
async def unmatch(
    match_id: uuid.UUID,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(Match).where(
            Match.id == match_id,
            or_(
                Match.user1_id == current_user.id,
                Match.user2_id == current_user.id,
            ),
        )
    )
    match = result.scalar_one_or_none()
    if not match:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Match not found")

    match.is_active = False
    await db.flush()
