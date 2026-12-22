import { DEFAULT_SET_COUNT } from "@/features/workouts/domain/workoutFactory";
import type { Routine, RoutineExercise } from "@/features/workouts/domain/types";

/**
 * The routine editor's working copy (W7 / M7). Pure: the editor hook holds one of
 * these and swaps it for the result of each function.
 */
export interface RoutineDraft {
  name: string;
  exercises: RoutineExercise[];
}

export const MIN_TARGET_SETS = 1;
export const MAX_TARGET_SETS = 20;

export const draftFromRoutine = (routine: Routine | null): RoutineDraft => ({
  name: routine?.name ?? "",
  exercises: routine ? routine.exercises.map((e) => ({ ...e })) : [],
});

/** Appends exercises with the default set count; one already in the routine isn't added twice. */
export function addDraftExercises(draft: RoutineDraft, exerciseIds: string[]): RoutineDraft {
  const present = new Set(draft.exercises.map((e) => e.exerciseId));
  const added = [...new Set(exerciseIds)].filter((id) => !present.has(id)).map((exerciseId) => ({ exerciseId, targetSets: DEFAULT_SET_COUNT }));
  return { ...draft, exercises: [...draft.exercises, ...added] };
}

export const removeDraftExercise = (draft: RoutineDraft, exerciseId: string): RoutineDraft => ({
  ...draft,
  exercises: draft.exercises.filter((e) => e.exerciseId !== exerciseId),
});

export const setDraftTargetSets = (draft: RoutineDraft, exerciseId: string, targetSets: number): RoutineDraft => ({
  ...draft,
  exercises: draft.exercises.map((e) =>
    e.exerciseId === exerciseId ? { ...e, targetSets: Math.min(MAX_TARGET_SETS, Math.max(MIN_TARGET_SETS, targetSets)) } : e,
  ),
});

/** Moves the exercise at `from` to `to` (both clamped to the list). */
export function moveDraftExercise(draft: RoutineDraft, from: number, to: number): RoutineDraft {
  const last = draft.exercises.length - 1;
  const target = Math.min(last, Math.max(0, to));
  if (from < 0 || from > last || from === target) return draft;
  const exercises = [...draft.exercises];
  const [moved] = exercises.splice(from, 1);
  exercises.splice(target, 0, moved);
  return { ...draft, exercises };
}

/** Why the draft can't be saved yet, or null when it can. */
export function draftProblem(draft: RoutineDraft): string | null {
  if (!draft.name.trim()) return "Give the routine a name.";
  if (draft.exercises.length === 0) return "Add at least one exercise.";
  return null;
}

/** The routine to save: the edited one keeps its id and creation date. */
export function routineFromDraft(draft: RoutineDraft, existing: Routine | null, newId: string, now: Date): Routine {
  return {
    id: existing?.id ?? newId,
    name: draft.name.trim(),
    exercises: draft.exercises,
    createdAt: existing?.createdAt ?? now.toISOString(),
  };
}
