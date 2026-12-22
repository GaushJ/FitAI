"""Workout payloads. Field names are camelCase on the wire because they mirror the
clients' TypeScript/JS types (frontend/src/features/workouts/domain/types.ts and
watch/lib/workout.js) one to one."""
import datetime
from typing import List, Literal, Optional

from pydantic import AwareDatetime, BaseModel, ConfigDict, Field, model_validator
from pydantic.alias_generators import to_camel

LogType = Literal["weight_reps", "reps", "assisted", "time", "cardio"]
SetTag = Literal["normal", "warmup", "drop", "failure"]


class _Camel(BaseModel):
    model_config = ConfigDict(alias_generator=to_camel, populate_by_name=True)


class SetValuesSchema(_Camel):
    weight_kg: Optional[float] = Field(default=None, ge=0, le=1000)
    reps: Optional[int] = Field(default=None, ge=0, le=1000)
    duration_s: Optional[int] = Field(default=None, ge=0, le=86_400)
    distance_km: Optional[float] = Field(default=None, ge=0, le=1000)
    level: Optional[int] = Field(default=None, ge=0, le=100)


class LoggedSetSchema(_Camel):
    tag: SetTag = "normal"
    values: SetValuesSchema


class LoggedExerciseSchema(_Camel):
    exercise_id: str = Field(min_length=1, max_length=120)
    log_type: LogType
    sets: List[LoggedSetSchema] = Field(min_length=1, max_length=100)


class PersonalRecordSchema(_Camel):
    exercise_id: str
    kind: Literal["weight", "e1rm"]
    weight_kg: float
    reps: int
    value: float


class HeartRateSampleSchema(_Camel):
    """Average bpm for one minute of the workout; `minute` counts from the start."""
    minute: int = Field(ge=0, le=24 * 60)
    bpm: int = Field(ge=20, le=250)


class HeartRateSummarySchema(_Camel):
    avg_bpm: int = Field(ge=20, le=250)
    max_bpm: int = Field(ge=20, le=250)
    samples: List[HeartRateSampleSchema] = Field(default_factory=list, max_length=24 * 60)


class WorkoutSchema(_Camel):
    id: str = Field(min_length=1, max_length=64)
    name: str = Field(min_length=1, max_length=120)
    note: str = Field(default="", max_length=2000)
    started_at: AwareDatetime
    finished_at: AwareDatetime
    routine_id: Optional[str] = None
    exercises: List[LoggedExerciseSchema] = Field(max_length=100)
    records: List[PersonalRecordSchema] = Field(default_factory=list)
    calories_kcal: Optional[float] = Field(default=None, ge=0, le=20_000)
    heart_rate: Optional[HeartRateSummarySchema] = None
    source: Literal["web", "mobile", "watch"] = "web"

    @model_validator(mode="after")
    def _finished_after_start(self):
        if self.finished_at < self.started_at:
            raise ValueError("finishedAt must not be before startedAt.")
        return self


def to_wire(model: BaseModel) -> dict:
    """camelCase dict, unset optional set values dropped (as the clients store them)."""
    return model.model_dump(by_alias=True, exclude_none=True, mode="json")


def iso(value: datetime.datetime) -> str:
    return value.astimezone(datetime.timezone.utc).isoformat().replace("+00:00", "Z")
