import { Trophy } from "lucide-react";
import { Badge } from "@/components/atoms/Badge";
import { Card } from "@/components/atoms/Card";
import { formatNumber, formatShortDay, minutesBetween } from "@/features/workouts/domain/format";
import { workoutSetCount, workoutVolume } from "@/features/workouts/domain/metrics";
import { recordExerciseCount } from "@/features/workouts/domain/records";
import type { CompletedWorkout } from "@/features/workouts/domain/types";

/** The latest workouts as compact rows: date, name, PRs, duration, sets, volume. */
export function RecentWorkoutsList({ workouts }: { workouts: CompletedWorkout[] }) {
  return (
    <Card padding="none">
      <ul className="divide-y divide-line">
        {workouts.map((workout) => {
          const prCount = recordExerciseCount(workout.records);
          return (
            <li key={workout.id} className="flex flex-col justify-between gap-3 px-5 py-4 sm:flex-row sm:items-center">
              <div className="flex min-w-0 items-center gap-6">
                <span className="w-16 shrink-0 font-mono text-xs text-ink-muted">{formatShortDay(workout.finishedAt)}</span>
                <span className="truncate font-display text-lg font-semibold uppercase tracking-wide text-ink">{workout.name}</span>
                {prCount > 0 && (
                  <Badge tone="success">
                    <Trophy className="size-3" /> {prCount} PR
                  </Badge>
                )}
              </div>
              <div className="flex shrink-0 items-center gap-6 font-mono text-xs uppercase text-ink-muted">
                <span>{minutesBetween(workout.startedAt, workout.finishedAt)} min</span>
                <span>{workoutSetCount(workout)} sets</span>
                {workout.caloriesKcal !== undefined && <span>{formatNumber(Math.round(workout.caloriesKcal))} kcal</span>}
                <span className="font-bold text-ink">{formatNumber(workoutVolume(workout))} kg</span>
              </div>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
