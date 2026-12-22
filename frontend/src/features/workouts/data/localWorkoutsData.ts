import { getStoredUser } from "@/lib/storage/authStorage";
import type {
  ActiveWorkoutStore,
  CustomExerciseRepository,
  WorkoutsDataSources,
} from "@/features/workouts/data/ports";
import type { ActiveWorkout, CompletedWorkout, Exercise, Routine } from "@/features/workouts/domain/types";

/**
 * localStorage implementations of the workouts ports. Keys are scoped to the
 * signed-in user so two accounts on one browser never see each other's data.
 * Writes may throw (quota, private mode); callers surface that as an error.
 */

const KEY_PREFIX = "fitvoice_workouts";

const storageKey = (name: string) => `${KEY_PREFIX}:${getStoredUser()?.id ?? "anon"}:${name}`;

const isBrowser = () => typeof window !== "undefined";

function readJson<T>(key: string, fallback: T): T {
  if (!isBrowser()) return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

const writeJson = (key: string, value: unknown) => localStorage.setItem(key, JSON.stringify(value));

/** A JSON array under one key, newest first. */
function localList<T extends { id: string }>(name: string) {
  const read = () => readJson<T[]>(storageKey(name), []);
  const write = (items: T[]) => writeJson(storageKey(name), items);
  return {
    list: async () => read(),
    /** Inserts at the front, or replaces in place when the id exists. */
    upsert: async (item: T) => {
      const items = read();
      const index = items.findIndex((i) => i.id === item.id);
      write(index === -1 ? [item, ...items] : items.map((i) => (i.id === item.id ? item : i)));
    },
    remove: async (id: string) => write(read().filter((i) => i.id !== id)),
  };
}

function createActiveWorkoutStore(): ActiveWorkoutStore {
  const listeners = new Set<() => void>();
  // useSyncExternalStore needs the same object back while nothing changed.
  let cache: { raw: string | null; value: ActiveWorkout | null } = { raw: null, value: null };

  const notify = () => listeners.forEach((listener) => listener());
  const key = () => storageKey("active");

  return {
    get() {
      if (!isBrowser()) return null;
      const raw = localStorage.getItem(key());
      if (raw !== cache.raw) cache = { raw, value: raw ? readJson<ActiveWorkout | null>(key(), null) : null };
      return cache.value;
    },
    save(workout) {
      writeJson(key(), workout);
      notify();
    },
    clear() {
      localStorage.removeItem(key());
      notify();
    },
    subscribe(onChange) {
      listeners.add(onChange);
      window.addEventListener("storage", onChange);
      return () => {
        listeners.delete(onChange);
        window.removeEventListener("storage", onChange);
      };
    },
  };
}

/**
 * History saved in this browser before workouts moved to the backend. Read only to
 * upload it once (see apiWorkoutHistory.ts); each workout is removed once uploaded.
 */
export function createLegacyLocalHistory() {
  const store = localList<CompletedWorkout>("history");
  return { list: store.list, remove: store.remove };
}

/**
 * Routines saved in this browser before they moved to the backend. Read only to
 * upload them once (see apiRoutines.ts); each is removed once uploaded.
 */
export function createLegacyLocalRoutines() {
  const store = localList<Routine>("routines");
  return { list: store.list, remove: store.remove };
}

function createCustomExerciseRepository(): CustomExerciseRepository {
  const store = localList<Exercise>("custom_exercises");
  return { list: store.list, add: store.upsert };
}

/** What stays on this device; history and routines live on the backend, shared with the apps. */
export const createLocalWorkoutsData = (): Omit<WorkoutsDataSources, "history" | "routines"> => ({
  activeWorkout: createActiveWorkoutStore(),
  customExercises: createCustomExerciseRepository(),
});
