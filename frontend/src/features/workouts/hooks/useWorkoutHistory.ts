"use client";

import { useWorkoutsData } from "@/features/workouts/data/WorkoutsDataContext";
import { useLoadedList } from "@/features/workouts/hooks/useLoadedList";

/** Finished workouts, newest first. */
export function useWorkoutHistory() {
  const { history } = useWorkoutsData();
  const { items, loading, error, refresh } = useLoadedList(history.list, "Couldn't load your workouts.");
  return {
    workouts: items,
    loading,
    error,
    refresh,
    remove: async (id: string) => {
      await history.remove(id);
      await refresh();
    },
  };
}
