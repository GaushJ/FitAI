import type { FieldFormat } from "@/features/workouts/domain/logTypes";
import type { LogType, SetValues } from "@/features/workouts/domain/types";

const NUMBER_FORMAT = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 1 });

/** 14820 → "14,820"; 17.5 → "17.5". */
export const formatNumber = (value: number) => NUMBER_FORMAT.format(value);

/** 1934 → "32:14"; 3723 → "1:02:03". */
export function formatClock(totalSeconds: number): string {
  const seconds = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = (seconds % 60).toString().padStart(2, "0");
  return h > 0 ? `${h}:${m.toString().padStart(2, "0")}:${s}` : `${m}:${s}`;
}

/** "1:30" → 90, "45" → 45 (seconds), "" or junk → undefined. */
export function parseClock(text: string): number | undefined {
  const parts = text.trim().split(":");
  if (parts.length > 3 || parts.some((p) => !/^\d+$/.test(p))) return undefined;
  return parts.reduce((total, part) => total * 60 + Number(part), 0);
}

/** Text shown inside a set-table input for a stored value. */
export const formatFieldValue = (value: number | undefined, format: FieldFormat) =>
  value === undefined ? "" : format === "duration" ? formatClock(value) : String(value);

/** Parses set-table input; returns undefined for an empty or invalid entry. */
export function parseFieldValue(text: string, format: FieldFormat): number | undefined {
  if (format === "duration") return parseClock(text);
  const value = Number(text.trim().replace(",", "."));
  if (!text.trim() || !Number.isFinite(value) || value < 0) return undefined;
  return format === "integer" ? Math.round(value) : Math.round(value * 100) / 100;
}

type SetStyle = "compact" | "full";

/**
 * One set as text, by log type.
 * compact (summaries): "60×10", "BW×12", "1:30"; full (previous column): "60 kg × 10".
 */
export function formatSet(values: SetValues, logType: LogType, style: SetStyle = "full"): string {
  const times = style === "compact" ? "×" : " × ";
  const kg = (w: number) => (style === "compact" ? formatNumber(w) : `${formatNumber(w)} kg`);
  const { weightKg, reps, durationS, distanceKm, level } = values;

  switch (logType) {
    case "weight_reps":
      return `${kg(weightKg ?? 0)}${times}${reps ?? 0}`;
    case "assisted":
      return `−${kg(weightKg ?? 0)}${times}${reps ?? 0}`;
    case "reps":
      return weightKg ? `+${kg(weightKg)}${times}${reps ?? 0}` : `${reps ?? 0} reps`;
    case "time":
      return [formatClock(durationS ?? 0), weightKg ? `+${kg(weightKg)}` : null].filter(Boolean).join(" · ");
    case "cardio":
      return [
        formatClock(durationS ?? 0),
        distanceKm ? `${formatNumber(distanceKm)} km` : null,
        level ? `L${level}` : null,
      ]
        .filter(Boolean)
        .join(" · ");
  }
}

/** "60 kg × 10, 10, 8" for weight×reps when the weight is constant; otherwise each set in full. */
export function formatSetList(sets: SetValues[], logType: LogType): string {
  if (sets.length === 0) return "";
  const weighted = logType === "weight_reps" || logType === "assisted";
  const constantWeight = new Set(sets.map((s) => s.weightKg)).size === 1;
  if (!weighted || !constantWeight) return sets.map((s) => formatSet(s, logType)).join(", ");
  const [first, ...rest] = sets;
  return [formatSet(first, logType), ...rest.map((s) => String(s.reps ?? 0))].join(", ");
}

const DAY_MS = 86_400_000;

/** "today", "yesterday", "3 days ago", "2 weeks ago" — by calendar day. */
export function formatDaysAgo(iso: string, now: Date): string {
  const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const days = Math.round((startOfDay(now) - startOfDay(new Date(iso))) / DAY_MS);
  if (days <= 0) return "today";
  if (days === 1) return "yesterday";
  if (days < 7) return `${days} days ago`;
  const weeks = Math.floor(days / 7);
  if (weeks < 5) return weeks === 1 ? "1 week ago" : `${weeks} weeks ago`;
  return new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}

/** "MAY 14" style date for history rows. */
export const formatShortDay = (iso: string) =>
  new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short" }).toUpperCase();

/** Whole minutes between two ISO timestamps. */
export const minutesBetween = (fromIso: string, toIso: string) =>
  Math.max(0, Math.round((Date.parse(toIso) - Date.parse(fromIso)) / 60_000));

/** Seconds between two ISO timestamps. */
export const secondsBetween = (fromIso: string, toIso: string) =>
  Math.max(0, Math.floor((Date.parse(toIso) - Date.parse(fromIso)) / 1000));
