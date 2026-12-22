"use client";

import { formatClock } from "@/features/workouts/domain/format";
import { useNow } from "@/features/workouts/hooks/useNow";

/** Live "32:14" since `startedAt`, ticking every second. */
export function ElapsedClock({ startedAt, className }: { startedAt: string; className?: string }) {
  const now = useNow();
  return (
    <span className={className} suppressHydrationWarning>
      {formatClock((now - Date.parse(startedAt)) / 1000)}
    </span>
  );
}
