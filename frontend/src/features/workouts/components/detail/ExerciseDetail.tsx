"use client";

import type { ReactNode } from "react";
import { Badge } from "@/components/atoms/Badge";
import { ExercisePhotoViewer } from "@/features/workouts/components/detail/ExercisePhotoViewer";
import { exerciseStats, type ExerciseStats } from "@/features/workouts/domain/exerciseStats";
import { formatDaysAgo, formatNumber, formatSetList } from "@/features/workouts/domain/format";
import type { CompletedWorkout, Exercise } from "@/features/workouts/domain/types";

interface ExerciseDetailProps {
  exercise: Exercise;
  history: CompletedWorkout[];
}

/** W4 body: photo, muscles, how-to steps and the user's numbers. Hosts add their own footer. */
export function ExerciseDetail({ exercise, history }: ExerciseDetailProps) {
  const stats = exerciseStats(history, exercise.id);

  return (
    <div className="space-y-5">
      <ExercisePhotoViewer exercise={exercise} />

      <div className="border-b border-line pb-4">
        <h3 className="font-display text-3xl font-bold uppercase leading-tight tracking-tight text-ink">{exercise.name}</h3>
        <div className="mt-3 flex flex-wrap gap-1.5">
          <Badge tone="dark">{exercise.primaryMuscle}</Badge>
          {exercise.secondaryMuscles.map((muscle) => (
            <Badge key={muscle} tone="muted">
              {muscle}
            </Badge>
          ))}
          <Badge tone="muted">{exercise.equipment}</Badge>
        </div>
      </div>

      {exercise.instructions.length > 0 && (
        <DetailSection title="How to do it">
          <ol className="space-y-2.5">
            {exercise.instructions.map((step, index) => (
              <li key={step} className="flex items-start gap-3 text-sm text-ink">
                <span className="pt-0.5 font-mono text-xs text-ink-muted">{String(index + 1).padStart(2, "0")}</span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </DetailSection>
      )}

      {stats && (
        <DetailSection title="Your stats">
          <StatsList stats={stats} logType={exercise.logType} />
        </DetailSection>
      )}
    </div>
  );
}

function DetailSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h4 className="mb-3 font-mono text-xs uppercase tracking-widest text-ink-muted">{title}</h4>
      {children}
    </section>
  );
}

function StatsList({ stats, logType }: { stats: ExerciseStats; logType: Exercise["logType"] }) {
  const lastSets = stats.last.sets.map((s) => s.values);
  const rows = [
    stats.bests && { label: "Best", value: `${formatNumber(stats.bests.topSet.weightKg)} kg × ${stats.bests.topSet.reps}` },
    stats.bests && { label: "Est. 1RM", value: `${formatNumber(Math.round(stats.bests.e1rmKg))} kg` },
    {
      label: "Last",
      value: `${formatSetList(lastSets, logType)} · ${formatDaysAgo(stats.last.finishedAt, new Date())}`,
    },
  ].filter((row): row is { label: string; value: string } => Boolean(row));

  return (
    <dl className="divide-y divide-line font-mono text-xs uppercase">
      {rows.map(({ label, value }) => (
        <div key={label} className="flex items-center justify-between gap-4 py-2">
          <dt className="text-ink-muted">{label}</dt>
          <dd className="text-right font-bold text-ink">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
