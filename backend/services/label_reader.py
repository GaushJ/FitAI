"""Read a packaged food's nutrition label from a photo with Claude vision.

Shared by the label-scanning endpoints. This module never touches the database:
callers decide whether the result is saved anywhere.
"""
import base64
import json
import re

import anthropic

LABEL_MODEL = "claude-sonnet-4-6"

LABEL_PROMPT = (
    "This is a photo of a packaged food product — its nutrition facts label and/or "
    "packaging. Identify the product and extract its nutrition facts, normalised to "
    "per 100g (or per 100ml if it's a liquid measured in ml). "
    "Reply with ONLY a raw JSON object with these keys: "
    "name (the generic food name, lowercase, no brand in it, e.g. 'peanut butter'), "
    "brand (the brand name, lowercase, or an empty string if you can't identify one), "
    "unit ('g' or 'ml'), "
    "calories_per_100g, protein_per_100g, carbs_per_100g, fat_per_100g (numbers)."
)


class LabelReadError(Exception):
    """The photo could not be turned into nutrition data; the message is user-facing."""


def read_label(client: anthropic.Anthropic, image_data: bytes, media_type: str) -> dict:
    """Return {name, brand, unit, macros: {*_per_100g}} read from one label photo.

    Raises LabelReadError when the photo is empty, the call fails or the reply is incomplete.
    """
    if not image_data:
        raise LabelReadError("Empty file.")

    image_b64 = base64.b64encode(image_data).decode()
    try:
        response = client.messages.create(
            model=LABEL_MODEL,
            max_tokens=512,
            messages=[{"role": "user", "content": [
                {"type": "image", "source": {"type": "base64", "media_type": media_type, "data": image_b64}},
                {"type": "text", "text": LABEL_PROMPT},
            ]}],
        )
    except Exception as e:
        raise LabelReadError(f"Claude vision call failed: {e}") from e

    raw_text = next((b.text for b in response.content if getattr(b, "type", "") == "text"), "").strip()
    json_match = re.search(r"\{.*?\}", raw_text, re.DOTALL)
    if not json_match:
        raise LabelReadError("Could not parse nutrition data from label.")

    try:
        data = json.loads(json_match.group())
        name = str(data.get("name", "")).strip().lower()
        brand = str(data.get("brand", "") or "").strip().lower()
        unit = "ml" if str(data.get("unit", "g")).strip().lower() == "ml" else "g"
        macros = {
            "calories_per_100g": float(data["calories_per_100g"]),
            "protein_per_100g": float(data["protein_per_100g"]),
            "carbs_per_100g": float(data["carbs_per_100g"]),
            "fat_per_100g": float(data["fat_per_100g"]),
        }
        if not name:
            raise ValueError("Missing ingredient name")
    except Exception as e:
        raise LabelReadError("Label extraction returned incomplete data.") from e

    return {"name": name, "brand": brand, "unit": unit, "macros": macros}
