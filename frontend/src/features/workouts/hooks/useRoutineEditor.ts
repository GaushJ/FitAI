"use client";

import { useState } from "react";
import { getErrorMessage } from "@/lib/errors";
import { createId } from "@/features/workouts/domain/ids";
import {
  addDraftExercises,
  draftFromRoutine,
  draftProblem,
  moveDraftExercise,
  removeDraftExercise,
  routineFromDraft,
  setDraftTargetSets,
} from "@/features/workouts/domain/routineDraft";
import type { Routine } from "@/features/workouts/domain/types";

/** Routine editor state: a draft of `routine` (or a blank one) and saving it through `onSave`. */
export function useRoutineEditor(routine: Routine | null, onSave: (routine: Routine) => Promise<unknown>) {
  const [draft, setDraft] = useState(() => draftFromRoutine(routine));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const change = (next: typeof draft) => {
    setError(null);
    setDraft(next);
  };

  /** Resolves true once saved; false when the draft is incomplete or the save failed (see `error`). */
  const save = async (): Promise<boolean> => {
    const problem = draftProblem(draft);
    if (problem) {
      setError(problem);
      return false;
    }
    setSaving(true);
    try {
      await onSave(routineFromDraft(draft, routine, createId(), new Date()));
      return true;
    } catch (err) {
      setError(getErrorMessage(err, "Couldn't save the routine."));
      return false;
    } finally {
      setSaving(false);
    }
  };

  return {
    draft,
    saving,
    error,
    rename: (name: string) => change({ ...draft, name }),
    addExercises: (exerciseIds: string[]) => change(addDraftExercises(draft, exerciseIds)),
    removeExercise: (exerciseId: string) => change(removeDraftExercise(draft, exerciseId)),
    setTargetSets: (exerciseId: string, targetSets: number) => change(setDraftTargetSets(draft, exerciseId, targetSets)),
    moveExercise: (from: number, to: number) => change(moveDraftExercise(draft, from, to)),
    save,
  };
}
