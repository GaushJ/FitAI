import { useRouter } from "expo-router";
import type { ExerciseCatalog } from "@/features/workouts/catalog/exerciseCatalog";
import { createId } from "@/features/workouts/domain/ids";
import type { ActiveWorkout, CompletedWorkout, Exercise, Routine } from "@/features/workouts/domain/types";
import {
  createActiveWorkout,
  createWorkoutExerciseFromHistory,
  editWorkout,
  repeatWorkout,
} from "@/features/workouts/domain/workoutFactory";
import { useActiveWorkout } from "@/features/workouts/hooks/useActiveWorkout";
import { WORKOUT_ROUTES } from "@/features/workouts/routes";

/** Starts a workout (empty, from a routine, or from a past workout) and opens the logger. */
export function useStartWorkout(history: CompletedWorkout[], catalog: ExerciseCatalog) {
  const router = useRouter();
  const { workout, begin, discard } = useActiveWorkout();
  const open = () => router.push(WORKOUT_ROUTES.active);

  const startEmpty = () => {
    begin(createActiveWorkout({ now: new Date(), newId: createId }));
    open();
  };

  const startRoutine = (routine: Routine) => {
    const exercises = routine.exercises.flatMap(({ exerciseId, targetSets }) => {
      const exercise: Exercise | undefined = catalog.get(exerciseId);
      return exercise ? [createWorkoutExerciseFromHistory(exercise, history, createId, targetSets)] : [];
    });
    begin(createActiveWorkout({ now: new Date(), newId: createId, name: routine.name, routineId: routine.id, exercises }));
    open();
  };

  return {
    inProgress: workout,
    startEmpty,
    startRoutine,
    repeat: (past: CompletedWorkout) => {
      begin(repeatWorkout(past, catalog, new Date(), createId));
      open();
    },
    edit: (past: CompletedWorkout) => {
      begin(editWorkout(past, createId));
      open();
    },
    /** A workout built elsewhere, e.g. a routine with today's overload targets filled in. */
    startPrepared: (prepared: ActiveWorkout) => {
      begin(prepared);
      open();
    },
    resume: open,
    discard,
  };
}
