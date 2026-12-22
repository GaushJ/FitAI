"use client";

import { useId } from "react";
import { Info } from "lucide-react";
import { Badge } from "@/components/atoms/Badge";
import { IconButton } from "@/components/atoms/IconButton";
import { cn } from "@/lib/cn";
import { ExerciseThumb } from "@/features/workouts/components/shared/ExerciseThumb";
import { formatSet } from "@/features/workouts/domain/format";
import type { Exercise, LoggedSet } from "@/features/workouts/domain/types";

interface ExerciseResultRowProps {
  exercise: Exercise;
  /** Sets from the last session, if the exercise was ever done. */
  lastSets: LoggedSet[] | undefined;
  selected: boolean;
  onToggle: () => void;
  onShowDetail: () => void;
}

/** First working set of the last session, the number users remember. */
const headlineSet = (sets: LoggedSet[]) => sets.find((s) => s.tag !== "warmup") ?? sets[0];

/** One pickable exercise: photo, name, equipment and last performance, plus a checkbox. */
export function ExerciseResultRow({ exercise, lastSets, selected, onToggle, onShowDetail }: ExerciseResultRowProps) {
  const checkboxId = useId();
  const last = lastSets?.length ? headlineSet(lastSets) : undefined;

  return (
    <li className={cn("flex items-center gap-4 px-5 py-3 transition", selected ? "bg-surface-low" : "hover:bg-surface-low")}>
      <button type="button" onClick={onShowDetail} aria-label={`About ${exercise.name}`} className="cursor-pointer">
        <ExerciseThumb exercise={exercise} size="md" />
      </button>

      <label htmlFor={checkboxId} className="min-w-0 flex-1 cursor-pointer">
        <span className="block truncate font-semibold text-ink">{exercise.name}</span>
        <span className="mt-0.5 flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-ink-muted">
          {exercise.equipment} ·{" "}
          {last ? `Last ${formatSet(last.values, exercise.logType)}` : <Badge tone="dark">New</Badge>}
        </span>
      </label>

      <IconButton label={`About ${exercise.name}`} onClick={onShowDetail}>
        <Info />
      </IconButton>
      <input
        id={checkboxId}
        type="checkbox"
        checked={selected}
        onChange={onToggle}
        className="size-5 shrink-0 cursor-pointer accent-ink"
      />
    </li>
  );
}
