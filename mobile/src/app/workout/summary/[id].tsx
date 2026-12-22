import { useLocalSearchParams } from "expo-router";
import { WorkoutSummaryScreen } from "@/features/workouts/components/summary/WorkoutSummaryScreen";

export default function WorkoutSummaryRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <WorkoutSummaryScreen workoutId={id} />;
}
