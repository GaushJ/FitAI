"""Tests for reading nutrition labels without storing them, and logging the items."""
from types import SimpleNamespace

import pytest
from sqlalchemy import func, select

from db.models import IngredientCache
from db.session import AsyncSessionLocal


async def signup(client, username="ada"):
    res = await client.post(
        "/api/auth/signup",
        json={"username": username, "password": "hunter22", "name": "Ada Lovelace"},
    )
    return {"Authorization": f"Bearer {res.json()['access_token']}"}


class FakeAnthropic:
    """Stands in for anthropic.Anthropic: answers each label read with the next reply."""
    replies: list = []

    def __init__(self, api_key=None):
        self.messages = self

    def create(self, **kwargs):
        reply = FakeAnthropic.replies.pop(0)
        if isinstance(reply, Exception):
            raise reply
        return SimpleNamespace(content=[SimpleNamespace(type="text", text=reply)])


@pytest.fixture
def fake_claude(monkeypatch):
    import routers.ingredients as ingredients
    monkeypatch.setattr(ingredients.anthropic, "Anthropic", FakeAnthropic)
    monkeypatch.setenv("ANTHROPIC_API_KEY", "test-key")
    FakeAnthropic.replies = []
    return FakeAnthropic


BAR = (
    '{"name": "protein bar", "brand": "Noice", "unit": "g", "calories_per_100g": 390, '
    '"protein_per_100g": 33, "carbs_per_100g": 40, "fat_per_100g": 10}'
)


async def test_read_labels_returns_each_label_and_stores_nothing(client, fake_claude):
    headers = await signup(client)
    fake_claude.replies = [BAR, "I can't read this"]

    res = await client.post(
        "/api/ingredients/read-labels",
        files=[("images", ("bar.jpg", b"img-1", "image/jpeg")), ("images", ("blurry.jpg", b"img-2", "image/jpeg"))],
        headers=headers,
    )

    assert res.status_code == 200
    body = res.json()
    assert body["labels"] == [{
        "filename": "bar.jpg", "name": "protein bar", "brand": "noice", "unit": "g",
        "macros": {"calories_per_100g": 390.0, "protein_per_100g": 33.0, "carbs_per_100g": 40.0, "fat_per_100g": 10.0},
    }]
    assert body["failed"] == [{"filename": "blurry.jpg", "error": "Could not parse nutrition data from label."}]

    async with AsyncSessionLocal() as session:
        cached = await session.execute(
            select(func.count()).select_from(IngredientCache).where(IngredientCache.brand == "noice")
        )
    assert cached.scalar() == 0


async def test_log_label_items_logs_a_meal_for_the_amounts_eaten(client):
    headers = await signup(client)
    item = {"name": "protein bar", "brand": "noice", "unit": "g", "calories_per_100g": 390,
            "protein_per_100g": 33, "carbs_per_100g": 40, "fat_per_100g": 10}

    res = await client.post(
        "/api/log-label-items",
        json={"items": [{**item, "amount": 60}, {**item, "name": "oat milk", "brand": None, "unit": "ml", "amount": 200}]},
        headers=headers,
    )

    assert res.status_code == 200
    assert res.json()["macros"] == {"calories": 1014.0, "protein": 85.8, "carbs": 104.0, "fat": 26.0}

    meals = (await client.get("/api/history", headers=headers)).json()["meals"]
    assert len(meals) == 1
    assert meals[0]["raw_transcript"] == "Logged from labels: noice protein bar (60g), oat milk (200ml)"
    assert [i["weight_g"] for i in meals[0]["ingredients"]] == [60, 200]
    assert meals[0]["ingredients"][0]["resolution_source"] == "label"


async def test_log_label_items_rejects_zero_amounts(client):
    headers = await signup(client)
    res = await client.post(
        "/api/log-label-items",
        json={"items": [{"name": "bar", "amount": 0, "calories_per_100g": 1, "protein_per_100g": 1,
                         "carbs_per_100g": 1, "fat_per_100g": 1}]},
        headers=headers,
    )
    assert res.status_code == 422
