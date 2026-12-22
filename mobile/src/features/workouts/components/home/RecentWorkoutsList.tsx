import { Pressable, Text, View } from "react-native";
import { Trophy, Watch } from "lucide-react-native";
import { Badge, Card } from "@/components/ui";
import { formatNumber, formatShortDay, minutesBetween } from "@/features/workouts/domain/format";
import { workoutSetCount, workoutVolume } from "@/features/workouts/domain/metrics";
import { recordExerciseCount } from "@/features/workouts/domain/records";
import type { CompletedWorkout } from "@/features/workouts/domain/types";
import { colors } from "@/theme/colors";

interface RecentWorkoutsListProps {
  workouts: CompletedWorkout[];
  onOpen: (workout: CompletedWorkout) => void;
}

/** The latest workouts as rows: date, name, PRs, then duration, sets, kcal, volume. Tap opens the detail. */
export function RecentWorkoutsList({ workouts, onOpen }: RecentWorkoutsListProps) {
  return (
    <Card padding="none">
      {workouts.map((workout, index) => {
        const prCount = recordExerciseCount(workout.records);
        return (
          <Pressable
            key={workout.id}
            accessibilityRole="button"
            accessibilityLabel={`Open ${workout.name}`}
            onPress={() => onOpen(workout)}
            className={`gap-2 px-4 py-3.5 active:bg-surface-low ${index > 0 ? "border-t border-line" : ""}`}
          >
            <View className="flex-row items-center gap-3">
              <Text className="w-14 font-mono text-xs text-ink-muted">{formatShortDay(workout.finishedAt)}</Text>
              <Text numberOfLines={1} className="flex-shrink font-display-semibold text-lg uppercase tracking-wide text-ink">
                {workout.name}
              </Text>
              {workout.source === "watch" ? <Watch size={14} color={colors.inkMuted} /> : null}
              {prCount > 0 ? (
                <Badge tone="success" icon={Trophy}>
                  {`${prCount} PR`}
                </Badge>
              ) : null}
            </View>
            <View className="flex-row flex-wrap gap-x-4 gap-y-1 pl-[68px]">
              <Text className="font-mono text-xs uppercase text-ink-muted">{minutesBetween(workout.startedAt, workout.finishedAt)} min</Text>
              <Text className="font-mono text-xs uppercase text-ink-muted">{workoutSetCount(workout)} sets</Text>
              {workout.caloriesKcal !== undefined ? (
                <Text className="font-mono text-xs uppercase text-ink-muted">{formatNumber(Math.round(workout.caloriesKcal))} kcal</Text>
              ) : null}
              <Text className="font-mono-bold text-xs uppercase text-ink">{formatNumber(workoutVolume(workout))} kg</Text>
            </View>
          </Pressable>
        );
      })}
    </Card>
  );
}
