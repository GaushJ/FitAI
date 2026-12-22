import type { CompletedWorkout, LoggedSet } from "@/features/workouts/domain/types";

/**
 * Lookups over workout history. Every function expects `history` newest first,
 * which is the order the repository returns.
 */

export interface Performance {
  finishedAt: string;
  sets: LoggedSet[];
}

/** The sets of the most recent session that included this exercise. */
export function lastPerformance(history: CompletedWorkout[], exerciseId: string): Performance | null {
  for (const workout of history) {
    const entry = workout.exercises.find((e) => e.exerciseId === exerciseId);
    if (entry) return { finishedAt: workout.finishedAt, sets: entry.sets };
  }
  return null;
}

/** Each exercise's sets from its latest session, for listing many exercises at once. */
export function latestSetsByExercise(history: CompletedWorkout[]): Map<string, LoggedSet[]> {
  const latest = new Map<string, LoggedSet[]>();
  for (const workout of history) {
    for (const { exerciseId, sets } of workout.exercises) {
      if (!latest.has(exerciseId)) latest.set(exerciseId, sets);
    }
  }
  return latest;
}

/** Distinct exercise ids, most recently used first. */
export function recentExerciseIds(history: CompletedWorkout[], limit: number): string[] {
  const ids = new Set<string>();
  for (const workout of history) {
    for (const { exerciseId } of workout.exercises) {
      ids.add(exerciseId);
      if (ids.size === limit) return [...ids];
    }
  }
  return [...ids];
}

/** When a routine was last used, or null if never. */
export const lastDoneAt = (history: CompletedWorkout[], routineId: string) =>
  history.find((w) => w.routineId === routineId)?.finishedAt ?? null;
