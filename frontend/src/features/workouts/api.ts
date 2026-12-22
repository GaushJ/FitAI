import { request } from "@/lib/api/client";
import type { CompletedWorkout, Routine } from "@/features/workouts/domain/types";

/** Newest first. Shared with the watch app, which uploads to the same endpoint. */
export const fetchWorkouts = () =>
  request<CompletedWorkout[]>("/api/workouts", { errorMessage: "Couldn't load your workouts." });

/** Upsert by the workout's own id, so retrying a save never duplicates it. */
export const saveWorkout = (workout: CompletedWorkout) =>
  request<CompletedWorkout>(`/api/workouts/${encodeURIComponent(workout.id)}`, {
    method: "PUT",
    json: workout,
    errorMessage: "Couldn't save the workout.",
  });

/** Idempotent: deleting a workout that is already gone succeeds. */
export const deleteWorkout = (workoutId: string) =>
  request(`/api/workouts/${encodeURIComponent(workoutId)}`, {
    method: "DELETE",
    errorMessage: "Couldn't delete the workout.",
  });

/** Newest first. Shared with the mobile app. */
export const fetchRoutines = () => request<Routine[]>("/api/routines", { errorMessage: "Couldn't load your routines." });

/** Upsert by the routine's own id. */
export const saveRoutine = (routine: Routine) =>
  request<Routine>(`/api/routines/${encodeURIComponent(routine.id)}`, {
    method: "PUT",
    json: routine,
    errorMessage: "Couldn't save the routine.",
  });

export const deleteRoutine = (routineId: string) =>
  request(`/api/routines/${encodeURIComponent(routineId)}`, {
    method: "DELETE",
    errorMessage: "Couldn't delete the routine.",
  });
