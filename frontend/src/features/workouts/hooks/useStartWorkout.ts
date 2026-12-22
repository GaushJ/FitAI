"use client";

import { useRouter } from "next/navigation";
import type { ExerciseCatalog } from "@/features/workouts/catalog/exerciseCatalog";
import { createId } from "@/features/workouts/domain/ids";
import type { CompletedWorkout, Exercise, Routine } from "@/features/workouts/domain/types";
import { createActiveWorkout, createWorkoutExerciseFromHistory } from "@/features/workouts/domain/workoutFactory";
import { useActiveWorkout } from "@/features/workouts/hooks/useActiveWorkout";
import { WORKOUT_ROUTES } from "@/features/workouts/routes";

/** Starts a workout (empty or from a routine) and opens the logger. */
export function useStartWorkout(history: CompletedWorkout[], catalog: ExerciseCatalog) {
  const router = useRouter();
  const { workout, begin, discard } = useActiveWorkout();

  const startEmpty = () => {
    begin(createActiveWorkout({ now: new Date(), newId: createId }));
    router.push(WORKOUT_ROUTES.active);
  };

  const startRoutine = (routine: Routine) => {
    const exercises = routine.exercises.flatMap(({ exerciseId, targetSets }) => {
      const exercise: Exercise | undefined = catalog.get(exerciseId);
      return exercise ? [createWorkoutExerciseFromHistory(exercise, history, createId, targetSets)] : [];
    });
    begin(createActiveWorkout({ now: new Date(), newId: createId, name: routine.name, routineId: routine.id, exercises }));
    router.push(WORKOUT_ROUTES.active);
  };

  return {
    inProgress: workout,
    startEmpty,
    startRoutine,
    resume: () => router.push(WORKOUT_ROUTES.active),
    discard,
  };
}
