import { jest } from "@jest/globals";
import type { WorkoutsDataSources } from "@/features/workouts/data/ports";
import type { ActiveWorkout, CompletedWorkout, Exercise, Routine } from "@/features/workouts/domain/types";

/** In-memory workouts storage for screen tests, with the calls recorded as jest mocks. */
export function createFakeSources(seed: { history?: CompletedWorkout[]; routines?: Routine[]; active?: ActiveWorkout | null } = {}) {
  let history = [...(seed.history ?? [])];
  let routines = [...(seed.routines ?? [])];
  let custom: Exercise[] = [];
  let active = seed.active ?? null;
  const listeners = new Set<() => void>();

  const sources: WorkoutsDataSources = {
    activeWorkout: {
      get: () => active,
      save: jest.fn((workout: ActiveWorkout) => {
        active = workout;
        listeners.forEach((l) => l());
      }),
      clear: jest.fn(() => {
        active = null;
        listeners.forEach((l) => l());
      }),
      subscribe: (onChange) => {
        listeners.add(onChange);
        return () => listeners.delete(onChange);
      },
    },
    history: {
      list: jest.fn(async () => history),
      add: jest.fn(async (workout: CompletedWorkout) => {
        history = [workout, ...history.filter((w) => w.id !== workout.id)];
      }),
      remove: jest.fn(async (id: string) => {
        history = history.filter((w) => w.id !== id);
      }),
    },
    routines: {
      list: jest.fn(async () => routines),
      save: jest.fn(async (routine: Routine) => {
        routines = [routine, ...routines.filter((r) => r.id !== routine.id)];
      }),
      remove: jest.fn(async (id: string) => {
        routines = routines.filter((r) => r.id !== id);
      }),
    },
    customExercises: {
      list: jest.fn(async () => custom),
      add: jest.fn(async (exercise: Exercise) => {
        custom = [exercise, ...custom];
      }),
    },
  };
  return { sources, current: () => ({ history, routines, active }) };
}

export const pushDay: Routine = {
  id: "r-push",
  name: "Push Day",
  exercises: [
    { exerciseId: "machine-chest-press", targetSets: 3 },
    { exerciseId: "dumbbell-lateral-raise", targetSets: 2 },
  ],
  createdAt: "2026-12-01T10:00:00.000Z",
};

export const pastWorkout: CompletedWorkout = {
  id: "w-1",
  name: "Push Day",
  note: "",
  startedAt: "2026-12-20T18:00:00.000Z",
  finishedAt: "2026-12-20T18:54:00.000Z",
  routineId: "r-push",
  exercises: [
    {
      exerciseId: "machine-chest-press",
      logType: "weight_reps",
      sets: [
        { tag: "normal", values: { weightKg: 60, reps: 10 } },
        { tag: "normal", values: { weightKg: 60, reps: 8 } },
      ],
    },
  ],
  records: [],
  source: "mobile",
};
