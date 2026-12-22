"use client";

import { useWorkoutsData } from "@/features/workouts/data/WorkoutsDataContext";
import { createId } from "@/features/workouts/domain/ids";
import type { CompletedWorkout, Routine } from "@/features/workouts/domain/types";
import { duplicateRoutine, routineFromWorkout, updateRoutineFromWorkout } from "@/features/workouts/domain/workoutFactory";
import { useLoadedList } from "@/features/workouts/hooks/useLoadedList";

/** Saved routines and every way to change them. */
export function useRoutines() {
  const { routines: repository } = useWorkoutsData();
  const { items, loading, error, refresh } = useLoadedList(repository.list, "Couldn't load your routines.");

  const persist = async (routine: Routine) => {
    await repository.save(routine);
    await refresh();
    return routine;
  };

  return {
    routines: items,
    refresh,
    loading,
    error,
    /** From the routine editor: a new routine, or an edited one (same id). */
    save: (routine: Routine) => persist(routine),
    saveFromWorkout: (workout: CompletedWorkout) => persist(routineFromWorkout(workout, createId(), new Date())),
    updateFromWorkout: (routine: Routine, workout: CompletedWorkout) => persist(updateRoutineFromWorkout(routine, workout)),
    duplicate: (routine: Routine) => persist(duplicateRoutine(routine, createId(), new Date())),
    remove: async (id: string) => {
      await repository.remove(id);
      await refresh();
    },
  };
}
