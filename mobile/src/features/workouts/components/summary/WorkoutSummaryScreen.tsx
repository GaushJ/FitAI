import { useEffect } from "react";
import { Pressable, Text, Vibration, View } from "react-native";
import { useRouter } from "expo-router";
import { Bookmark, Check, RefreshCw } from "lucide-react-native";
import { AppScreen } from "@/components/layout/AppScreen";
import { Alert, Button, EmptyState, Spinner } from "@/components/ui";
import { WorkoutSummaryCard } from "@/features/workouts/components/summary/WorkoutSummaryCard";
import { useExerciseCatalog } from "@/features/workouts/hooks/useExerciseCatalog";
import { useSummaryRoutineAction } from "@/features/workouts/hooks/useSummaryRoutineAction";
import { useWorkoutHistory } from "@/features/workouts/hooks/useWorkoutHistory";
import { WORKOUT_ROUTES } from "@/features/workouts/routes";

/** A short buzz when the summary opens: the spec's "light success haptic". */
const DONE_BUZZ_MS = 40;

/** M5: shown full screen right after Finish. */
export function WorkoutSummaryScreen({ workoutId }: { workoutId: string }) {
  const router = useRouter();
  const history = useWorkoutHistory();
  const { catalog, loading: catalogLoading } = useExerciseCatalog();
  const workout = history.workouts.find((w) => w.id === workoutId);
  const routineAction = useSummaryRoutineAction(workout);

  useEffect(() => {
    Vibration.vibrate(DONE_BUZZ_MS);
  }, []);

  const done = () => router.dismissTo(WORKOUT_ROUTES.home);

  if (history.loading || catalogLoading) {
    return (
      <AppScreen>
        <Spinner />
      </AppScreen>
    );
  }

  if (!workout) {
    return (
      <AppScreen>
        <EmptyState title="Workout not found">It may have been logged on another device.</EmptyState>
        <Pressable accessibilityRole="link" onPress={done} className="mt-4 items-center">
          <Text className="font-sans-semibold text-ink underline">Back to workouts</Text>
        </Pressable>
      </AppScreen>
    );
  }

  return (
    <AppScreen>
      <View className="gap-4">
        <WorkoutSummaryCard
          workout={workout}
          catalog={catalog}
          eyebrow="Workout complete"
          actions={
            <>
              {routineAction.action ? (
                <Button
                  variant="outline"
                  size="lg"
                  fullWidth
                  loading={routineAction.busy}
                  icon={routineAction.action === "update" ? RefreshCw : Bookmark}
                  onPress={routineAction.run}
                >
                  {routineAction.action === "update" ? "Update routine" : "Save as routine"}
                </Button>
              ) : null}
              <Button size="lg" fullWidth icon={Check} onPress={done}>
                Done
              </Button>
            </>
          }
        />
        {routineAction.notice ? <Alert tone={routineAction.notice.tone}>{routineAction.notice.text}</Alert> : null}
      </View>
    </AppScreen>
  );
}
