import { Pressable, Text, View } from "react-native";
import { Check } from "lucide-react-native";
import { Badge } from "@/components/ui";
import { ExerciseThumb } from "@/features/workouts/components/shared/ExerciseThumb";
import { formatSet } from "@/features/workouts/domain/format";
import type { Exercise, LoggedSet } from "@/features/workouts/domain/types";
import { colors } from "@/theme/colors";

interface ExerciseResultRowProps {
  exercise: Exercise;
  /** Sets from the last session, if the exercise was ever done. */
  lastSets: LoggedSet[] | undefined;
  selected: boolean;
  onToggle: () => void;
  onShowDetail: () => void;
}

/** First working set of the last session, the number users remember. */
const headlineSet = (sets: LoggedSet[]) => sets.find((s) => s.tag !== "warmup") ?? sets[0];

/** One pickable exercise: photo (opens the detail), name, equipment and last performance, plus a checkbox. */
export function ExerciseResultRow({ exercise, lastSets, selected, onToggle, onShowDetail }: ExerciseResultRowProps) {
  const last = lastSets?.length ? headlineSet(lastSets) : undefined;

  return (
    <View className={`flex-row items-center gap-3 border-b border-line px-5 py-2.5 ${selected ? "bg-surface-low" : "bg-card"}`}>
      <Pressable accessibilityRole="button" accessibilityLabel={`About ${exercise.name}`} onPress={onShowDetail}>
        <ExerciseThumb exercise={exercise} size="md" />
      </Pressable>

      <Pressable
        accessibilityRole="checkbox"
        accessibilityState={{ checked: selected }}
        accessibilityLabel={exercise.name}
        onPress={onToggle}
        className="min-w-0 flex-1 flex-row items-center gap-3"
      >
        <View className="min-w-0 flex-1">
          <Text numberOfLines={1} className="font-sans-semibold text-ink">
            {exercise.name}
          </Text>
          <View className="mt-0.5 flex-row items-center gap-2">
            <Text numberOfLines={1} className="flex-shrink font-mono text-[11px] uppercase tracking-wider text-ink-muted">
              {exercise.equipment} · {last ? `Last ${formatSet(last.values, exercise.logType)}` : ""}
            </Text>
            {last ? null : <Badge tone="dark">New</Badge>}
          </View>
        </View>
        <View className={`h-6 w-6 items-center justify-center border ${selected ? "border-ink bg-ink" : "border-line-strong bg-card"}`}>
          {selected ? <Check size={14} color={colors.white} /> : null}
        </View>
      </Pressable>
    </View>
  );
}
