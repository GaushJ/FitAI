"""Routine payloads, camelCase on the wire like the clients' `Routine` type
(frontend/src/features/workouts/domain/types.ts, mobile/src/features/workouts/domain/types.ts)."""
from typing import List

from pydantic import AwareDatetime, Field

from schemas.workouts import _Camel


class RoutineExerciseSchema(_Camel):
    exercise_id: str = Field(min_length=1, max_length=120)
    target_sets: int = Field(ge=1, le=20)


class RoutineSchema(_Camel):
    id: str = Field(min_length=1, max_length=64)
    name: str = Field(min_length=1, max_length=120)
    exercises: List[RoutineExerciseSchema] = Field(max_length=100)
    created_at: AwareDatetime
