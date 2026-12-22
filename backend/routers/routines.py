"""Workout routines (auth-protected), shared by the web and mobile apps. Same write
model as /api/workouts: PUT upserts by the client's id, DELETE is idempotent."""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from core.security import get_workouts_user
from db.models import Routine, User
from db.session import get_db
from schemas.routines import RoutineSchema
from schemas.workouts import iso, to_wire

router = APIRouter(prefix="/api/routines", tags=["routines"])


def serialize_routine(r: Routine) -> dict:
    return {"id": r.id, "name": r.name, "exercises": r.exercises, "createdAt": iso(r.created_at)}


@router.get("")
async def list_routines(
    current_user: User = Depends(get_workouts_user),
    db: AsyncSession = Depends(get_db),
):
    """Newest first, like Saved Meals."""
    res = await db.execute(
        select(Routine).where(Routine.user_id == current_user.id).order_by(Routine.created_at.desc())
    )
    return [serialize_routine(r) for r in res.scalars().all()]


@router.put("/{routine_id}")
async def upsert_routine(
    routine_id: str,
    payload: RoutineSchema,
    current_user: User = Depends(get_workouts_user),
    db: AsyncSession = Depends(get_db),
):
    if payload.id != routine_id:
        raise HTTPException(status_code=400, detail="Routine id in the URL and body must match.")

    routine = await db.get(Routine, routine_id)
    if routine and routine.user_id != current_user.id:
        raise HTTPException(status_code=409, detail="Routine id already in use.")
    if not routine:
        routine = Routine(id=routine_id, user_id=current_user.id, created_at=payload.created_at)
        db.add(routine)

    routine.name = payload.name.strip()
    routine.exercises = to_wire(payload)["exercises"]
    await db.commit()
    await db.refresh(routine)
    return serialize_routine(routine)


@router.delete("/{routine_id}")
async def delete_routine(
    routine_id: str,
    current_user: User = Depends(get_workouts_user),
    db: AsyncSession = Depends(get_db),
):
    routine = await db.get(Routine, routine_id)
    if routine and routine.user_id == current_user.id:
        await db.delete(routine)
        await db.commit()
    return {"status": "deleted", "routine_id": routine_id}
