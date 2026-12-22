"use client";

import { useCallback, useSyncExternalStore } from "react";
import { useWorkoutsData } from "@/features/workouts/data/WorkoutsDataContext";
import type { ActiveWorkout } from "@/features/workouts/domain/types";
import { workoutReducer, type WorkoutAction } from "@/features/workouts/domain/workoutReducer";

const noWorkoutOnServer = () => null;

/**
 * The workout in progress, live across components and tabs. Every change is
 * written to the device straight away, so nothing is lost on refresh.
 */
export function useActiveWorkout() {
  const { activeWorkout: store } = useWorkoutsData();
  const workout = useSyncExternalStore(store.subscribe, store.get, noWorkoutOnServer);

  const dispatch = useCallback(
    (action: WorkoutAction) => {
      const current = store.get();
      if (current) store.save(workoutReducer(current, action));
    },
    [store],
  );

  const begin = useCallback((next: ActiveWorkout) => store.save(next), [store]);

  return { workout, dispatch, begin, discard: store.clear };
}
