import { useState } from "react";
import { Keyboard } from "react-native";
import { formatFieldValue, parseFieldValue } from "@/features/workouts/domain/format";
import { LOG_TYPE_COLUMNS, type SetColumn } from "@/features/workouts/domain/logTypes";
import { appendKey, STEP_BY_FORMAT, stepValue } from "@/features/workouts/domain/setEntry";
import type { ActiveWorkout, SetField, WorkoutExercise, WorkoutSet } from "@/features/workouts/domain/types";
import type { WorkoutLogger } from "@/features/workouts/hooks/useWorkoutLogger";

export interface CellRef {
  entryId: string;
  setId: string;
  field: SetField;
}

const sameCell = (a: CellRef | null, b: CellRef) =>
  a !== null && a.entryId === b.entryId && a.setId === b.setId && a.field === b.field;

/**
 * Which set-table cell the number pad is typing into, and what each key does.
 * Selecting a cell starts an empty draft, so the first key replaces the old number;
 * NEXT walks KG → REPS → ✓ and on to the next unticked set.
 */
export function useSetEntry(workout: ActiveWorkout | null, logger: WorkoutLogger) {
  const [active, setActive] = useState<CellRef | null>(null);
  const [draft, setDraft] = useState("");

  const located = locate(workout, active);

  const select = (cell: CellRef | null) => {
    setActive(cell);
    setDraft("");
  };

  const write = (value: number | undefined) => {
    if (active) logger.updateSetValue(active.entryId, active.setId, active.field, value);
  };

  const typeKey = (key: string) => {
    if (!located) return;
    const next = appendKey(draft, key, located.column.format);
    if (next === draft) return;
    setDraft(next);
    write(parseFieldValue(next, located.column.format));
  };

  const backspace = () => {
    if (!located) return;
    const next = draft.slice(0, -1);
    setDraft(next);
    write(next ? parseFieldValue(next, located.column.format) : undefined);
  };

  const step = (direction: -1 | 1) => {
    if (!located || !active) return;
    const { set, column } = located;
    const current = set.values[column.field] ?? set.prefill[column.field];
    write(stepValue(current, direction, STEP_BY_FORMAT[column.format]));
    setDraft("");
  };

  const next = () => {
    if (!located || !active) return;
    const { entry, set, columnIndex, columns } = located;
    if (columnIndex < columns.length - 1) return select({ ...active, field: columns[columnIndex + 1].field });
    if (!set.completed) logger.toggleSet(entry, set);
    const following = entry.sets.slice(entry.sets.indexOf(set) + 1).find((s) => !s.completed);
    select(following ? { entryId: entry.id, setId: following.id, field: columns[0].field } : null);
  };

  /** Text and style for a cell: the draft while typing, else the value, else the greyed prefill. */
  const display = (entry: WorkoutExercise, set: WorkoutSet, column: SetColumn) => {
    const cell = { entryId: entry.id, setId: set.id, field: column.field };
    const isActive = sameCell(active, cell);
    if (isActive && draft) return { text: draft, isActive, isPrefill: false };
    const value = set.values[column.field];
    if (value !== undefined) return { text: formatFieldValue(value, column.format), isActive, isPrefill: false };
    const prefill = formatFieldValue(set.prefill[column.field], column.format);
    return { text: prefill, isActive, isPrefill: true };
  };

  return {
    active: located ? active : null,
    format: located?.column.format ?? "decimal",
    select,
    /** Tapping a cell opens the pad on it (closing the system keyboard); tapping it again closes the pad. */
    toggle: (cell: CellRef) => {
      Keyboard.dismiss();
      select(sameCell(active, cell) ? null : cell);
    },
    close: () => select(null),
    typeKey,
    backspace,
    step,
    next,
    display,
  };
}

export type SetEntry = ReturnType<typeof useSetEntry>;

/** The entry, set and column behind a cell, or null once it no longer exists (set or exercise removed). */
function locate(workout: ActiveWorkout | null, cell: CellRef | null) {
  if (!workout || !cell) return null;
  const entry = workout.exercises.find((e) => e.id === cell.entryId);
  const set = entry?.sets.find((s) => s.id === cell.setId);
  if (!entry || !set) return null;
  const columns = LOG_TYPE_COLUMNS[entry.logType];
  const columnIndex = columns.findIndex((c) => c.field === cell.field);
  if (columnIndex === -1) return null;
  return { entry, set, columns, columnIndex, column: columns[columnIndex] };
}
