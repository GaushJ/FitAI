import { LOADED_LOG_TYPES } from "@/features/workouts/domain/logTypes";
import { estimateOneRepMax } from "@/features/workouts/domain/metrics";
import type {
  CompletedWorkout,
  LoggedExercise,
  LogType,
  PersonalRecord,
  RecordKind,
  SetValues,
  WorkoutSet,
} from "@/features/workouts/domain/types";

/** An exercise's all-time bests. v1 tracks heaviest weight and best estimated 1RM. */
export interface ExerciseBests {
  /** Heaviest set (most reps at that weight breaks ties). */
  topSet: { weightKg: number; reps: number };
  e1rmKg: number;
}

interface LoadedSet {
  weightKg: number;
  reps: number;
}

/** Only sets with both a weight and reps can set a record. */
function asLoadedSet(values: SetValues, logType: LogType): LoadedSet | null {
  const { weightKg = 0, reps = 0 } = values;
  return LOADED_LOG_TYPES.has(logType) && weightKg > 0 && reps > 0 ? { weightKg, reps } : null;
}

const isHeavier = (set: LoadedSet, than: LoadedSet) =>
  set.weightKg > than.weightKg || (set.weightKg === than.weightKg && set.reps > than.reps);

function addToBests(bests: ExerciseBests | null, set: LoadedSet): ExerciseBests {
  const e1rmKg = estimateOneRepMax(set.weightKg, set.reps);
  if (!bests) return { topSet: set, e1rmKg };
  return {
    topSet: isHeavier(set, bests.topSet) ? set : bests.topSet,
    e1rmKg: Math.max(bests.e1rmKg, e1rmKg),
  };
}

/** Bests for every exercise in one pass, for screens showing many exercises. */
export function bestsByExercise(history: CompletedWorkout[]): Map<string, ExerciseBests> {
  const all = new Map<string, ExerciseBests>();
  for (const workout of history) {
    for (const entry of workout.exercises) {
      for (const { values } of entry.sets) {
        const set = asLoadedSet(values, entry.logType);
        if (set) all.set(entry.exerciseId, addToBests(all.get(entry.exerciseId) ?? null, set));
      }
    }
  }
  return all;
}

/** All-time bests for one exercise, or null if it was never done with load. */
export const exerciseBests = (history: CompletedWorkout[], exerciseId: string) =>
  bestsByExercise(history).get(exerciseId) ?? null;

/** Which records a set beats. A first-ever session sets no records: there is nothing to beat. */
function recordsBeaten(set: LoadedSet, bests: ExerciseBests | null): RecordKind[] {
  if (!bests) return [];
  const kinds: RecordKind[] = [];
  if (set.weightKg > bests.topSet.weightKg) kinds.push("weight");
  if (estimateOneRepMax(set.weightKg, set.reps) > bests.e1rmKg) kinds.push("e1rm");
  return kinds;
}

/**
 * Ids of ticked sets that beat every earlier set (history plus earlier sets this
 * session), so the PR badge marks each new high, not every set above the old one.
 */
export function liveRecordSetIds(sets: WorkoutSet[], logType: LogType, historyBests: ExerciseBests | null): Set<string> {
  const ids = new Set<string>();
  let running = historyBests;
  for (const workoutSet of sets) {
    const set = workoutSet.completed ? asLoadedSet(workoutSet.values, logType) : null;
    if (!set) continue;
    if (recordsBeaten(set, running).length > 0) ids.add(workoutSet.id);
    if (running) running = addToBests(running, set);
  }
  return ids;
}

/** The records a finished workout sets, at most one per kind per exercise (its best). */
export function detectRecords(exercises: LoggedExercise[], history: CompletedWorkout[]): PersonalRecord[] {
  const records: PersonalRecord[] = [];
  const historyBests = bestsByExercise(history);
  for (const entry of exercises) {
    const previous = historyBests.get(entry.exerciseId) ?? null;
    const best = new Map<RecordKind, PersonalRecord>();
    for (const { values } of entry.sets) {
      const set = asLoadedSet(values, entry.logType);
      if (!set) continue;
      for (const kind of recordsBeaten(set, previous)) {
        const value = kind === "weight" ? set.weightKg : estimateOneRepMax(set.weightKg, set.reps);
        const current = best.get(kind);
        if (!current || value > current.value) {
          best.set(kind, { exerciseId: entry.exerciseId, kind, weightKg: set.weightKg, reps: set.reps, value });
        }
      }
    }
    records.push(...best.values());
  }
  return records;
}

/** Number of exercises with at least one record — what the "2 PR" badge counts. */
export const recordExerciseCount = (records: PersonalRecord[]) => new Set(records.map((r) => r.exerciseId)).size;
