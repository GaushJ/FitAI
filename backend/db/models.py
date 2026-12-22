"""SQLAlchemy ORM models. No engine/session/query logic here — see db/session.py
for that and db/crud/ for query helpers."""
import datetime
from typing import Optional, List

from sqlalchemy import String, Integer, Float, Boolean, Date, DateTime, JSON, ForeignKey
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, relationship


class Base(DeclarativeBase):
    pass


class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String, nullable=False, default="Guest User")

    # ── Auth fields — nullable so existing rows without credentials still load ──
    # New users created via /api/auth/signup will always have both fields set.
    username: Mapped[Optional[str]] = mapped_column(String, unique=True, index=True, nullable=True)
    password_hash: Mapped[Optional[str]] = mapped_column(String, nullable=True)

    target_calories: Mapped[float] = mapped_column(Float, default=2000.0)
    target_protein: Mapped[float] = mapped_column(Float, default=150.0)
    target_carbs: Mapped[float] = mapped_column(Float, default=200.0)
    target_fat: Mapped[float] = mapped_column(Float, default=65.0)
    # Body profile the targets are derived from (all optional — see migrations/0004).
    # Enum-valued columns store the string values of services.nutrition_targets enums.
    sex: Mapped[Optional[str]] = mapped_column(String, nullable=True)
    age: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    height_cm: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    weight_kg: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    activity_level: Mapped[Optional[str]] = mapped_column(String, nullable=True)
    goal: Mapped[Optional[str]] = mapped_column(String, nullable=True)

    current_streak: Mapped[int] = mapped_column(Integer, default=0)
    last_active_date: Mapped[Optional[datetime.date]] = mapped_column(Date, nullable=True)

    # Set by backend/routers/payments.py's payment.captured handler once a
    # "pro_unlock" purchase is confirmed via paykit's webhook (see migrations/0005).
    is_pro: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)

    food_logs: Mapped[List["DailyFoodLog"]] = relationship("DailyFoodLog", back_populates="user", cascade="all, delete-orphan")
    frequent_meals: Mapped[List["FrequentMeal"]] = relationship("FrequentMeal", back_populates="user", cascade="all, delete-orphan")
    saved_meals: Mapped[List["SavedMeal"]] = relationship("SavedMeal", back_populates="user", cascade="all, delete-orphan")
    brand_preferences: Mapped[List["BrandPreference"]] = relationship("BrandPreference", back_populates="user", cascade="all, delete-orphan")
    workouts: Mapped[List["Workout"]] = relationship("Workout", back_populates="user", cascade="all, delete-orphan")
    routines: Mapped[List["Routine"]] = relationship("Routine", back_populates="user", cascade="all, delete-orphan")


class IngredientCache(Base):
    __tablename__ = "ingredient_cache"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String, index=True, nullable=False)
    brand: Mapped[Optional[str]] = mapped_column(String, index=True, nullable=True)
    calories_per_100g: Mapped[float] = mapped_column(Float, default=0.0)
    protein_per_100g: Mapped[float] = mapped_column(Float, default=0.0)
    carbs_per_100g: Mapped[float] = mapped_column(Float, default=0.0)
    fat_per_100g: Mapped[float] = mapped_column(Float, default=0.0)
    unit: Mapped[str] = mapped_column(String, default="g", server_default="g", nullable=False)


class BrandPreference(Base):
    """Per-user "when I say X, I mean this brand" preference — distinct from
    IngredientCache (shared/global macro data), which every user's preferences
    resolve against. Uniqueness is scoped per user, not global (migrations/0002)."""
    __tablename__ = "brand_preferences"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    user_id: Mapped[int] = mapped_column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    ingredient_name: Mapped[str] = mapped_column(String, index=True, nullable=False)
    preferred_brand: Mapped[str] = mapped_column(String, nullable=False)

    user: Mapped["User"] = relationship("User", back_populates="brand_preferences")


class FrequentMeal(Base):
    """
    Auto-maintained table of meals the user logs repeatedly.
    A meal is identified by a fingerprint (MD5 of sorted ingredient names).
    Created on first log, incremented on every subsequent match.
    Surfaced in the UI as quick-log cards once log_count >= 2.
    """
    __tablename__ = "frequent_meals"

    id: Mapped[int]              = mapped_column(Integer, primary_key=True, index=True)
    user_id: Mapped[int]         = mapped_column(Integer, ForeignKey("users.id"), nullable=False)
    meal_fingerprint: Mapped[str] = mapped_column(String, index=True, nullable=False)
    display_name: Mapped[str]    = mapped_column(String, nullable=False)
    ingredients: Mapped[dict]    = mapped_column(JSON, nullable=False)   # resolved ingredient list
    macros: Mapped[dict]         = mapped_column(JSON, nullable=False)   # total_meal_macros
    log_count: Mapped[int]       = mapped_column(Integer, default=1)
    last_logged: Mapped[datetime.date] = mapped_column(Date, default=datetime.date.today)

    user: Mapped["User"] = relationship("User", back_populates="frequent_meals")


