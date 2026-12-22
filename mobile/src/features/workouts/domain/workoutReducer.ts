import { nextSetTag } from "@/features/workouts/domain/setTags";
import { canComplete, effectiveValues } from "@/features/workouts/domain/sets";
import type { ActiveWorkout, SetField, SetTag, WorkoutExercise, WorkoutSet } from "@/features/workouts/domain/types";

/**
 * Every change the logger can make to the active workout. The reducer is pure:
 * anything random (ids) or derived from history (prefills) arrives in the action.
 */
export type WorkoutAction =
  | { type: "rename"; name: string }
  | { type: "setNote"; note: string }
  | { type: "addExercises"; entries: WorkoutExercise[] }
  | { type: "replaceExercise"; entryId: string; entry: WorkoutExercise }
  | { type: "removeExercise"; entryId: string }
  | { type: "moveExercise"; entryId: string; offset: -1 | 1 }
  | { type: "setExerciseNote"; entryId: string; note: string }
  | { type: "setRestSeconds"; entryId: string; seconds: number }
  | { type: "addSet"; entryId: string; set: WorkoutSet }
  | { type: "removeSet"; entryId: string; setId: string }
  | { type: "updateSetValue"; entryId: string; setId: string; field: SetField; value: number | undefined }
  | { type: "copyPrefill"; entryId: string; setId: string }
  | { type: "toggleSetComplete"; entryId: string; setId: string }
  | { type: "cycleSetTag"; entryId: string; setId: string }
  | { type: "setSetTag"; entryId: string; setId: string; tag: SetTag };

const MIN_REST_SECONDS = 0;
const MAX_REST_SECONDS = 600;

function mapEntry(workout: ActiveWorkout, entryId: string, update: (entry: WorkoutExercise) => WorkoutExercise) {
  return { ...workout, exercises: workout.exercises.map((e) => (e.id === entryId ? update(e) : e)) };
}

function mapSet(workout: ActiveWorkout, entryId: string, setId: string, update: (set: WorkoutSet, entry: WorkoutExercise) => WorkoutSet) {
  return mapEntry(workout, entryId, (entry) => ({
    ...entry,
    sets: entry.sets.map((s) => (s.id === setId ? update(s, entry) : s)),
  }));
}

function move<T>(items: T[], from: number, to: number): T[] {
  if (from < 0 || to < 0 || to >= items.length) return items;
  const next = [...items];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

/** Ticking locks in the prefilled numbers; unticking keeps whatever was recorded. */
function toggleComplete(set: WorkoutSet, entry: WorkoutExercise): WorkoutSet {
  if (set.completed) return { ...set, completed: false };
  if (!canComplete(set, entry.logType)) return set;
  return { ...set, values: effectiveValues(set), completed: true };
}

export function workoutReducer(workout: ActiveWorkout, action: WorkoutAction): ActiveWorkout {
  switch (action.type) {
    case "rename":
      return { ...workout, name: action.name };
    case "setNote":
      return { ...workout, note: action.note };
    case "addExercises":
      return { ...workout, exercises: [...workout.exercises, ...action.entries] };
    case "replaceExercise":
      return { ...workout, exercises: workout.exercises.map((e) => (e.id === action.entryId ? action.entry : e)) };
    case "removeExercise":
      return { ...workout, exercises: workout.exercises.filter((e) => e.id !== action.entryId) };
    case "moveExercise": {
      const from = workout.exercises.findIndex((e) => e.id === action.entryId);
      return { ...workout, exercises: move(workout.exercises, from, from + action.offset) };
    }
    case "setExerciseNote":
      return mapEntry(workout, action.entryId, (e) => ({ ...e, note: action.note }));
    case "setRestSeconds": {
      const seconds = Math.min(MAX_REST_SECONDS, Math.max(MIN_REST_SECONDS, action.seconds));
      return mapEntry(workout, action.entryId, (e) => ({ ...e, restSeconds: seconds }));
    }
    case "addSet":
      return mapEntry(workout, action.entryId, (e) => ({ ...e, sets: [...e.sets, action.set] }));
    case "removeSet":
      return mapEntry(workout, action.entryId, (e) => ({ ...e, sets: e.sets.filter((s) => s.id !== action.setId) }));
    case "updateSetValue":
      return mapSet(workout, action.entryId, action.setId, (s) => ({
        ...s,
        values: { ...s.values, [action.field]: action.value },
      }));
    case "copyPrefill":
      return mapSet(workout, action.entryId, action.setId, (s) => ({ ...s, values: { ...s.prefill } }));
    case "toggleSetComplete":
      return mapSet(workout, action.entryId, action.setId, toggleComplete);
    case "cycleSetTag":
      return mapSet(workout, action.entryId, action.setId, (s) => ({ ...s, tag: nextSetTag(s.tag) }));
    case "setSetTag":
      return mapSet(workout, action.entryId, action.setId, (s) => ({ ...s, tag: action.tag }));
  }
}
