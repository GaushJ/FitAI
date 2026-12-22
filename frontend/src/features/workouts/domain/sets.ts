import { LOG_TYPE_COLUMNS } from "@/features/workouts/domain/logTypes";
import type { LogType, SetValues, WorkoutSet } from "@/features/workouts/domain/types";

/** What a set would record if ticked now: typed values win, prefill fills the gaps. */
export const effectiveValues = (set: WorkoutSet): SetValues => ({ ...set.prefill, ...definedOnly(set.values) });

function definedOnly(values: SetValues): SetValues {
  return Object.fromEntries(Object.entries(values).filter(([, v]) => v !== undefined)) as SetValues;
}

/** A set can be ticked once every required column has a value (typed or prefilled). */
export const canComplete = (set: WorkoutSet, logType: LogType) =>
  LOG_TYPE_COLUMNS[logType].every((column) => column.optional || effectiveValues(set)[column.field] !== undefined);

/** The fields that matter for this log type, dropping anything else. */
export const pickLoggedValues = (values: SetValues, logType: LogType): SetValues =>
  Object.fromEntries(
    LOG_TYPE_COLUMNS[logType].map(({ field }) => [field, values[field]]).filter(([, v]) => v !== undefined),
  ) as SetValues;
