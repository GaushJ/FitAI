import type { LogType, SetField } from "@/features/workouts/domain/types";

/** How a field is typed in and printed. */
export type FieldFormat = "decimal" | "integer" | "duration";

export interface SetColumn {
  field: SetField;
  /** Set-table header, e.g. "KG". */
  label: string;
  format: FieldFormat;
  /** Optional fields don't block ticking a set when empty. */
  optional: boolean;
}

const weight = (label: string, optional = false): SetColumn => ({ field: "weightKg", label, format: "decimal", optional });
const REPS: SetColumn = { field: "reps", label: "Reps", format: "integer", optional: false };
const TIME: SetColumn = { field: "durationS", label: "Time", format: "duration", optional: false };

/**
 * Set-table columns per log type. Adding a log type means adding one entry here;
 * the logger, summaries and previous-set text all read from this table.
 */
export const LOG_TYPE_COLUMNS: Record<LogType, readonly SetColumn[]> = {
  weight_reps: [weight("Kg"), REPS],
  reps: [weight("+Kg", true), REPS],
  assisted: [weight("Assist kg"), REPS],
  time: [TIME, weight("+Kg", true)],
  cardio: [
    TIME,
    { field: "distanceKm", label: "Km", format: "decimal", optional: true },
    { field: "level", label: "Level", format: "integer", optional: true },
  ],
};

/** Log types whose sets add load to volume and records. */
export const LOADED_LOG_TYPES: ReadonlySet<LogType> = new Set(["weight_reps", "reps"]);

export const LOG_TYPE_LABELS: Record<LogType, string> = {
  weight_reps: "Weight × reps",
  reps: "Reps (+ optional weight)",
  assisted: "Assist weight × reps",
  time: "Time (+ optional weight)",
  cardio: "Time + distance / level",
};
