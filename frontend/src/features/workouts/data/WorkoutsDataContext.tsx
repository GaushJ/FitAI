"use client";

import { createContext, useContext, type ReactNode } from "react";
import { createApiRoutineRepository } from "@/features/workouts/data/apiRoutines";
import { createApiHistoryRepository } from "@/features/workouts/data/apiWorkoutHistory";
import { createLocalWorkoutsData } from "@/features/workouts/data/localWorkoutsData";
import type { WorkoutsDataSources } from "@/features/workouts/data/ports";

// History and routines are on the backend (shared with the watch and mobile app); the rest stays on this device.
const WorkoutsDataContext = createContext<WorkoutsDataSources>({
  ...createLocalWorkoutsData(),
  history: createApiHistoryRepository(),
  routines: createApiRoutineRepository(),
});

/** Swap the storage behind every workouts hook, e.g. for an API-backed implementation or tests. */
export function WorkoutsDataProvider({ sources, children }: { sources: WorkoutsDataSources; children: ReactNode }) {
  return <WorkoutsDataContext.Provider value={sources}>{children}</WorkoutsDataContext.Provider>;
}

export const useWorkoutsData = () => useContext(WorkoutsDataContext);
