-- Workout history, shared by the web app and the Amazfit watch app (see db/models.py Workout).
-- Exercises/records are the clients' JSON shapes; calories_kcal and heart_rate come from the watch.
--
-- Run once: `psql "$DATABASE_URL" -f backend/migrations/0006_workouts.sql`
-- Idempotent — safe to re-run.

CREATE TABLE IF NOT EXISTS workouts (
    id            VARCHAR(64) PRIMARY KEY,
    user_id       INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name          VARCHAR NOT NULL,
    note          VARCHAR NOT NULL DEFAULT '',
    started_at    TIMESTAMPTZ NOT NULL,
    finished_at   TIMESTAMPTZ NOT NULL,
    routine_id    VARCHAR,
    exercises     JSON NOT NULL,
    records       JSON NOT NULL,
    calories_kcal DOUBLE PRECISION,
    heart_rate    JSON,
    source        VARCHAR NOT NULL DEFAULT 'web',
    created_at    TIMESTAMP DEFAULT (now() AT TIME ZONE 'utc'),
    updated_at    TIMESTAMP DEFAULT (now() AT TIME ZONE 'utc')
);

CREATE INDEX IF NOT EXISTS ix_workouts_user_id ON workouts (user_id);
CREATE INDEX IF NOT EXISTS ix_workouts_finished_at ON workouts (finished_at);

-- Like the other app tables: no access through Supabase's anon/authenticated roles.
-- The backend connects as the table owner, which RLS doesn't restrict.
ALTER TABLE workouts ENABLE ROW LEVEL SECURITY;
