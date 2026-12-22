import type { ExerciseCatalog } from "@/features/workouts/catalog/exerciseCatalog";
import {
  createActiveWorkout,
  createWorkoutExercise,
  createWorkoutExerciseFromHistory,
  type IdFactory,
} from "@/features/workouts/domain/workoutFactory";
import type { ActiveWorkout, CompletedWorkout, WorkoutExercise } from "@/features/workouts/domain/types";
import type { RoutineTarget } from "@/features/overload/domain/overloadTarget";

/**
 * The routine as a new workout with today's targets filled in (still unticked).
 * Exercises without a target start as a plain routine would.
 */
export function workoutFromTarget(
  target: RoutineTarget,
  catalog: ExerciseCatalog,
  history: CompletedWorkout[],
  now: Date,
  newId: IdFactory,
): ActiveWorkout {
  const exercises = target.routine.exercises.flatMap(({ exerciseId, targetSets }): WorkoutExercise[] => {
    const exercise = catalog.get(exerciseId);
    if (!exercise) return [];
    const planned = target.exercises.find((e) => e.exerciseId === exerciseId);
    if (!planned) return [createWorkoutExerciseFromHistory(exercise, history, newId, targetSets)];
    const entry = createWorkoutExercise({ exercise, previousSets: planned.sets, newId });
    return [{ ...entry, sets: entry.sets.map((set, i) => ({ ...set, tag: planned.sets[i].tag })) }];
  });
  return createActiveWorkout({ now, newId, name: target.routine.name, routineId: target.routine.id, exercises });
}
