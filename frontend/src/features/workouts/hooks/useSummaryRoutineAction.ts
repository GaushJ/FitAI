"use client";

import { useState } from "react";
import { getErrorMessage } from "@/lib/errors";
import type { Notice } from "@/types/notice";
import type { CompletedWorkout, Routine } from "@/features/workouts/domain/types";
import { differsFromRoutine } from "@/features/workouts/domain/workoutFactory";
import { useRoutines } from "@/features/workouts/hooks/useRoutines";

export type RoutineAction = "save" | "update" | null;

/**
 * Which routine button the summary offers: "Save as routine" for a free workout,
 * "Update routine" when a routine's workout drifted from it, otherwise none.
 */
function availableAction(workout: CompletedWorkout, routine: Routine | undefined): RoutineAction {
  if (!workout.routineId) return "save";
  return routine && differsFromRoutine(routine, workout) ? "update" : null;
}

export function useSummaryRoutineAction(workout: CompletedWorkout | undefined) {
  const routines = useRoutines();
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [notice, setNotice] = useState<Notice | null>(null);

  const routine = workout?.routineId ? routines.routines.find((r) => r.id === workout.routineId) : undefined;
  const action = workout && !routines.loading && !done ? availableAction(workout, routine) : null;

  const run = async () => {
    if (!workout || !action) return;
    setBusy(true);
    try {
      if (action === "update" && routine) await routines.updateFromWorkout(routine, workout);
      else await routines.saveFromWorkout(workout);
      setDone(true);
      setNotice({ tone: "success", text: action === "update" ? "Routine updated." : `Saved "${workout.name}" as a routine.` });
    } catch (err) {
      setNotice({ tone: "error", text: getErrorMessage(err, "Couldn't save the routine.") });
    } finally {
      setBusy(false);
    }
  };

  return { action, busy, notice, run };
}
