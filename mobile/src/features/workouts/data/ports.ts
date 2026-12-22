import type { ActiveWorkout, CompletedWorkout, Exercise, Routine } from "@/features/workouts/domain/types";

/**
 * Storage contracts the workouts UI depends on. Hooks only see these interfaces,
 * so moving history to the backend means writing an API-backed implementation and
 * passing it to <WorkoutsDataProvider>; no component changes.
 */

/**
 * The workout in progress. Synchronous and device-local on purpose: it must survive
 * refreshes and offline gyms, and is written on every keystroke.
 */
export interface ActiveWorkoutStore {
  get(): ActiveWorkout | null;
  save(workout: ActiveWorkout): void;
  clear(): void;
  /** Called after any change, including from another tab. Returns an unsubscribe function. */
  subscribe(onChange: () => void): () => void;
}

export interface WorkoutHistoryRepository {
  /** Newest first. */
  list(): Promise<CompletedWorkout[]>;
  /** Inserts, or overwrites the workout with the same id (an edit). */
  add(workout: CompletedWorkout): Promise<void>;
  remove(id: string): Promise<void>;
}

export interface RoutineRepository {
  /** Newest first. */
  list(): Promise<Routine[]>;
  save(routine: Routine): Promise<void>;
  remove(id: string): Promise<void>;
}

export interface CustomExerciseRepository {
  list(): Promise<Exercise[]>;
  add(exercise: Exercise): Promise<void>;
}

export interface WorkoutsDataSources {
  activeWorkout: ActiveWorkoutStore;
  history: WorkoutHistoryRepository;
  routines: RoutineRepository;
  customExercises: CustomExerciseRepository;
}
