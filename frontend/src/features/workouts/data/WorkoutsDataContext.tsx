"use client";

import { createContext, useContext, type ReactNode } from "react";
import { createApiHistoryRepository } from "@/features/workouts/data/apiWorkoutHistory";
import { createLocalWorkoutsData } from "@/features/workouts/data/localWorkoutsData";
import type { WorkoutsDataSources } from "@/features/workouts/data/ports";

// History is on the backend (shared with the watch); the rest stays on this device.
const WorkoutsDataContext = createContext<WorkoutsDataSources>({
  ...createLocalWorkoutsData(),
  history: createApiHistoryRepository(),
});

/** Swap the storage behind every workouts hook, e.g. for an API-backed implementation or tests. */
export function WorkoutsDataProvider({ sources, children }: { sources: WorkoutsDataSources; children: ReactNode }) {
  return <WorkoutsDataContext.Provider value={sources}>{children}</WorkoutsDataContext.Provider>;
}

export const useWorkoutsData = () => useContext(WorkoutsDataContext);
