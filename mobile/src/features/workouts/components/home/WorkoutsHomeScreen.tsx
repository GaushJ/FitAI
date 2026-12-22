import { useCallback, useMemo, useState } from "react";
import { Text, View } from "react-native";
import { useFocusEffect } from "expo-router";
import { Dumbbell, Plus } from "lucide-react-native";
import { AppScreen } from "@/components/layout/AppScreen";
import { Alert, Button, Card, PageHeader, SectionHeading, Spinner } from "@/components/ui";
import { getErrorMessage } from "@/lib/errors";
import { RecentWorkoutsList } from "@/features/workouts/components/home/RecentWorkoutsList";
import { ResumeBanner } from "@/features/workouts/components/home/ResumeBanner";
import { RoutinesSection } from "@/features/workouts/components/home/RoutinesSection";
import { WeekStatsStrip } from "@/features/workouts/components/home/WeekStatsStrip";
import { PastWorkoutSheet } from "@/features/workouts/components/past/PastWorkoutSheet";
import { RoutineEditorSheet } from "@/features/workouts/components/routines/RoutineEditorSheet";
import { weekStats } from "@/features/workouts/domain/metrics";
import type { CompletedWorkout, Routine } from "@/features/workouts/domain/types";
import { useExerciseCatalog } from "@/features/workouts/hooks/useExerciseCatalog";
import { useRoutines } from "@/features/workouts/hooks/useRoutines";
import { useStartWorkout } from "@/features/workouts/hooks/useStartWorkout";
import { useWorkoutHistory } from "@/features/workouts/hooks/useWorkoutHistory";
import { colors } from "@/theme/colors";

const RECENT_LIMIT = 10;

/** Which routine the editor has open: null is a new one. */
type EditorState = { routine: Routine | null } | null;

/** M1: start or resume a workout in one tap, routines to repeat, this week and recent sessions. */
export function WorkoutsHomeScreen() {
  const history = useWorkoutHistory();
  const routines = useRoutines();
  const { catalog, loading: catalogLoading, addCustomExercise } = useExerciseCatalog();
  const starter = useStartWorkout(history.workouts, catalog);
  const [error, setError] = useState<string | null>(null);
  const [opened, setOpened] = useState<CompletedWorkout | null>(null);
  const [editor, setEditor] = useState<EditorState>(null);

  // The tab stays mounted, so pick up workouts finished (or synced from the watch) since it was last shown.
  const { refresh: refreshHistory } = history;
  useFocusEffect(
    useCallback(() => {
      void refreshHistory();
    }, [refreshHistory]),
  );

  const stats = useMemo(() => weekStats(history.workouts, new Date()), [history.workouts]);
  const loading = history.loading || routines.loading || catalogLoading;
  const firstVisit = !loading && history.workouts.length === 0 && !starter.inProgress;
  const inProgress = Boolean(starter.inProgress);

  // Deletes have no confirm dialog, like the rest of the app.
  const changeRoutine = async (change: () => Promise<unknown>, failure: string) => {
    setError(null);
    try {
      await change();
    } catch (err) {
      setError(getErrorMessage(err, failure));
    }
  };

  const startButton = (
    <Button size="lg" fullWidth icon={Plus} onPress={starter.startEmpty}>
      Start empty workout
    </Button>
  );

  return (
    <AppScreen onRefresh={() => void Promise.all([history.refresh(), routines.refresh()])}>
      <PageHeader
        eyebrow="Workout log"
        title="Workouts"
        description="Log your sets in seconds. Pick an exercise by photo, tap ✓ and move on."
        actions={inProgress || firstVisit ? undefined : startButton}
      />

      <View className="gap-10">
        {history.error || error ? (
          <Alert tone="error" size="lg" onDismiss={error ? () => setError(null) : undefined}>
            {history.error ?? error ?? ""}
          </Alert>
        ) : null}

        {starter.inProgress ? <ResumeBanner workout={starter.inProgress} onResume={starter.resume} onDiscard={starter.discard} /> : null}

        {loading ? (
          <Spinner />
        ) : (
          <>
            {firstVisit ? <FirstWorkoutCard action={startButton} /> : <WeekStatsStrip stats={stats} />}

            <RoutinesSection
              routines={routines.routines}
              error={routines.error}
              catalog={catalog}
              history={history.workouts}
              startDisabled={inProgress}
              onNew={() => setEditor({ routine: null })}
              onStart={starter.startRoutine}
              onEdit={(routine) => setEditor({ routine })}
              onDuplicate={(routine) => changeRoutine(() => routines.duplicate(routine), "Couldn't duplicate the routine.")}
              onDelete={(routine) => changeRoutine(() => routines.remove(routine.id), "Couldn't delete the routine.")}
            />

            {history.workouts.length > 0 ? (
              <View className="gap-4">
                <SectionHeading index="02" subtitle="Your latest sessions" className="border-b border-line pb-3">
                  Recent workouts
                </SectionHeading>
                <RecentWorkoutsList workouts={history.workouts.slice(0, RECENT_LIMIT)} onOpen={setOpened} />
              </View>
            ) : null}
          </>
        )}
      </View>

      {opened ? (
        <PastWorkoutSheet
          workout={opened}
          catalog={catalog}
          workoutInProgress={inProgress}
          onRepeat={() => {
            setOpened(null);
            starter.repeat(opened);
          }}
          onEdit={() => {
            setOpened(null);
            starter.edit(opened);
          }}
          onDelete={() => history.remove(opened.id)}
          onClose={() => setOpened(null)}
        />
      ) : null}

      {editor ? (
        <RoutineEditorSheet
          routine={editor.routine}
          catalog={catalog}
          history={history.workouts}
          onSave={routines.save}
          onCreateCustom={addCustomExercise}
          onClose={() => setEditor(null)}
        />
      ) : null}
    </AppScreen>
  );
}

function FirstWorkoutCard({ action }: { action: React.ReactNode }) {
  return (
    <Card tone="raised" className="items-center py-10">
      <View className="mb-4 h-12 w-12 items-center justify-center border border-line bg-surface-low">
        <Dumbbell size={24} color={colors.inkSubtle} />
      </View>
      <Text className="text-center font-display text-3xl uppercase tracking-tight text-ink">Your first workout starts here.</Text>
      <Text className="mt-2 text-center font-sans text-ink-muted">Pick exercises by photo, enter weight and reps, tap ✓.</Text>
      <View className="mt-6 w-full">{action}</View>
    </Card>
  );
}
