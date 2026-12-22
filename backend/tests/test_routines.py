"""Tests for /api/routines (workout templates shared by web + mobile)."""


async def signup(client, username="ada"):
    res = await client.post(
        "/api/auth/signup",
        json={"username": username, "password": "hunter22", "name": "Ada Lovelace"},
    )
    return {"Authorization": f"Bearer {res.json()['access_token']}"}


def routine(routine_id="r-1", name="Push Day", created="2026-12-22T10:00:00.000Z", **extra):
    return {
        "id": routine_id,
        "name": name,
        "exercises": [
            {"exerciseId": "machine-chest-press", "targetSets": 3},
            {"exerciseId": "cable-lateral-raise", "targetSets": 4},
        ],
        "createdAt": created,
        **extra,
    }


async def test_round_trips_and_keeps_exercise_order(client):
    headers = await signup(client)
    res = await client.put("/api/routines/r-1", json=routine(), headers=headers)
    assert res.status_code == 200

    listed = (await client.get("/api/routines", headers=headers)).json()
    assert listed == [
        {
            "id": "r-1",
            "name": "Push Day",
            "exercises": [
                {"exerciseId": "machine-chest-press", "targetSets": 3},
                {"exerciseId": "cable-lateral-raise", "targetSets": 4},
            ],
            "createdAt": "2026-12-22T10:00:00Z",
        }
    ]


async def test_same_id_updates_and_keeps_created_at(client):
    headers = await signup(client)
    await client.put("/api/routines/r-1", json=routine(), headers=headers)
    edited = routine(name="  Push Day B ", created="2027-01-01T00:00:00Z", exercises=[{"exerciseId": "dips", "targetSets": 2}])
    await client.put("/api/routines/r-1", json=edited, headers=headers)

    [body] = (await client.get("/api/routines", headers=headers)).json()
    assert body["name"] == "Push Day B"
    assert body["exercises"] == [{"exerciseId": "dips", "targetSets": 2}]
    assert body["createdAt"] == "2026-12-22T10:00:00Z"


async def test_lists_newest_first(client):
    headers = await signup(client)
    await client.put("/api/routines/push", json=routine("push", created="2026-12-20T10:00:00Z"), headers=headers)
    await client.put("/api/routines/pull", json=routine("pull", name="Pull Day", created="2026-12-21T10:00:00Z"), headers=headers)
    await client.put("/api/routines/legs", json=routine("legs", name="Legs", created="2026-12-22T10:00:00Z"), headers=headers)

    listed = (await client.get("/api/routines", headers=headers)).json()
    assert [r["id"] for r in listed] == ["legs", "pull", "push"]


async def test_routines_are_private_per_user(client):
    ada = await signup(client, "ada")
    bob = await signup(client, "bob")
    await client.put("/api/routines/r-1", json=routine(), headers=ada)

    assert (await client.get("/api/routines", headers=bob)).json() == []
    clash = await client.put("/api/routines/r-1", json=routine(name="Mine now"), headers=bob)
    assert clash.status_code == 409
    await client.delete("/api/routines/r-1", headers=bob)
    assert len((await client.get("/api/routines", headers=ada)).json()) == 1


async def test_delete_is_idempotent(client):
    headers = await signup(client)
    await client.put("/api/routines/r-1", json=routine(), headers=headers)
    assert (await client.delete("/api/routines/r-1", headers=headers)).status_code == 200
    assert (await client.delete("/api/routines/r-1", headers=headers)).status_code == 200
    assert (await client.get("/api/routines", headers=headers)).json() == []


async def test_rejects_bad_payloads(client):
    headers = await signup(client)
    mismatch = await client.put("/api/routines/other", json=routine(), headers=headers)
    assert mismatch.status_code == 400
    zero_sets = routine(exercises=[{"exerciseId": "dips", "targetSets": 0}])
    assert (await client.put("/api/routines/r-1", json=zero_sets, headers=headers)).status_code == 422
    assert (await client.put("/api/routines/r-1", json=routine(name=""), headers=headers)).status_code == 422


async def test_requires_auth(client):
    assert (await client.get("/api/routines")).status_code == 401
