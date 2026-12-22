"use client";

import { useMemo, useState, type ReactNode } from "react";
import { Dumbbell, Plus } from "lucide-react";
import { Alert } from "@/components/atoms/Alert";
import { Button } from "@/components/atoms/Button";
import { Card } from "@/components/atoms/Card";
import { Skeleton } from "@/components/atoms/Skeleton";
import { SectionHeading } from "@/components/molecules/SectionHeading";
import { getErrorMessage } from "@/lib/errors";
import { useFeedback } from "@/hooks/useFeedback";
import { PageHeader } from "@/features/app-shell/components/PageHeader";
import { PastWorkoutModal } from "@/features/workouts/components/past/PastWorkoutModal";
import { RoutineEditorModal } from "@/features/workouts/components/routines/RoutineEditorModal";
import { RecentWorkoutsList } from "@/features/workouts/components/home/RecentWorkoutsList";
import { ResumeBanner } from "@/features/workouts/components/home/ResumeBanner";
import { RoutinesSection } from "@/features/workouts/components/home/RoutinesSection";
import { WeekStatsStrip } from "@/features/workouts/components/home/WeekStatsStrip";
import { weekStats } from "@/features/workouts/domain/metrics";
import type { CompletedWorkout, Routine } from "@/features/workouts/domain/types";
import { useExerciseCatalog } from "@/features/workouts/hooks/useExerciseCatalog";
import { useRoutines } from "@/features/workouts/hooks/useRoutines";
import { useStartWorkout } from "@/features/workouts/hooks/useStartWorkout";
import { useWorkoutHistory } from "@/features/workouts/hooks/useWorkoutHistory";

const RECENT_LIMIT = 10;

/** W1: start or resume a workout in one click, and glance at this week. */
export function WorkoutsScreen() {
  const history = useWorkoutHistory();
  const routines = useRoutines();
  const { catalog, loading: catalogLoading, addCustomExercise } = useExerciseCatalog();
  const starter = useStartWorkout(history.workouts, catalog);
  const feedback = useFeedback();
  /** undefined: closed; null: a new routine. */
  const [editingRoutine, setEditingRoutine] = useState<Routine | null | undefined>(undefined);
  const [openWorkout, setOpenWorkout] = useState<CompletedWorkout | null>(null);

  const stats = useMemo(() => weekStats(history.workouts, new Date()), [history.workouts]);
  const loading = history.loading || routines.loading || catalogLoading;
  const firstVisit = !loading && history.workouts.length === 0 && !starter.inProgress;

  // Deletes have no confirm dialog, like the rest of the app.
  const changeRoutine = async (change: () => Promise<unknown>, failure: string) => {
    feedback.notifier.clear();
    try {
      await change();
    } catch (err) {
      feedback.notifier.error(getErrorMessage(err, failure));
    }
  };

  const startButton = (
    <Button size="lg" icon={<Plus />} onClick={starter.startEmpty}>
      Start empty workout
    </Button>
  );

  return (
    <>
      <PageHeader
        eyebrow="Workout log"
        title="Workouts"
        description="Log your sets in seconds. Pick an exercise by photo, tap ✓ and move on."
        actions={!starter.inProgress && startButton}
      />

      <div className="space-y-10">
        {(history.error || feedback.error) && (
          <Alert tone="error" size="lg" onDismiss={feedback.error ? feedback.dismissError : undefined}>
            {history.error ?? feedback.error}
          </Alert>
        )}

        {starter.inProgress && (
          <ResumeBanner workout={starter.inProgress} onResume={starter.resume} onDiscard={starter.discard} />
        )}

        {loading ? (
          <HomeSkeleton />
        ) : (
          <>
            {firstVisit ? (
              <FirstWorkoutCard action={startButton} />
            ) : (
              <WeekStatsStrip stats={stats} />
            )}

            <RoutinesSection
              routines={routines.routines}
              error={routines.error}
              catalog={catalog}
              history={history.workouts}
              startDisabled={Boolean(starter.inProgress)}
              onNew={() => setEditingRoutine(null)}
              onStart={starter.startRoutine}
              onEdit={setEditingRoutine}
              onDuplicate={(routine) => changeRoutine(() => routines.duplicate(routine), "Couldn't duplicate the routine.")}
              onDelete={(routine) => changeRoutine(() => routines.remove(routine.id), "Couldn't delete the routine.")}
            />

            {history.workouts.length > 0 && (
              <section className="space-y-4">
                <SectionHeading index="02" subtitle="Your latest sessions" className="border-b border-line pb-3">
                  Recent workouts
                </SectionHeading>
                <RecentWorkoutsList workouts={history.workouts.slice(0, RECENT_LIMIT)} onOpen={setOpenWorkout} />
              </section>
            )}
          </>
        )}
      </div>

      {editingRoutine !== undefined && (
        <RoutineEditorModal
          routine={editingRoutine}
          catalog={catalog}
          history={history.workouts}
          onSave={routines.save}
          onCreateCustom={addCustomExercise}
          onClose={() => setEditingRoutine(undefined)}
        />
      )}

      {openWorkout && (
        <PastWorkoutModal
          workout={openWorkout}
          catalog={catalog}
          workoutInProgress={Boolean(starter.inProgress)}
          onRepeat={() => starter.repeat(openWorkout)}
          onEdit={() => starter.edit(openWorkout)}
          onDelete={() => history.remove(openWorkout.id)}
          onClose={() => setOpenWorkout(null)}
        />
      )}
    </>
  );
}

function FirstWorkoutCard({ action }: { action: ReactNode }) {
  return (
    <Card tone="raised" className="flex flex-col items-center py-12 text-center">
      <span className="mb-4 flex size-12 items-center justify-center border border-line bg-surface-low text-ink-subtle">
        <Dumbbell className="size-6" />
      </span>
      <h2 className="font-display text-3xl font-bold uppercase tracking-tight text-ink">Your first workout starts here.</h2>
      <p className="mt-2 max-w-md text-ink-muted">Pick exercises by photo, enter weight and reps, tap ✓.</p>
      <div className="mt-6">{action}</div>
    </Card>
  );
}

function HomeSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading workouts">
      <Skeleton className="h-32 w-full" />
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <Skeleton className="h-48" />
        <Skeleton className="h-48" />
      </div>
      <Skeleton className="h-16 w-full" />
      <Skeleton className="h-16 w-full" />
    </div>
  );
}
