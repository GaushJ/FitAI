import { request } from "@/lib/api/client";
import type { CompletedWorkout } from "@/features/workouts/domain/types";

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
