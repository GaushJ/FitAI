import { deleteRoutine, deleteWorkout, fetchRoutines, fetchWorkouts, saveRoutine, saveWorkout } from "@/features/workouts/api";
import type { DeviceStorage } from "@/features/workouts/data/deviceStorage";
import type { ActiveWorkoutStore, CustomExerciseRepository, WorkoutsDataSources } from "@/features/workouts/data/ports";
import type { ActiveWorkout, Exercise } from "@/features/workouts/domain/types";

/**
 * The workouts ports for one signed-in user. History and routines live on the
 * backend (shared with web and the watch); the workout in progress and custom
 * exercises stay on this phone, like web keeps them in the browser.
 */
export function createWorkoutsData(storage: DeviceStorage, userId: number): WorkoutsDataSources {
  const key = (name: string) => `${userId}_${name}`;
  return {
    activeWorkout: createActiveWorkoutStore(storage, key("active")),
    history: {
      list: fetchWorkouts,
      add: async (workout) => {
        await saveWorkout({ ...workout, source: workout.source ?? "mobile" });
      },
      remove: async (id) => {
        await deleteWorkout(id);
      },
    },
    routines: {
      list: fetchRoutines,
      save: async (routine) => {
        await saveRoutine(routine);
      },
      remove: async (id) => {
        await deleteRoutine(id);
      },
    },
    customExercises: createCustomExerciseRepository(storage, key("custom_exercises")),
  };
}

function createActiveWorkoutStore(storage: DeviceStorage, key: string): ActiveWorkoutStore {
  const listeners = new Set<() => void>();
  // Read once, then served from memory: useSyncExternalStore needs the same object while nothing changed.
  let current = storage.read<ActiveWorkout | null>(key, null);
  const notify = () => listeners.forEach((listener) => listener());

  return {
    get: () => current,
    save(workout) {
      current = workout;
      storage.write(key, workout);
      notify();
    },
    clear() {
      current = null;
      storage.remove(key);
      notify();
    },
    subscribe(onChange) {
      listeners.add(onChange);
      return () => listeners.delete(onChange);
    },
  };
}

function createCustomExerciseRepository(storage: DeviceStorage, key: string): CustomExerciseRepository {
  return {
    list: async () => storage.read<Exercise[]>(key, []),
    add: async (exercise) => {
      const existing = storage.read<Exercise[]>(key, []).filter((e) => e.id !== exercise.id);
      storage.write(key, [exercise, ...existing]);
    },
  };
}
