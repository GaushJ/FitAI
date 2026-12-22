"use client";

import { ElapsedClock } from "@/features/workouts/components/shared/ElapsedClock";
import { useActiveWorkout } from "@/features/workouts/hooks/useActiveWorkout";

/** Red "LIVE 32:14" tag on the Workouts nav item while a workout is in progress. */
export function ActiveWorkoutNavBadge() {
  const { workout } = useActiveWorkout();
  if (!workout) return null;
  return (
    <span className="ml-auto bg-primary px-1.5 py-0.5 font-mono text-[10px] tracking-wider text-white">
      LIVE <ElapsedClock startedAt={workout.startedAt} className="tabular-nums" />
    </span>
  );
}
