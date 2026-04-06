import uuid

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import and_, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.dependencies import get_current_user
from app.models.fitness import FitnessSummary
from app.models.match import Match, Swipe
from app.models.profile import Profile
from app.models.user import User
from app.schemas.match import SwipeRequest, SwipeResponse
from app.services.discovery_service import get_discovery_deck
from app.services.matching_service import compute_compatibility_score

router = APIRouter(prefix="/discover", tags=["discover"])


@router.get("")
async def get_deck(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
    limit: int = 20,
):
    limit = min(limit, 50)
    deck = await get_discovery_deck(db, current_user.id, limit=limit)
    return {"profiles": deck}


@router.post("/swipe", response_model=SwipeResponse)
async def swipe(
    req: SwipeRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    if req.target_user_id == current_user.id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, detail="Cannot swipe on yourself"
        )

    # Check target user exists
    target = await db.execute(select(User).where(User.id == req.target_user_id, User.is_active.is_(True)))
    if not target.scalar_one_or_none():
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")

    # Check for duplicate swipe
    existing = await db.execute(
        select(Swipe).where(
            Swipe.swiper_id == current_user.id,
            Swipe.swiped_id == req.target_user_id,
        )
    )
    if existing.scalar_one_or_none():
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Already swiped on this user")

    # Record swipe
    swipe = Swipe(
        swiper_id=current_user.id,
        swiped_id=req.target_user_id,
        direction=req.direction,
    )
    db.add(swipe)
    await db.flush()

    # Check for mutual like
    matched = False
    match_id = None
    compatibility = None

    if req.direction in ("like", "superlike"):
        reverse = await db.execute(
            select(Swipe).where(
                Swipe.swiper_id == req.target_user_id,
                Swipe.swiped_id == current_user.id,
                Swipe.direction.in_(["like", "superlike"]),
            )
        )
        if reverse.scalar_one_or_none():
            # It's a match! Compute compatibility score
            my_summary_r = await db.execute(
                select(FitnessSummary).where(FitnessSummary.user_id == current_user.id)
            )
            their_summary_r = await db.execute(
                select(FitnessSummary).where(FitnessSummary.user_id == req.target_user_id)
            )
            my_summary = my_summary_r.scalar_one_or_none()
            their_summary = their_summary_r.scalar_one_or_none()

            compatibility = compute_compatibility_score(my_summary, their_summary)

            # Consistent ordering: lower UUID first
            u1, u2 = sorted([current_user.id, req.target_user_id])
            match = Match(
                user1_id=u1,
                user2_id=u2,
                compatibility_score=compatibility,
            )
            db.add(match)
            await db.flush()
            matched = True
            match_id = match.id

    return SwipeResponse(
        matched=matched,
        match_id=match_id,
        compatibility_score=compatibility,
    )
