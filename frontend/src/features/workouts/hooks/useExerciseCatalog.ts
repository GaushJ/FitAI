"use client";

import { useMemo } from "react";
import { createCatalog, createCustomExercise } from "@/features/workouts/catalog/exerciseCatalog";
import { useWorkoutsData } from "@/features/workouts/data/WorkoutsDataContext";
import { createId } from "@/features/workouts/domain/ids";
import type { CustomExerciseInput, Exercise } from "@/features/workouts/domain/types";
import { useLoadedList } from "@/features/workouts/hooks/useLoadedList";

/** Built-in plus custom exercises, and a way to add a custom one. */
export function useExerciseCatalog() {
  const { customExercises } = useWorkoutsData();
  const custom = useLoadedList(customExercises.list, "Couldn't load your custom exercises.");
  const catalog = useMemo(() => createCatalog(custom.items), [custom.items]);

  const addCustomExercise = async (input: CustomExerciseInput): Promise<Exercise> => {
    const exercise = createCustomExercise(input, `custom-${createId()}`);
    await customExercises.add(exercise);
    await custom.refresh();
    return exercise;
  };

  return { catalog, loading: custom.loading, addCustomExercise };
}
