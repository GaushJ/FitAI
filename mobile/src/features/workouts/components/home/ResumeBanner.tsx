import { Alert, Text, View } from "react-native";
import { Play } from "lucide-react-native";
import { Badge, Button, Card } from "@/components/ui";
import { pluralize } from "@/lib/nutrition";
import { ElapsedClock } from "@/features/workouts/components/shared/ElapsedClock";
import type { ActiveWorkout } from "@/features/workouts/domain/types";

interface ResumeBannerProps {
  workout: ActiveWorkout;
  onResume: () => void;
  onDiscard: () => void;
}

/** Shown on Workouts home while a workout is in progress (web's ResumeBanner). */
export function ResumeBanner({ workout, onResume, onDiscard }: ResumeBannerProps) {
  const confirmDiscard = () =>
    Alert.alert("Discard workout?", "Discard this workout? All sets will be lost.", [
      { text: "Keep", style: "cancel" },
      { text: "Discard", style: "destructive", onPress: onDiscard },
    ]);

  return (
    <Card tone="raised" padding="md" className="gap-4">
      <View className="flex-row flex-wrap items-center gap-3">
        <Badge tone="primary">Live</Badge>
        <Text className="font-sans-medium text-ink">
          Workout in progress <Text className="text-ink-muted">·</Text>{" "}
          <ElapsedClock startedAt={workout.startedAt} className="font-mono text-sm text-ink" />{" "}
          <Text className="text-ink-muted">·</Text> {pluralize(workout.exercises.length, "exercise")}
        </Text>
      </View>
      <View className="flex-row gap-2">
        <Button variant="ghost" onPress={confirmDiscard}>
          Discard
        </Button>
        <View className="flex-1">
          <Button fullWidth icon={Play} onPress={onResume}>
            Resume
          </Button>
        </View>
      </View>
    </Card>
  );
}
