import { apiRequest } from "@/lib/api/client";
import type { CompletedWorkout, Routine } from "@/features/workouts/domain/types";

// Same endpoints and messages as frontend/src/features/workouts/api.ts.

/** Newest first. Shared with the web and watch apps. */
export const fetchWorkouts = () => apiRequest<CompletedWorkout[]>("/api/workouts", { errorMessage: "Couldn't load your workouts." });

/** Upsert by the workout's own id, so retrying a save never duplicates it. */
export const saveWorkout = (workout: CompletedWorkout) =>
  apiRequest<CompletedWorkout>(`/api/workouts/${encodeURIComponent(workout.id)}`, {
    method: "PUT",
    json: workout,
    errorMessage: "Couldn't save the workout.",
  });

export const deleteWorkout = (workoutId: string) =>
  apiRequest(`/api/workouts/${encodeURIComponent(workoutId)}`, { method: "DELETE", errorMessage: "Couldn't delete the workout." });

/** Newest first. */
export const fetchRoutines = () => apiRequest<Routine[]>("/api/routines", { errorMessage: "Couldn't load your routines." });

export const saveRoutine = (routine: Routine) =>
  apiRequest<Routine>(`/api/routines/${encodeURIComponent(routine.id)}`, {
    method: "PUT",
    json: routine,
    errorMessage: "Couldn't save the routine.",
  });

export const deleteRoutine = (routineId: string) =>
  apiRequest(`/api/routines/${encodeURIComponent(routineId)}`, { method: "DELETE", errorMessage: "Couldn't delete the routine." });
