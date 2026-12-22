import type { ExerciseCatalog } from "@/features/workouts/catalog/exerciseCatalog";
import { lastPerformance } from "@/features/workouts/domain/history";
import { createId } from "@/features/workouts/domain/ids";
import { canComplete } from "@/features/workouts/domain/sets";
import type { CompletedWorkout, SetField, SetTag, WorkoutExercise, WorkoutSet } from "@/features/workouts/domain/types";
import { createSet, createWorkoutExerciseFromHistory, nextSetPrefill } from "@/features/workouts/domain/workoutFactory";
import { useActiveWorkout } from "@/features/workouts/hooks/useActiveWorkout";

interface UseWorkoutLoggerOptions {
  history: CompletedWorkout[];
  catalog: ExerciseCatalog;
  /** Called with the exercise's rest time whenever a set is ticked. */
  onSetCompleted: (restSeconds: number) => void;
}

/**
 * Logger actions that need more than the reducer: anything that reads history
 * (prefills) or has side effects (rest timer). Everything else is a plain dispatch.
 */
export function useWorkoutLogger({ history, catalog, onSetCompleted }: UseWorkoutLoggerOptions) {
  const { workout, dispatch } = useActiveWorkout();

  const entriesFor = (exerciseIds: string[]) =>
    exerciseIds.flatMap((id) => {
      const exercise = catalog.get(id);
      return exercise ? [createWorkoutExerciseFromHistory(exercise, history, createId)] : [];
    });

  return {
    workout,
    rename: (name: string) => dispatch({ type: "rename", name }),
    setNote: (note: string) => dispatch({ type: "setNote", note }),
    addExercises: (exerciseIds: string[]) => dispatch({ type: "addExercises", entries: entriesFor(exerciseIds) }),
    replaceExercise: (entryId: string, exerciseId: string) => {
      const [entry] = entriesFor([exerciseId]);
      if (entry) dispatch({ type: "replaceExercise", entryId, entry });
    },
    removeExercise: (entryId: string) => dispatch({ type: "removeExercise", entryId }),
    moveExercise: (entryId: string, offset: -1 | 1) => dispatch({ type: "moveExercise", entryId, offset }),
    setExerciseNote: (entryId: string, note: string) => dispatch({ type: "setExerciseNote", entryId, note }),
    setRestSeconds: (entryId: string, seconds: number) => dispatch({ type: "setRestSeconds", entryId, seconds }),
    addSet: (entry: WorkoutExercise) => {
      const previous = lastPerformance(history, entry.exerciseId)?.sets ?? [];
      dispatch({ type: "addSet", entryId: entry.id, set: createSet(createId, nextSetPrefill(entry, previous)) });
    },
    removeSet: (entryId: string, setId: string) => dispatch({ type: "removeSet", entryId, setId }),
    updateSetValue: (entryId: string, setId: string, field: SetField, value: number | undefined) =>
      dispatch({ type: "updateSetValue", entryId, setId, field, value }),
    copyPrefill: (entryId: string, setId: string) => dispatch({ type: "copyPrefill", entryId, setId }),
    setSetTag: (entryId: string, setId: string, tag: SetTag) => dispatch({ type: "setSetTag", entryId, setId, tag }),
    toggleSet: (entry: WorkoutExercise, set: WorkoutSet) => {
      dispatch({ type: "toggleSetComplete", entryId: entry.id, setId: set.id });
      if (!set.completed && canComplete(set, entry.logType)) onSetCompleted(entry.restSeconds);
    },
  };
}

export type WorkoutLogger = ReturnType<typeof useWorkoutLogger>;
