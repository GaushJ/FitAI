"""Tests for /api/workouts (history shared by web + watch) and the watch-only token."""


async def signup(client, username="ada"):
    res = await client.post(
        "/api/auth/signup",
        json={"username": username, "password": "hunter22", "name": "Ada Lovelace"},
    )
    return {"Authorization": f"Bearer {res.json()['access_token']}"}


async def watch_headers(client, username="ada"):
    res = await client.post("/api/auth/watch-login", json={"username": username, "password": "hunter22"})
    assert res.status_code == 200
    return {"Authorization": f"Bearer {res.json()['access_token']}"}


def workout(workout_id="w-1", finished="2026-12-22T19:00:00.000Z", **extra):
    return {
        "id": workout_id,
        "name": "Evening Workout",
        "note": "",
        "startedAt": "2026-12-22T18:00:00.000Z",
        "finishedAt": finished,
        "routineId": None,
        "exercises": [
            {
                "exerciseId": "machine-chest-press",
                "logType": "weight_reps",
                "sets": [{"tag": "normal", "values": {"weightKg": 60, "reps": 8}}],
            }
        ],
        "records": [],
        **extra,
    }


class TestUpsertAndList:
    async def test_round_trips_the_client_shape(self, client):
        headers = await signup(client)
        res = await client.put("/api/workouts/w-1", json=workout(), headers=headers)
        assert res.status_code == 200

        listed = (await client.get("/api/workouts", headers=headers)).json()
        assert len(listed) == 1
        body = listed[0]
        assert body["id"] == "w-1"
        assert body["startedAt"] == "2026-12-22T18:00:00Z"
        assert body["exercises"][0]["sets"][0]["values"] == {"weightKg": 60, "reps": 8}
        assert body["source"] == "web"
        assert "caloriesKcal" not in body and "heartRate" not in body

    async def test_same_id_twice_updates_instead_of_duplicating(self, client):
        headers = await signup(client)
        await client.put("/api/workouts/w-1", json=workout(), headers=headers)
        await client.put("/api/workouts/w-1", json=workout(name="Leg Day"), headers=headers)
        listed = (await client.get("/api/workouts", headers=headers)).json()
        assert [w["name"] for w in listed] == ["Leg Day"]

    async def test_lists_newest_first_with_limit(self, client):
        headers = await signup(client)
        old = workout("old", "2026-12-20T19:00:00Z", startedAt="2026-12-20T18:00:00Z")
        assert (await client.put("/api/workouts/old", json=old, headers=headers)).status_code == 200
        await client.put("/api/workouts/new", json=workout("new", "2026-12-22T19:30:00Z"), headers=headers)
        listed = (await client.get("/api/workouts", headers=headers)).json()
        assert [w["id"] for w in listed] == ["new", "old"]
        limited = (await client.get("/api/workouts?limit=1", headers=headers)).json()
        assert [w["id"] for w in limited] == ["new"]

    async def test_stores_watch_calories_and_heart_rate(self, client):
        headers = await signup(client)
        heart = {"avgBpm": 128, "maxBpm": 171, "samples": [{"minute": 0, "bpm": 110}, {"minute": 1, "bpm": 146}]}
        payload = workout(caloriesKcal=412.5, heartRate=heart, source="watch")
        await client.put("/api/workouts/w-1", json=payload, headers=headers)
        body = (await client.get("/api/workouts", headers=headers)).json()[0]
        assert body["caloriesKcal"] == 412.5
        assert body["heartRate"] == heart
        assert body["source"] == "watch"


class TestValidation:
    async def test_rejects_mismatched_ids(self, client):
        headers = await signup(client)
        res = await client.put("/api/workouts/other", json=workout(), headers=headers)
        assert res.status_code == 400

    async def test_rejects_unknown_log_types_and_finish_before_start(self, client):
        headers = await signup(client)
        bad = workout()
        bad["exercises"][0]["logType"] = "jumping"
        assert (await client.put("/api/workouts/w-1", json=bad, headers=headers)).status_code == 422
        early = workout(finished="2026-12-22T17:00:00Z")
        assert (await client.put("/api/workouts/w-1", json=early, headers=headers)).status_code == 422

    async def test_requires_auth(self, client):
        assert (await client.get("/api/workouts")).status_code == 401


class TestIsolationAndDelete:
    async def test_users_only_see_and_delete_their_own(self, client):
        ada = await signup(client, "ada")
        bob = await signup(client, "bob")
        await client.put("/api/workouts/w-1", json=workout(), headers=ada)

        assert (await client.get("/api/workouts", headers=bob)).json() == []
        assert (await client.put("/api/workouts/w-1", json=workout(), headers=bob)).status_code == 409
        await client.delete("/api/workouts/w-1", headers=bob)
        assert len((await client.get("/api/workouts", headers=ada)).json()) == 1

    async def test_delete_is_idempotent(self, client):
        headers = await signup(client)
        await client.put("/api/workouts/w-1", json=workout(), headers=headers)
        assert (await client.delete("/api/workouts/w-1", headers=headers)).status_code == 200
        assert (await client.delete("/api/workouts/w-1", headers=headers)).status_code == 200
        assert (await client.get("/api/workouts", headers=headers)).json() == []


class TestWatchToken:
    async def test_watch_token_works_for_workouts_only(self, client):
        await signup(client)
        watch = await watch_headers(client)
        assert (await client.put("/api/workouts/w-1", json=workout(source="watch"), headers=watch)).status_code == 200
        assert len((await client.get("/api/workouts", headers=watch)).json()) == 1
        assert (await client.get("/api/dashboard", headers=watch)).status_code == 403

    async def test_watch_login_rejects_a_wrong_password(self, client):
        await signup(client)
        res = await client.post("/api/auth/watch-login", json={"username": "ada", "password": "nope"})
        assert res.status_code == 401
