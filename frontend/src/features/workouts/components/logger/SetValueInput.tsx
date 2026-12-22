"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import type { FieldFormat } from "@/features/workouts/domain/logTypes";
import { formatFieldValue, parseFieldValue } from "@/features/workouts/domain/format";

const INPUT_MODES: Record<FieldFormat, "decimal" | "numeric" | "text"> = {
  decimal: "decimal",
  integer: "numeric",
  duration: "text",
};

interface SetValueInputProps {
  label: string;
  value: number | undefined;
  /** Suggested value, shown greyed out until the user types or ticks the set. */
  prefill: number | undefined;
  format: FieldFormat;
  onChange: (value: number | undefined) => void;
}

/**
 * One set-table cell. Keeps the raw text while focused so partial input such as
 * "62." or "1:" isn't reformatted mid-typing; the parsed number is saved on every change.
 */
export function SetValueInput({ label, value, prefill, format, onChange }: SetValueInputProps) {
  const [draft, setDraft] = useState<string | null>(null);

  return (
    <input
      type="text"
      inputMode={INPUT_MODES[format]}
      aria-label={label}
      value={draft ?? formatFieldValue(value, format)}
      placeholder={formatFieldValue(prefill, format) || (format === "duration" ? "0:00" : "—")}
      onChange={(e) => {
        setDraft(e.target.value);
        onChange(parseFieldValue(e.target.value, format));
      }}
      onFocus={(e) => e.target.select()}
      onBlur={() => setDraft(null)}
      className={cn(
        "w-20 border border-line bg-card px-2 py-1 font-mono text-sm text-ink tabular-nums",
        "placeholder:text-ink-subtle focus:border-ink focus:outline-none",
      )}
    />
  );
}
