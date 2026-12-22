import { deleteWorkout, fetchWorkouts, saveWorkout } from "@/features/workouts/api";
import { createLegacyLocalHistory } from "@/features/workouts/data/localWorkoutsData";
import type { WorkoutHistoryRepository } from "@/features/workouts/data/ports";

/**
 * Workout history on the backend, shared with the watch app. Before the first
 * read it uploads any history this browser still holds from the localStorage era,
 * removing each workout locally once the server has it, so nothing is lost or doubled.
 */
export function createApiHistoryRepository(): WorkoutHistoryRepository {
  const legacy = createLegacyLocalHistory();

  async function uploadLegacyHistory() {
    for (const workout of await legacy.list()) {
      await saveWorkout({ ...workout, source: workout.source ?? "web" });
      await legacy.remove(workout.id);
    }
  }

  return {
    async list() {
      await uploadLegacyHistory();
      return fetchWorkouts();
    },
    async add(workout) {
      // An edited workout keeps its original source (e.g. "watch").
      await saveWorkout({ ...workout, source: workout.source ?? "web" });
    },
    remove: deleteWorkout,
  };
}
