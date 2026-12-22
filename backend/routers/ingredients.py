import asyncio
import os
from typing import List, Optional

import anthropic
from fastapi import APIRouter, Depends, File, Header, HTTPException, UploadFile
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from core.security import get_current_user
from db.models import IngredientCache, User
from db.session import get_db
from schemas.meals import ResolveIngredientRequest
from services.ingredient_resolution import resolve_ingredient_sync
from services.label_reader import LabelReadError, read_label
from services.llm_provider import _api_key_ctx, set_request_key

router = APIRouter(prefix="/api", tags=["ingredients"])


@router.post("/resolve-ingredient")
async def resolve_ingredient(
    payload: ResolveIngredientRequest,
    current_user: User = Depends(get_current_user),
    x_anthropic_key: Optional[str] = Header(None),
):
    set_request_key(x_anthropic_key or "")
    api_key = _api_key_ctx.get()

    try:
        result = await asyncio.get_event_loop().run_in_executor(
            None, resolve_ingredient_sync, payload.name, payload.brand, api_key
        )
        return result
    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Resolution failed: {e}")


@router.post("/ingredients/scan-labels")
async def scan_ingredient_labels(
    images: List[UploadFile] = File(...),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
    x_anthropic_key: Optional[str] = Header(None),
):
    """
    On-the-go label scanning: read one or more nutrition-label photos via Claude
    vision (auto-detecting each product's name/brand, unlike the brand-preferences
    label flow which requires those typed in first) and save the macros straight
    to the master ingredient cache. Unlike /api/brand-preferences/label, this never
    creates a brand_preferences row, so scanned items don't surface in the Brand
    Preferences UI — they simply become cache hits the next time that name+brand
    is mentioned in a logged meal.
    """
    api_key = x_anthropic_key or os.environ.get("ANTHROPIC_API_KEY", "")
    if not api_key:
        raise HTTPException(status_code=400, detail="No Anthropic API key configured. Add one under Settings → API Keys.")
    client = anthropic.Anthropic(api_key=api_key)

    saved: list = []
    failed: list = []

    for image in images:
        try:
            label = read_label(client, await image.read(), image.content_type or "image/jpeg")
        except LabelReadError as e:
            failed.append({"filename": image.filename, "error": str(e)})
            continue

        name, unit, macros = label["name"], label["unit"], label["macros"]
        brand = label["brand"] or None

        cache_res = await db.execute(
            select(IngredientCache).where(IngredientCache.name == name, IngredientCache.brand == brand)
        )
        cache_entry = cache_res.scalar_one_or_none()
        if cache_entry:
            cache_entry.calories_per_100g = macros["calories_per_100g"]
            cache_entry.protein_per_100g  = macros["protein_per_100g"]
            cache_entry.carbs_per_100g    = macros["carbs_per_100g"]
            cache_entry.fat_per_100g      = macros["fat_per_100g"]
            cache_entry.unit              = unit
        else:
            db.add(IngredientCache(name=name, brand=brand, unit=unit, **macros))

        saved.append({"filename": image.filename, "name": name, "brand": brand or "", "unit": unit, "macros": macros})

    await db.commit()
    return {"status": "success", "saved": saved, "failed": failed}


@router.post("/ingredients/read-labels")
async def read_ingredient_labels(
    images: List[UploadFile] = File(...),
    current_user: User = Depends(get_current_user),
    x_anthropic_key: Optional[str] = Header(None),
):
    """
    Read one or more nutrition-label photos and return what each says, per 100 g/ml.

    Nothing is stored: the photos are read in memory and dropped when the request ends,
    and the macros are not written to the ingredient cache. The web composer shows the
    results so the user can type how much they had, then logs them with
    POST /api/log-label-items.
    """
    api_key = x_anthropic_key or os.environ.get("ANTHROPIC_API_KEY", "")
    if not api_key:
        raise HTTPException(status_code=400, detail="No Anthropic API key configured. Add one under Settings → API Keys.")
    client = anthropic.Anthropic(api_key=api_key)

    labels: list = []
    failed: list = []
    for image in images:
        try:
            label = read_label(client, await image.read(), image.content_type or "image/jpeg")
        except LabelReadError as e:
            failed.append({"filename": image.filename, "error": str(e)})
            continue
        finally:
            await image.close()
        labels.append({"filename": image.filename, **label})

    return {"labels": labels, "failed": failed}
