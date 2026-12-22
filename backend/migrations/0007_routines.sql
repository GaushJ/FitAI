-- Workout routines ("Push Day", "Pull Day", "Legs"), shared by the web and mobile apps
-- (see db/models.py Routine). `exercises` is the clients' JSON: [{exerciseId, targetSets}].
--
-- Run once: `psql "$DATABASE_URL" -f backend/migrations/0007_routines.sql`
-- Idempotent — safe to re-run.

CREATE TABLE IF NOT EXISTS routines (
    id          VARCHAR(64) PRIMARY KEY,
    user_id     INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name        VARCHAR NOT NULL,
    exercises   JSON NOT NULL,
    created_at  TIMESTAMPTZ NOT NULL,
    updated_at  TIMESTAMP DEFAULT (now() AT TIME ZONE 'utc')
);

CREATE INDEX IF NOT EXISTS ix_routines_user_id ON routines (user_id);

-- Like the other app tables: no access through Supabase's anon/authenticated roles.
ALTER TABLE routines ENABLE ROW LEVEL SECURITY;
