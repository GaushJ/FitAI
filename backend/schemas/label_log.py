from typing import List, Literal, Optional

from pydantic import BaseModel, Field


class LabelItemSchema(BaseModel):
    """One scanned label plus how much of it the user had."""
    name: str = Field(min_length=1)
    brand: Optional[str] = None
    unit: Literal["g", "ml"] = "g"
    amount: float = Field(gt=0, description="Grams (or ml) consumed.")
    calories_per_100g: float = Field(ge=0)
    protein_per_100g: float = Field(ge=0)
    carbs_per_100g: float = Field(ge=0)
    fat_per_100g: float = Field(ge=0)


class LabelLogSchema(BaseModel):
    items: List[LabelItemSchema] = Field(min_length=1)
