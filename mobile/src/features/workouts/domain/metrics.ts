import { LOADED_LOG_TYPES } from "@/features/workouts/domain/logTypes";
import type { CompletedWorkout, LoggedExercise, LogType, SetValues } from "@/features/workouts/domain/types";

/** Epley estimated one-rep max: weight × (1 + reps / 30), to one decimal. */
export const estimateOneRepMax = (weightKg: number, reps: number) =>
  reps <= 0 ? 0 : Math.round(weightKg * (1 + reps / 30) * 10) / 10;

/** Weight × reps for loaded sets; assisted, timed and cardio sets add no volume. */
export const setVolume = (values: SetValues, logType: LogType) =>
  LOADED_LOG_TYPES.has(logType) ? (values.weightKg ?? 0) * (values.reps ?? 0) : 0;

export const exerciseVolume = ({ sets, logType }: LoggedExercise) =>
  sets.reduce((sum, set) => sum + setVolume(set.values, logType), 0);

export const workoutVolume = (workout: CompletedWorkout) =>
  Math.round(workout.exercises.reduce((sum, exercise) => sum + exerciseVolume(exercise), 0));

export const workoutSetCount = (workout: CompletedWorkout) =>
  workout.exercises.reduce((sum, exercise) => sum + exercise.sets.length, 0);

export interface PeriodStats {
  workouts: number;
  sets: number;
  volumeKg: number;
}

/** Monday 00:00 (local) of the week containing `now`. */
export function startOfWeek(now: Date): Date {
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  start.setDate(start.getDate() - ((start.getDay() + 6) % 7));
  return start;
}

/** Totals for workouts finished since Monday. */
export function weekStats(history: CompletedWorkout[], now: Date): PeriodStats {
  const since = startOfWeek(now).getTime();
  const thisWeek = history.filter((w) => Date.parse(w.finishedAt) >= since);
  return {
    workouts: thisWeek.length,
    sets: thisWeek.reduce((sum, w) => sum + workoutSetCount(w), 0),
    volumeKg: thisWeek.reduce((sum, w) => sum + workoutVolume(w), 0),
  };
}
