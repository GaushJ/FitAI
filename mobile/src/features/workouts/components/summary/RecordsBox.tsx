import { Text, View } from "react-native";
import { Trophy } from "lucide-react-native";
import type { ExerciseCatalog } from "@/features/workouts/catalog/exerciseCatalog";
import { formatNumber } from "@/features/workouts/domain/format";
import type { PersonalRecord } from "@/features/workouts/domain/types";
import { colors } from "@/theme/colors";

/** "Machine Chest Press: 70 kg × 6 (new best weight, est. 1RM 84 kg)" — one line per exercise (same text as web). */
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
    <View accessibilityLabel="New personal records" className="flex-row items-start gap-3 border border-success bg-success-soft p-4">
      <View className="h-8 w-8 items-center justify-center bg-success">
        <Trophy size={16} color={colors.white} />
      </View>
      <View className="flex-1 gap-1">
        {recordLines(records, catalog).map((line) => (
          <Text key={line} className="font-mono text-xs leading-relaxed text-success">
            NEW PR · {line}
          </Text>
        ))}
      </View>
    </View>
  );
}
