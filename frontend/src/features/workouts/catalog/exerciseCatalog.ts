import builtInData from "@/features/workouts/catalog/exercises.json";
import { muscleGroupLabel, equipmentLabel } from "@/features/workouts/catalog/options";
import type { CustomExerciseInput, Exercise } from "@/features/workouts/domain/types";

/**
 * The 238 built-in exercises. exercises.json is generated from the appendix of
 * WORKOUT_TRACKING_FOR_DESIGN.md plus free-exercise-db (see scripts/build_exercise_catalog.py);
 * don't edit it by hand.
 */
export const BUILT_IN_EXERCISES: readonly Exercise[] = (builtInData as Omit<Exercise, "isCustom">[]).map((e) => ({
  ...e,
  isCustom: false,
}));

/** Read-only lookup over built-in plus the user's custom exercises. */
export interface ExerciseCatalog {
  all: readonly Exercise[];
  get: (id: string) => Exercise | undefined;
}

export function createCatalog(custom: readonly Exercise[]): ExerciseCatalog {
  const all = [...BUILT_IN_EXERCISES, ...custom];
  const byId = new Map(all.map((e) => [e.id, e]));
  return { all, get: (id) => byId.get(id) };
}

/** A user-made exercise: no photo (placeholder tile) and no instructions. */
export function createCustomExercise(input: CustomExerciseInput, id: string): Exercise {
  return {
    id,
    name: input.name.trim(),
    muscleGroup: input.muscleGroup,
    primaryMuscle: muscleGroupLabel(input.muscleGroup),
    secondaryMuscles: [],
    equipment: equipmentLabel(input.equipmentFilter),
    equipmentFilter: input.equipmentFilter,
    logType: input.logType,
    imageId: null,
    aliases: [],
    instructions: [],
    isCustom: true,
  };
}
