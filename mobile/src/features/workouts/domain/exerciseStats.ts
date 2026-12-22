import { lastPerformance, type Performance } from "@/features/workouts/domain/history";
import { exerciseBests, type ExerciseBests } from "@/features/workouts/domain/records";
import type { CompletedWorkout } from "@/features/workouts/domain/types";

export interface ExerciseStats {
  /** Null for exercises without load (bodyweight-only, timed, cardio) or never loaded. */
  bests: ExerciseBests | null;
  last: Performance;
}

/** The "Your stats" block of the exercise detail, or null if the exercise was never done. */
export function exerciseStats(history: CompletedWorkout[], exerciseId: string): ExerciseStats | null {
  const last = lastPerformance(history, exerciseId);
  return last ? { bests: exerciseBests(history, exerciseId), last } : null;
}
