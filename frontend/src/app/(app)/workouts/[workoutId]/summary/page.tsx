import { WorkoutSummaryScreen } from "@/features/workouts/components/summary/WorkoutSummaryScreen";

export default async function WorkoutSummaryPage({ params }: PageProps<"/workouts/[workoutId]/summary">) {
  const { workoutId } = await params;
  return <WorkoutSummaryScreen workoutId={workoutId} />;
}
