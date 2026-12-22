import { LOADED_LOG_TYPES } from "@/features/workouts/domain/logTypes";
import { setVolume } from "@/features/workouts/domain/metrics";
import type { CompletedWorkout, LoggedSet, LogType, Routine, SetTag, SetValues } from "@/features/workouts/domain/types";
import type { OverloadMode } from "@/features/overload/domain/settings";

export interface TargetSet {
  tag: SetTag;
  values: SetValues;
  /** What changed since last time, so the sheet can highlight it. */
  change: "none" | "weight" | "added";
}

export interface ExerciseTarget {
  exerciseId: string;
  logType: LogType;
  sets: TargetSet[];
  lastVolumeKg: number;
  targetVolumeKg: number;
}

export interface RoutineTarget {
  routine: Routine;
  /** When the sets being beaten were done; null when the routine has never been logged. */
  lastDoneAt: string | null;
  /** Only exercises with a previous session; the rest have nothing to beat yet. */
  exercises: ExerciseTarget[];
  lastVolumeKg: number;
  targetVolumeKg: number;
}

const volumeOf = (sets: { values: SetValues }[], logType: LogType) =>
  sets.reduce((sum, set) => sum + setVolume(set.values, logType), 0);

/**
 * Last session's sets, progressed. "weight" adds `stepKg` to every working set that
 * carries weight (warm-ups, bodyweight and timed sets stay as they were); "sets"
 * repeats the last working set once more.
 */
export function progressSets(sets: LoggedSet[], logType: LogType, mode: OverloadMode, stepKg: number): TargetSet[] {
  const same = sets.map((s): TargetSet => ({ tag: s.tag, values: { ...s.values }, change: "none" }));
  if (mode === "sets") {
    const template = [...sets].reverse().find((s) => s.tag !== "warmup") ?? sets[sets.length - 1];
    return template ? [...same, { tag: "normal", values: { ...template.values }, change: "added" }] : same;
  }
  if (!LOADED_LOG_TYPES.has(logType)) return same;
  return same.map((s) =>
    s.tag !== "warmup" && (s.values.weightKg ?? 0) > 0
      ? { ...s, values: { ...s.values, weightKg: (s.values.weightKg ?? 0) + stepKg }, change: "weight" }
      : s,
  );
}

/**
 * Today's target for `routine`: each of its exercises as done in the routine's last
 * session (or, for one added since, its latest session anywhere), progressed by `mode`.
 */
export function routineTarget(
  routine: Routine,
  history: CompletedWorkout[],
  mode: OverloadMode,
  stepKg: number,
): RoutineTarget {
  const lastSession = history.find((w) => w.routineId === routine.id) ?? null;
  const exercises: ExerciseTarget[] = [];

  for (const { exerciseId } of routine.exercises) {
    const logged =
      lastSession?.exercises.find((e) => e.exerciseId === exerciseId) ??
      history.flatMap((w) => w.exercises).find((e) => e.exerciseId === exerciseId);
    if (!logged || logged.sets.length === 0) continue;
    const sets = progressSets(logged.sets, logged.logType, mode, stepKg);
    exercises.push({
      exerciseId,
      logType: logged.logType,
      sets,
      lastVolumeKg: volumeOf(logged.sets, logged.logType),
      targetVolumeKg: volumeOf(sets, logged.logType),
    });
  }

  return {
    routine,
    lastDoneAt: exercises.length > 0 ? (lastSession?.finishedAt ?? null) : null,
    exercises,
    lastVolumeKg: exercises.reduce((sum, e) => sum + e.lastVolumeKg, 0),
    targetVolumeKg: exercises.reduce((sum, e) => sum + e.targetVolumeKg, 0),
  };
}

/** Whole-percent change from last time to the target, e.g. 10 for +10%. */
export const targetChangePercent = ({ lastVolumeKg, targetVolumeKg }: RoutineTarget) =>
  lastVolumeKg > 0 ? Math.round(((targetVolumeKg - lastVolumeKg) / lastVolumeKg) * 100) : 0;
