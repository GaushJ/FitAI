import { Trophy } from "lucide-react";
import type { ExerciseCatalog } from "@/features/workouts/catalog/exerciseCatalog";
import { formatNumber } from "@/features/workouts/domain/format";
import type { PersonalRecord } from "@/features/workouts/domain/types";

/** "Machine Chest Press: 70 kg × 6 (new best weight, est. 1RM 84 kg)" — one line per exercise. */
function recordLines(records: PersonalRecord[], catalog: ExerciseCatalog): string[] {
  const exerciseIds = [...new Set(records.map((r) => r.exerciseId))];
  return exerciseIds.map((exerciseId) => {
    const own = records.filter((r) => r.exerciseId === exerciseId);
    const weight = own.find((r) => r.kind === "weight");
    const e1rm = own.find((r) => r.kind === "e1rm");
    const shown = weight ?? own[0];
    const notes = [weight && "new best weight", e1rm && `est. 1RM ${formatNumber(Math.round(e1rm.value))} kg`].filter(Boolean);
    const name = catalog.get(exerciseId)?.name ?? "Exercise";
    return `${name}: ${formatNumber(shown.weightKg)} kg × ${shown.reps} (${notes.join(", ")})`;
  });
}

/** Green box listing the workout's new personal records. Renders nothing without records. */
export function RecordsBox({ records, catalog }: { records: PersonalRecord[]; catalog: ExerciseCatalog }) {
  if (records.length === 0) return null;
  return (
    <section aria-label="New personal records" className="flex items-start gap-4 border border-success bg-success-soft p-4">
      <span className="flex size-8 shrink-0 items-center justify-center bg-success text-white">
        <Trophy className="size-4" />
      </span>
      <ul className="space-y-1 font-mono text-xs leading-relaxed text-success">
        {recordLines(records, catalog).map((line) => (
          <li key={line}>NEW PR · {line}</li>
        ))}
      </ul>
    </section>
  );
}
