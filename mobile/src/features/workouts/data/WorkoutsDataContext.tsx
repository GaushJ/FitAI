import { createContext, useContext, useMemo, type ReactNode } from "react";
import { useAuth } from "@/features/auth/AuthContext";
import { deviceStorage } from "@/features/workouts/data/deviceStorage";
import type { WorkoutsDataSources } from "@/features/workouts/data/ports";
import { createWorkoutsData } from "@/features/workouts/data/workoutsData";

const WorkoutsDataContext = createContext<WorkoutsDataSources | null>(null);

/**
 * Storage behind every workouts hook, scoped to the signed-in user. Mounted once
 * above the tabs and the logger, so the workout in progress is shared by all of them.
 * Tests pass their own `sources`.
 */
export function WorkoutsDataProvider({ sources, children }: { sources?: WorkoutsDataSources; children: ReactNode }) {
  const { user } = useAuth();
  const userId = user?.id ?? 0;
  const value = useMemo(() => sources ?? createWorkoutsData(deviceStorage, userId), [sources, userId]);
  return <WorkoutsDataContext.Provider value={value}>{children}</WorkoutsDataContext.Provider>;
}

export function useWorkoutsData(): WorkoutsDataSources {
  const sources = useContext(WorkoutsDataContext);
  if (!sources) throw new Error("useWorkoutsData must be used within a WorkoutsDataProvider");
  return sources;
}
