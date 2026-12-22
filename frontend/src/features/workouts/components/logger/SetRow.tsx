"use client";

import { Check, X } from "lucide-react";
import { Badge } from "@/components/atoms/Badge";
import { IconButton } from "@/components/atoms/IconButton";
import { cn } from "@/lib/cn";
import { SetValueInput } from "@/features/workouts/components/logger/SetValueInput";
import { formatSet } from "@/features/workouts/domain/format";
import { LOG_TYPE_COLUMNS } from "@/features/workouts/domain/logTypes";
import { SET_TAG_LETTERS, SET_TAG_NAMES } from "@/features/workouts/domain/setTags";
import { canComplete } from "@/features/workouts/domain/sets";
import type { LogType, SetField, SetValues, WorkoutSet } from "@/features/workouts/domain/types";

interface SetRowProps {
  set: WorkoutSet;
  /** 1-based number among the normal (non-warm-up) sets. */
  number: number;
  logType: LogType;
  previous: SetValues | undefined;
  isRecord: boolean;
  onCycleTag: () => void;
  onCopyPrevious: () => void;
  onChange: (field: SetField, value: number | undefined) => void;
  onToggle: () => void;
  onRemove: () => void;
}

/** One row of the set table: tag · previous · value inputs · ✓. */
export function SetRow({
  set,
  number,
  logType,
  previous,
  isRecord,
  onCycleTag,
  onCopyPrevious,
  onChange,
  onToggle,
  onRemove,
}: SetRowProps) {
  const columns = LOG_TYPE_COLUMNS[logType];
  const tickable = set.completed || canComplete(set, logType);
  const tagLetter = set.tag === "normal" ? String(number) : SET_TAG_LETTERS[set.tag];

  return (
    <tr className={cn("group font-mono text-sm", set.completed ? "bg-success-soft" : "bg-card")}>
      <td className="py-2 pr-3">
        <button
          type="button"
          onClick={onCycleTag}
          title={`${SET_TAG_NAMES[set.tag]} — click to change`}
          aria-label={`Set ${tagLetter}: ${SET_TAG_NAMES[set.tag]}. Change type`}
          className={cn(
            "min-w-7 cursor-pointer px-1.5 py-0.5 font-bold transition hover:bg-surface-container",
            set.tag === "normal" ? "text-ink" : "bg-ink text-white hover:bg-ink/85",
          )}
        >
          {tagLetter}
        </button>
      </td>
      <td className="px-3 py-2">
        {previous ? (
          <button
            type="button"
            onClick={onCopyPrevious}
            title="Copy these numbers into this set"
            className="cursor-pointer text-ink-muted transition hover:text-ink"
          >
            {formatSet(previous, logType)}
          </button>
        ) : (
          <span className="text-ink-subtle">—</span>
        )}
      </td>
      {columns.map((column) => (
        <td key={column.field} className="px-3 py-2">
          <SetValueInput
            label={column.label}
            value={set.values[column.field]}
            prefill={set.prefill[column.field]}
            format={column.format}
            onChange={(value) => onChange(column.field, value)}
          />
        </td>
      ))}
      <td className="py-2 pl-3">
        <div className="flex items-center justify-end gap-1.5">
          {isRecord && (
            <Badge tone="success" className="mr-1">
              PR
            </Badge>
          )}
          <button
            type="button"
            onClick={onToggle}
            disabled={!tickable}
            aria-pressed={set.completed}
            aria-label={set.completed ? "Mark set not done" : "Mark set done"}
            title={tickable ? undefined : "Enter the numbers first"}
            className={cn(
              "flex size-8 cursor-pointer items-center justify-center border transition disabled:cursor-not-allowed disabled:opacity-40",
              set.completed
                ? "border-success bg-success text-white"
                : "border-line text-ink-muted hover:border-ink hover:text-ink",
            )}
          >
            <Check className="size-4" />
          </button>
          <IconButton
            label="Delete set"
            variant="danger"
            size="sm"
            onClick={onRemove}
            className="opacity-0 group-hover:opacity-100 focus-visible:opacity-100"
          >
            <X />
          </IconButton>
        </div>
      </td>
    </tr>
  );
}
