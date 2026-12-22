"""Log a meal from nutrition labels the user just scanned (auth-protected).

The label photos never reach this endpoint: the client sends only the values read
from them (POST /api/ingredients/read-labels) and the amount eaten. The meal is
logged like any other; the label data is not saved as an ingredient, a brand
preference or a frequent meal.
"""
import datetime

from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from core.security import get_current_user
from db.crud.users import update_user_streak
from db.models import DailyFoodLog, User
from db.session import get_db
from schemas.label_log import LabelLogSchema
from services.macros import totals_from_ingredients

router = APIRouter(prefix="/api", tags=["meals"])


def _describe(item) -> str:
    label = f"{item.brand} {item.name}" if item.brand else item.name
    return f"{label} ({item.amount:g}{item.unit})"


@router.post("/log-label-items")
async def log_label_items(
    payload: LabelLogSchema,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    ingredients = [
        {
            "name": item.name.strip().lower(),
            "brand": (item.brand or "").strip().lower() or None,
            "weight_g": item.amount,
            "unit": item.unit,
            "resolution_source": "label",
            "calories_per_100g": item.calories_per_100g,
            "protein_per_100g": item.protein_per_100g,
            "carbs_per_100g": item.carbs_per_100g,
            "fat_per_100g": item.fat_per_100g,
        }
        for item in payload.items
    ]
    total_meal_macros = totals_from_ingredients(ingredients)

    food_log = DailyFoodLog(
        user_id=current_user.id,
        date=datetime.date.today(),
        raw_transcript="Logged from labels: " + ", ".join(_describe(i) for i in payload.items),
        computed_macros={"resolved_ingredients": ingredients, "total_meal_macros": total_meal_macros},
    )
    db.add(food_log)
    await db.flush()
    meal_id = food_log.id
    streak = await update_user_streak(db, user_id=current_user.id)
    await db.commit()

    return {
        "status": "success",
        "meal_id": meal_id,
        "streak": streak,
        "ingredients": ingredients,
        "macros": total_meal_macros,
    }