class SavedMeal(Base):
    """
    User-created meal template (e.g. "Breakfast Omelette + Protein Shake").
    Unlike FrequentMeal (auto-detected from repeat logs), these are explicitly
    saved by the user and can be freely renamed/edited — ingredients added,
    removed, or reweighed — before each use.
    """
    __tablename__ = "saved_meals"

    id: Mapped[int]           = mapped_column(Integer, primary_key=True, index=True)
    user_id: Mapped[int]      = mapped_column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    name: Mapped[str]         = mapped_column(String, nullable=False)
    ingredients: Mapped[list] = mapped_column(JSON, nullable=False)   # list of resolved ingredient dicts
    created_at: Mapped[datetime.datetime] = mapped_column(DateTime, default=datetime.datetime.utcnow)
    updated_at: Mapped[datetime.datetime] = mapped_column(DateTime, default=datetime.datetime.utcnow, onupdate=datetime.datetime.utcnow)

    user: Mapped["User"] = relationship("User", back_populates="saved_meals")


class DailyFoodLog(Base):
    __tablename__ = "daily_food_logs"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    user_id: Mapped[int] = mapped_column(Integer, ForeignKey("users.id"), nullable=False)
    date: Mapped[datetime.date] = mapped_column(Date, default=datetime.date.today, index=True)
    raw_transcript: Mapped[str] = mapped_column(String, nullable=False)
    computed_macros: Mapped[dict] = mapped_column(JSON, nullable=False)  # Stores aggregate macros & items details

    user: Mapped["User"] = relationship("User", back_populates="food_logs")


class Workout(Base):
    """
    A finished strength/cardio workout, logged on the web or the watch (see
    migrations/0006). The id is generated by the client, so a device can upload
    the same workout twice (retries, re-syncs) without creating a duplicate.
    Exercises and records are stored as the clients' own JSON shapes
    (frontend/src/features/workouts/domain/types.ts), validated by schemas/workouts.py.
    """
    __tablename__ = "workouts"

    id: Mapped[str] = mapped_column(String(64), primary_key=True)
    user_id: Mapped[int] = mapped_column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    name: Mapped[str] = mapped_column(String, nullable=False)
    note: Mapped[str] = mapped_column(String, nullable=False, default="")
    started_at: Mapped[datetime.datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    finished_at: Mapped[datetime.datetime] = mapped_column(DateTime(timezone=True), nullable=False, index=True)
    routine_id: Mapped[Optional[str]] = mapped_column(String, nullable=True)
    exercises: Mapped[list] = mapped_column(JSON, nullable=False)
    records: Mapped[list] = mapped_column(JSON, nullable=False)
    # Watch-only extras; null for workouts logged on the web.
    calories_kcal: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    heart_rate: Mapped[Optional[dict]] = mapped_column(JSON, nullable=True)
    source: Mapped[str] = mapped_column(String, nullable=False, default="web")
    created_at: Mapped[datetime.datetime] = mapped_column(DateTime, default=datetime.datetime.utcnow)
    updated_at: Mapped[datetime.datetime] = mapped_column(DateTime, default=datetime.datetime.utcnow, onupdate=datetime.datetime.utcnow)

    user: Mapped["User"] = relationship("User", back_populates="workouts")


class Routine(Base):
    """
    A reusable workout template ("Push Day"): an ordered list of exercises, each
    with a target number of sets (see migrations/0007). Like workouts, the id is
    generated by the client so saves can be retried, and exercises are stored as
    the clients' JSON shape ([{exerciseId, targetSets}]).
    """
    __tablename__ = "routines"

    id: Mapped[str] = mapped_column(String(64), primary_key=True)
    user_id: Mapped[int] = mapped_column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    name: Mapped[str] = mapped_column(String, nullable=False)
    exercises: Mapped[list] = mapped_column(JSON, nullable=False)
    created_at: Mapped[datetime.datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    updated_at: Mapped[datetime.datetime] = mapped_column(DateTime, default=datetime.datetime.utcnow, onupdate=datetime.datetime.utcnow)

    user: Mapped["User"] = relationship("User", back_populates="routines")
