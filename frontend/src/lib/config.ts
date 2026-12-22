// Backend API base URL — falls back to localhost for local development.
// Set NEXT_PUBLIC_API_URL in your hosting provider's env vars (e.g. Vercel)
// to point at your deployed backend.
export const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

// Exercise photos (free-exercise-db, public domain). Point this at our own storage
// (Supabase Storage or a CDN) once the images are copied there.
export const EXERCISE_IMAGE_BASE_URL =
  process.env.NEXT_PUBLIC_EXERCISE_IMAGE_BASE_URL ||
  "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises";
