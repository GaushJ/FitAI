import { Badge } from "@/components/atoms/Badge";
import { cn } from "@/lib/cn";
import { ExerciseThumb } from "@/features/workouts/components/shared/ExerciseThumb";
import { formatNumber, formatSet } from "@/features/workouts/domain/format";
import { LOADED_LOG_TYPES } from "@/features/workouts/domain/logTypes";
import { exerciseVolume } from "@/features/workouts/domain/metrics";
import { SET_TAG_NAMES } from "@/features/workouts/domain/setTags";
import type { Exercise, LoggedExercise, LoggedSet, LogType } from "@/features/workouts/domain/types";

interface ExerciseLogRowProps {
  entry: LoggedExercise;
  exercise: Pick<Exercise, "name" | "imageId" | "equipment">;
  /** 1-based position in the workout. */
  position: number;
  isRecord: boolean;
}

/** Weight and reps spelled out, e.g. "20 kg × 10 reps"; other log types as the logger shows them. */
function setValueLabel({ values }: LoggedSet, logType: LogType): string {
  const reps = `${values.reps ?? 0} reps`;
  if (logType === "weight_reps") return `${formatNumber(values.weightKg ?? 0)} kg × ${reps}`;
  if (logType === "assisted") return `−${formatNumber(values.weightKg ?? 0)} kg × ${reps}`;
  if (logType === "reps") return values.weightKg ? `+${formatNumber(values.weightKg)} kg × ${reps}` : reps;
  return formatSet(values, logType);
}

/** Label over value, like the stat strip above it. */
function LogCell({ label, value, className }: { label: string; value: string; className?: string }) {
  return (
    <div className={cn("min-w-0 px-3 py-2", className)}>
      <p className="font-mono text-[11px] uppercase tracking-widest text-ink-muted">{label}</p>
      <p className="mt-1 whitespace-nowrap font-mono text-sm font-bold tabular-nums text-ink">{value}</p>
    </div>
  );
}

/** One exercise of a finished workout: each set (SET 1, SET 2 …) and the exercise's volume. */
export function ExerciseLogRow({ entry, exercise, position, isRecord }: ExerciseLogRowProps) {
  const showVolume = LOADED_LOG_TYPES.has(entry.logType);

  return (
    <li className="space-y-3 py-4">
      <div className="flex items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-4">
          <ExerciseThumb exercise={exercise} size="sm" />
          <p className="truncate font-semibold text-ink">{exercise.name}</p>
        </div>
        {isRecord ? (
          <Badge tone="success">PR</Badge>
        ) : (
          <span className="font-mono text-xs text-ink-muted">{String(position).padStart(2, "0")}</span>
        )}
      </div>

      <div className="flex flex-col border border-line bg-surface-low sm:flex-row">
        {/* Grid lines come from each cell's right/bottom border; the outer edge's hidden by overflow. */}
        <div className="min-w-0 flex-1 overflow-hidden">
          <div className="-mb-px -mr-px grid grid-cols-[repeat(auto-fill,minmax(9.5rem,1fr))]">
            {entry.sets.map((set, index) => (
              <LogCell
                key={index}
                label={set.tag === "normal" ? `Set ${index + 1}` : `Set ${index + 1} · ${SET_TAG_NAMES[set.tag]}`}
                value={setValueLabel(set, entry.logType)}
                className="border-b border-r border-line"
              />
            ))}
          </div>
        </div>
        {showVolume && (
          <LogCell
            label="Volume"
            value={`${formatNumber(Math.round(exerciseVolume(entry)))} kg`}
            className="flex shrink-0 flex-col justify-center border-t border-line bg-card sm:w-28 sm:border-l sm:border-t-0"
          />
        )}
      </div>
    </li>
  );
}
