import { deleteRoutine, fetchRoutines, saveRoutine } from "@/features/workouts/api";
import { createLegacyLocalRoutines } from "@/features/workouts/data/localWorkoutsData";
import type { RoutineRepository } from "@/features/workouts/data/ports";

/**
 * Routines on the backend, shared with the mobile app. Before the first read it
 * uploads any routines this browser still holds from the localStorage era, removing
 * each locally once the server has it, so nothing is lost or doubled.
 */
export function createApiRoutineRepository(): RoutineRepository {
  const legacy = createLegacyLocalRoutines();

  async function uploadLegacyRoutines() {
    for (const routine of await legacy.list()) {
      await saveRoutine(routine);
      await legacy.remove(routine.id);
    }
  }

  return {
    async list() {
      await uploadLegacyRoutines();
      return fetchRoutines();
    },
    save: async (routine) => {
      await saveRoutine(routine);
    },
    remove: async (id) => {
      await deleteRoutine(id);
    },
  };
}
