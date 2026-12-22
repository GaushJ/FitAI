import { Pressable, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { ChevronRight } from "lucide-react-native";
import { ElapsedClock } from "@/features/workouts/components/shared/ElapsedClock";
import { useActiveWorkout } from "@/features/workouts/hooks/useActiveWorkout";
import { WORKOUT_ROUTES } from "@/features/workouts/routes";
import { colors } from "@/theme/colors";

/**
 * "Workout in progress · 32:14 ›" above the tab bar while the logger is minimised:
 * mobile's version of web's LIVE nav badge (an allowed platform difference).
 */
export function ActiveWorkoutBar() {
  const router = useRouter();
  const { workout } = useActiveWorkout();
  if (!workout) return null;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Return to the workout in progress"
      onPress={() => router.push(WORKOUT_ROUTES.active)}
      className="flex-row items-center justify-between border-t border-ink bg-ink px-4 py-2.5"
    >
      <View className="flex-row items-center gap-2">
        <View className="bg-primary px-1.5 py-0.5">
          <Text className="font-mono-medium text-[10px] uppercase tracking-wider text-white">Live</Text>
        </View>
        <Text className="font-sans-medium text-sm text-white">
          Workout in progress · <ElapsedClock startedAt={workout.startedAt} className="font-mono text-sm text-white" />
        </Text>
      </View>
      <ChevronRight size={18} color={colors.white} />
    </Pressable>
  );
}
