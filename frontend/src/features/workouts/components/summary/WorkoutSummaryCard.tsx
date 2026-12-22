import type { ReactNode } from "react";
import { Watch } from "lucide-react";
import { Badge } from "@/components/atoms/Badge";
import { Card } from "@/components/atoms/Card";
import type { ExerciseCatalog } from "@/features/workouts/catalog/exerciseCatalog";
import { ExerciseThumb } from "@/features/workouts/components/shared/ExerciseThumb";
import { StatCell } from "@/features/workouts/components/shared/StatCell";
import { RecordsBox } from "@/features/workouts/components/summary/RecordsBox";
import { formatClock, formatNumber, formatSet, secondsBetween } from "@/features/workouts/domain/format";
import { workoutSetCount, workoutVolume } from "@/features/workouts/domain/metrics";
import type { CompletedWorkout } from "@/features/workouts/domain/types";

/** Shown if a logged exercise is no longer in the catalog. */
const UNKNOWN_EXERCISE = { name: "Unknown exercise", imageId: null, equipment: "" };

interface WorkoutSummaryCardProps {
  workout: CompletedWorkout;
  catalog: ExerciseCatalog;
  /** Mono kicker, e.g. "Workout complete". */
  eyebrow: string;
  /** Buttons under the card body. */
  actions: ReactNode;
}

/** A finished workout at a glance: stats, PRs and each exercise's sets. */
export function WorkoutSummaryCard({ workout, catalog, eyebrow, actions }: WorkoutSummaryCardProps) {
  return (
    <Card tone="raised" className="space-y-6">
      <header className="border-b border-ink pb-4">
        <p className="font-mono text-xs font-medium uppercase tracking-widest text-primary">{"// "}{eyebrow}</p>
        <h1 className="mt-2 font-display text-4xl font-bold uppercase leading-none tracking-tight text-ink sm:text-6xl">
          {workout.name}
        </h1>
        {workout.note && <p className="mt-3 text-sm text-ink-muted">{workout.note}</p>}
        {workout.source === "watch" && (
          <Badge tone="muted" className="mt-3">
            <Watch className="size-3" /> Logged on watch
          </Badge>
        )}
      </header>

      <WorkoutSummaryDetails workout={workout} catalog={catalog} />

      <footer className="flex flex-col gap-2 sm:flex-row">{actions}</footer>
    </Card>
  );
}

/** Stats, heart rate, PRs and the exercise log; shared by the summary page and the past-workout modal. */
export function WorkoutSummaryDetails({ workout, catalog }: { workout: CompletedWorkout; catalog: ExerciseCatalog }) {
  const prExerciseIds = new Set(workout.records.map((r) => r.exerciseId));

  return (
    <div className="space-y-6">
        <div className="grid grid-cols-3 divide-x divide-line border-b border-line pb-6">
          <StatCell size="md" label="Duration" value={formatClock(secondsBetween(workout.startedAt, workout.finishedAt))} />
          <StatCell size="md" label="Sets" value={String(workoutSetCount(workout))} className="pl-4" />
          <StatCell size="md" label="Volume" value={formatNumber(workoutVolume(workout))} unit="kg" className="pl-4" />
        </div>

        {(workout.caloriesKcal !== undefined || workout.heartRate) && (
          <div className="grid grid-cols-3 divide-x divide-line border-b border-line pb-6">
            <StatCell
              size="md"
              label="Calories"
              value={workout.caloriesKcal !== undefined ? formatNumber(Math.round(workout.caloriesKcal)) : "—"}
              unit="kcal"
            />
            <StatCell size="md" label="Avg HR" value={workout.heartRate ? String(workout.heartRate.avgBpm) : "—"} unit="bpm" className="pl-4" />
            <StatCell size="md" label="Max HR" value={workout.heartRate ? String(workout.heartRate.maxBpm) : "—"} unit="bpm" className="pl-4" />
          </div>
        )}

        <RecordsBox records={workout.records} catalog={catalog} />

        <section>
          <div className="mb-2 flex items-center justify-between font-mono text-xs uppercase tracking-widest text-ink-muted">
            <span>{"// "}Exercise log</span>
            <span>{String(workout.exercises.length).padStart(2, "0")} movements</span>
          </div>
          <ul className="divide-y divide-line border-t border-ink">
            {workout.exercises.map((entry, index) => {
              const exercise = catalog.get(entry.exerciseId) ?? UNKNOWN_EXERCISE;
              return (
                <li key={`${entry.exerciseId}-${index}`} className="flex items-center justify-between gap-4 py-2.5">
                  <div className="flex min-w-0 items-center gap-4">
                    <ExerciseThumb exercise={exercise} size="sm" />
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-ink">{exercise.name}</p>
                      <p className="truncate font-mono text-xs text-ink-muted">
                        {entry.sets.map((s) => formatSet(s.values, entry.logType, "compact")).join(" · ")}
                      </p>
                    </div>
                  </div>
                  {prExerciseIds.has(entry.exerciseId) ? (
                    <Badge tone="success">PR</Badge>
                  ) : (
                    <span className="font-mono text-xs text-ink-muted">{String(index + 1).padStart(2, "0")}</span>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
    </div>
  );
}
