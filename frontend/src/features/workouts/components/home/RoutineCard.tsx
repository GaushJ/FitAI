"use client";

import { Copy, Pencil, Play, Trash2 } from "lucide-react";
import { Button } from "@/components/atoms/Button";
import { Card } from "@/components/atoms/Card";
import { DropdownMenu } from "@/components/molecules/DropdownMenu";
import { pluralize } from "@/lib/nutrition";
import type { ExerciseCatalog } from "@/features/workouts/catalog/exerciseCatalog";
import { ExerciseThumb } from "@/features/workouts/components/shared/ExerciseThumb";
import { formatDaysAgo } from "@/features/workouts/domain/format";
import type { Exercise, Routine } from "@/features/workouts/domain/types";

const MAX_THUMBS = 3;

interface RoutineCardProps {
  routine: Routine;
  catalog: ExerciseCatalog;
  lastDoneAt: string | null;
  /** Starting is blocked while another workout is in progress. */
  startDisabled: boolean;
  onStart: () => void;
  onEdit: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
}

export function RoutineCard({ routine, catalog, lastDoneAt, startDisabled, onStart, onEdit, onDuplicate, onDelete }: RoutineCardProps) {
  const exercises = routine.exercises.map((e) => catalog.get(e.exerciseId)).filter((e): e is Exercise => e !== undefined);
  const totalSets = routine.exercises.reduce((sum, e) => sum + e.targetSets, 0);
  const hidden = exercises.length - MAX_THUMBS;

  return (
    <Card padding="md" className="flex flex-col justify-between gap-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="truncate font-display text-xl font-semibold uppercase tracking-wide text-ink">{routine.name}</h3>
          <p className="mt-1 font-mono text-xs uppercase tracking-widest text-ink-muted">
            {pluralize(routine.exercises.length, "exercise")} · {pluralize(totalSets, "set")}
          </p>
        </div>
        <DropdownMenu
          label={`${routine.name} options`}
          items={[
            { label: "Edit", icon: <Pencil />, onSelect: onEdit },
            { label: "Duplicate", icon: <Copy />, onSelect: onDuplicate },
            { label: "Delete", icon: <Trash2 />, tone: "danger", onSelect: onDelete },
          ]}
        />
      </div>

      <div className="flex items-center gap-2">
        {exercises.slice(0, MAX_THUMBS).map((exercise) => (
          <ExerciseThumb key={exercise.id} exercise={exercise} size="routine" />
        ))}
        {hidden > 0 && (
          <span className="flex size-12 items-center justify-center border border-line bg-surface-container font-mono text-xs text-ink-muted">
            +{hidden}
          </span>
        )}
      </div>

      <div className="flex items-center justify-between border-t border-line pt-3">
        <span className="text-sm text-ink-muted">{lastDoneAt ? `Last done ${formatDaysAgo(lastDoneAt, new Date())}` : "Not done yet"}</span>
        <Button
          variant="outline"
          size="sm"
          icon={<Play />}
          disabled={startDisabled}
          title={startDisabled ? "Finish or discard the workout in progress first" : undefined}
          onClick={onStart}
        >
          Start
        </Button>
      </div>
    </Card>
  );
}
