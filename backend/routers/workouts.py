"""Workout history (auth-protected), shared by the web app and the Amazfit watch.
Writes are PUT-by-client-id upserts so a watch can retry a sync safely, and
deletes are idempotent for the same reason."""
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from core.security import get_workouts_user
from db.models import User, Workout
from db.session import get_db
from schemas.workouts import WorkoutSchema, iso, to_wire

router = APIRouter(prefix="/api/workouts", tags=["workouts"])


def serialize_workout(w: Workout) -> dict:
    body = {
        "id": w.id,
        "name": w.name,
        "note": w.note,
        "startedAt": iso(w.started_at),
        "finishedAt": iso(w.finished_at),
        "routineId": w.routine_id,
        "exercises": w.exercises,
        "records": w.records,
        "source": w.source,
    }
    if w.calories_kcal is not None:
        body["caloriesKcal"] = w.calories_kcal
    if w.heart_rate is not None:
        body["heartRate"] = w.heart_rate
    return body


@router.get("")
async def list_workouts(
    limit: int = Query(default=500, ge=1, le=1000),
    current_user: User = Depends(get_workouts_user),
    db: AsyncSession = Depends(get_db),
):
    """Newest first, the order every client's history code expects."""
    res = await db.execute(
        select(Workout)
        .where(Workout.user_id == current_user.id)
        .order_by(Workout.finished_at.desc())
        .limit(limit)
    )
    return [serialize_workout(w) for w in res.scalars().all()]


@router.put("/{workout_id}")
async def upsert_workout(
    workout_id: str,
    payload: WorkoutSchema,
    current_user: User = Depends(get_workouts_user),
    db: AsyncSession = Depends(get_db),
):
    if payload.id != workout_id:
        raise HTTPException(status_code=400, detail="Workout id in the URL and body must match.")

    workout = await db.get(Workout, workout_id)
    if workout and workout.user_id != current_user.id:
        # Ids are client-generated UUIDs; a clash with another account is not a takeover path.
        raise HTTPException(status_code=409, detail="Workout id already in use.")
    if not workout:
        workout = Workout(id=workout_id, user_id=current_user.id)
        db.add(workout)

    data = to_wire(payload)
    workout.name = payload.name.strip()
    workout.note = payload.note.strip()
    workout.started_at = payload.started_at
    workout.finished_at = payload.finished_at
    workout.routine_id = payload.routine_id
    workout.exercises = data["exercises"]
    workout.records = data["records"]
    workout.calories_kcal = payload.calories_kcal
    workout.heart_rate = data.get("heartRate")
    workout.source = payload.source
    await db.commit()
    await db.refresh(workout)
    return serialize_workout(workout)


@router.delete("/{workout_id}")
async def delete_workout(
    workout_id: str,
    current_user: User = Depends(get_workouts_user),
    db: AsyncSession = Depends(get_db),
):
    workout = await db.get(Workout, workout_id)
    if workout and workout.user_id == current_user.id:
        await db.delete(workout)
        await db.commit()
    return {"status": "deleted", "workout_id": workout_id}
