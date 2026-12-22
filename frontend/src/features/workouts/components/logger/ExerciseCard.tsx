"use client";

import { useMemo, useState } from "react";
import { ArrowDown, ArrowUp, Plus, Repeat, StickyNote, Timer, Trash2 } from "lucide-react";
import { Badge } from "@/components/atoms/Badge";
import { Card } from "@/components/atoms/Card";
import { DropdownMenu } from "@/components/molecules/DropdownMenu";
import { RestSetting } from "@/features/workouts/components/logger/RestSetting";
import { SetTable } from "@/features/workouts/components/logger/SetTable";
import { ExerciseThumb } from "@/features/workouts/components/shared/ExerciseThumb";
import { formatClock, formatSetList } from "@/features/workouts/domain/format";
import { liveRecordSetIds, type ExerciseBests } from "@/features/workouts/domain/records";
import type { Exercise, LoggedSet, WorkoutExercise } from "@/features/workouts/domain/types";
import type { WorkoutLogger } from "@/features/workouts/hooks/useWorkoutLogger";

interface ExerciseCardProps {
  entry: WorkoutExercise;
  exercise: Exercise;
  previousSets: LoggedSet[];
  bests: ExerciseBests | null;
  isFirst: boolean;
  isLast: boolean;
  logger: WorkoutLogger;
  onShowDetail: () => void;
  onReplace: () => void;
}

/** One exercise in the logger: header, set table and "+ Add set". */
export function ExerciseCard({
  entry,
  exercise,
  previousSets,
  bests,
  isFirst,
  isLast,
  logger,
  onShowDetail,
  onReplace,
}: ExerciseCardProps) {
  const [noteOpen, setNoteOpen] = useState(entry.note !== "");
  const [restOpen, setRestOpen] = useState(false);
  const recordSetIds = useMemo(
    () => liveRecordSetIds(entry.sets, entry.logType, bests),
    [entry.sets, entry.logType, bests],
  );
  const lastText = previousSets.length ? `Last: ${formatSetList(previousSets.map((s) => s.values), entry.logType)}` : "New exercise";

  return (
    <Card padding="md" className="space-y-4">
      <div className="flex items-start justify-between gap-4 border-b border-line pb-4">
        <div className="flex min-w-0 items-start gap-4">
          <button type="button" onClick={onShowDetail} aria-label={`About ${exercise.name}`} className="cursor-pointer">
            <ExerciseThumb exercise={exercise} size="lg" />
          </button>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-display text-xl font-semibold uppercase leading-tight tracking-wide text-ink">
                {exercise.name}
              </h2>
              <Badge tone="muted">{exercise.primaryMuscle}</Badge>
            </div>
            <p className="mt-1 text-sm text-ink-muted">
              {exercise.equipment} · {lastText}
            </p>
          </div>
        </div>
        <DropdownMenu
          label="Exercise options"
          items={[
            { label: "Replace exercise", icon: <Repeat />, onSelect: onReplace },
            { label: "Move up", icon: <ArrowUp />, onSelect: () => logger.moveExercise(entry.id, -1), disabled: isFirst },
            { label: "Move down", icon: <ArrowDown />, onSelect: () => logger.moveExercise(entry.id, 1), disabled: isLast },
            { label: noteOpen ? "Hide note" : "Add note", icon: <StickyNote />, onSelect: () => setNoteOpen((o) => !o) },
            { label: `Rest timer (${formatClock(entry.restSeconds)})`, icon: <Timer />, onSelect: () => setRestOpen((o) => !o) },
            { label: "Remove exercise", icon: <Trash2 />, tone: "danger", onSelect: () => logger.removeExercise(entry.id) },
          ]}
        />
      </div>

      {noteOpen && (
        <textarea
          aria-label={`Note for ${exercise.name}`}
          value={entry.note}
          rows={2}
          placeholder="Seat height 4, slow negatives…"
          onChange={(e) => logger.setExerciseNote(entry.id, e.target.value)}
          className="w-full resize-y border border-line-strong bg-surface-low px-3 py-2 text-sm text-ink placeholder:text-ink-subtle focus:border-ink focus:bg-card focus:outline-none"
        />
      )}

      {restOpen && (
        <RestSetting seconds={entry.restSeconds} onChange={(seconds) => logger.setRestSeconds(entry.id, seconds)} />
      )}

      <SetTable
        entry={entry}
        previousSets={previousSets}
        recordSetIds={recordSetIds}
        onCycleTag={(set) => logger.cycleSetTag(entry.id, set.id)}
        onCopyPrevious={(set) => logger.copyPrefill(entry.id, set.id)}
        onChange={(set, field, value) => logger.updateSetValue(entry.id, set.id, field, value)}
        onToggle={(set) => logger.toggleSet(entry, set)}
        onRemove={(set) => logger.removeSet(entry.id, set.id)}
      />

      <div className="border-t border-line pt-3">
        <button
          type="button"
          onClick={() => logger.addSet(entry)}
          className="inline-flex cursor-pointer items-center gap-1.5 font-mono text-xs uppercase tracking-widest text-ink-muted transition hover:text-ink"
        >
          <Plus className="size-3.5" /> Add set
        </button>
      </div>
    </Card>
  );
}
