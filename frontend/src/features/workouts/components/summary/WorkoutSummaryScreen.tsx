"use client";

import Link from "next/link";
import { Bookmark, Check, RefreshCw } from "lucide-react";
import { Alert } from "@/components/atoms/Alert";
import { Button, buttonClasses } from "@/components/atoms/Button";
import { Spinner } from "@/components/atoms/Spinner";
import { EmptyState } from "@/components/molecules/EmptyState";
import { WorkoutSummaryCard } from "@/features/workouts/components/summary/WorkoutSummaryCard";
import { useExerciseCatalog } from "@/features/workouts/hooks/useExerciseCatalog";
import { useSummaryRoutineAction } from "@/features/workouts/hooks/useSummaryRoutineAction";
import { useWorkoutHistory } from "@/features/workouts/hooks/useWorkoutHistory";
import { WORKOUT_ROUTES } from "@/features/workouts/routes";

/** W5: shown right after Finish. */
export function WorkoutSummaryScreen({ workoutId }: { workoutId: string }) {
  const history = useWorkoutHistory();
  const { catalog, loading: catalogLoading } = useExerciseCatalog();
  const workout = history.workouts.find((w) => w.id === workoutId);
  const routineAction = useSummaryRoutineAction(workout);

  if (history.loading || catalogLoading) {
    return (
      <div className="flex justify-center py-24">
        <Spinner className="size-8 text-primary" />
      </div>
    );
  }

  if (!workout) {
    return (
      <EmptyState title="Workout not found" className="mx-auto max-w-xl">
        It may have been logged on another device.{" "}
        <Link href={WORKOUT_ROUTES.home} className="font-semibold text-ink underline underline-offset-4">
          Back to workouts
        </Link>
      </EmptyState>
    );
  }

  return (
    <div className="mx-auto max-w-xl space-y-4 py-4">
      <WorkoutSummaryCard
        workout={workout}
        catalog={catalog}
        eyebrow="Workout complete"
        actions={
          <>
            <Link href={WORKOUT_ROUTES.home} className={buttonClasses({ size: "lg", fullWidth: true })}>
              <Check className="size-5" /> Done
            </Link>
            {routineAction.action && (
              <Button
                variant="outline"
                size="lg"
                fullWidth
                loading={routineAction.busy}
                icon={routineAction.action === "update" ? <RefreshCw /> : <Bookmark />}
                onClick={routineAction.run}
              >
                {routineAction.action === "update" ? "Update routine" : "Save as routine"}
              </Button>
            )}
          </>
        }
      />
      {routineAction.notice && <Alert tone={routineAction.notice.tone}>{routineAction.notice.text}</Alert>}
    </div>
  );
}
