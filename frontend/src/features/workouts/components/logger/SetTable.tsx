"use client";

import { SetRow } from "@/features/workouts/components/logger/SetRow";
import { LOG_TYPE_COLUMNS } from "@/features/workouts/domain/logTypes";
import type { LoggedSet, SetField, WorkoutExercise, WorkoutSet } from "@/features/workouts/domain/types";

export interface SetTableHandlers {
  onCycleTag: (set: WorkoutSet) => void;
  onCopyPrevious: (set: WorkoutSet) => void;
  onChange: (set: WorkoutSet, field: SetField, value: number | undefined) => void;
  onToggle: (set: WorkoutSet) => void;
  onRemove: (set: WorkoutSet) => void;
}

interface SetTableProps extends SetTableHandlers {
  entry: WorkoutExercise;
  previousSets: LoggedSet[];
  recordSetIds: Set<string>;
}

/** Warm-ups show "W"; only normal and other tagged sets are counted 1, 2, 3… */
function setNumbers(sets: WorkoutSet[]): number[] {
  let count = 0;
  return sets.map((s) => (s.tag === "warmup" ? 0 : ++count));
}

/** The set table; its columns come from the exercise's log type. */
export function SetTable({ entry, previousSets, recordSetIds, ...handlers }: SetTableProps) {
  const numbers = setNumbers(entry.sets);

  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-left">
        <thead>
          <tr className="border-b border-line font-mono text-[11px] uppercase tracking-widest text-ink-muted">
            <th className="w-14 py-2 pr-3 font-medium">Set</th>
            <th className="px-3 py-2 font-medium">Previous</th>
            {LOG_TYPE_COLUMNS[entry.logType].map((column) => (
              <th key={column.field} className="w-24 px-3 py-2 font-medium">
                {column.label}
              </th>
            ))}
            <th className="py-2 pl-3 text-right font-medium">
              <span className="sr-only">Done</span>✓
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {entry.sets.map((set, index) => (
            <SetRow
              key={set.id}
              set={set}
              number={numbers[index]}
              logType={entry.logType}
              previous={previousSets[index]?.values}
              isRecord={recordSetIds.has(set.id)}
              onCycleTag={() => handlers.onCycleTag(set)}
              onCopyPrevious={() => handlers.onCopyPrevious(set)}
              onChange={(field, value) => handlers.onChange(set, field, value)}
              onToggle={() => handlers.onToggle(set)}
              onRemove={() => handlers.onRemove(set)}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
}
