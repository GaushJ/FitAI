import { useEffect, useMemo, useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { useKeepAwake } from "expo-keep-awake";
import { Dumbbell, Plus } from "lucide-react-native";
import { Button, Card, Spinner } from "@/components/ui";
import { ExerciseDetailSheet } from "@/features/workouts/components/detail/ExerciseDetailSheet";
import { ExerciseCard } from "@/features/workouts/components/logger/ExerciseCard";
import { LoggerHeader } from "@/features/workouts/components/logger/LoggerHeader";
import { NumericKeypad } from "@/features/workouts/components/logger/NumericKeypad";
import { RestPill } from "@/features/workouts/components/logger/RestPill";
import { ExercisePickerSheet } from "@/features/workouts/components/picker/ExercisePickerSheet";
import { useWorkoutsData } from "@/features/workouts/data/WorkoutsDataContext";
import { latestSetsByExercise } from "@/features/workouts/domain/history";
import { bestsByExercise } from "@/features/workouts/domain/records";
import type { Exercise } from "@/features/workouts/domain/types";
import { useExerciseCatalog } from "@/features/workouts/hooks/useExerciseCatalog";
import { useFinishWorkout } from "@/features/workouts/hooks/useFinishWorkout";
import { useRestTimer } from "@/features/workouts/hooks/useRestTimer";
import { useSetEntry } from "@/features/workouts/hooks/useSetEntry";
import { useWorkoutHistory } from "@/features/workouts/hooks/useWorkoutHistory";
import { useWorkoutLogger } from "@/features/workouts/hooks/useWorkoutLogger";
import { WORKOUT_ROUTES } from "@/features/workouts/routes";
import { colors } from "@/theme/colors";

/** Which exercise picker is open: adding new cards, or replacing one card's exercise. */
type PickerState = { mode: "add" } | { mode: "replace"; entryId: string };

/** M2: the full-screen logger, pushed over the tabs. The screen stays awake while it's open. */
export function ActiveWorkoutScreen() {
  useKeepAwake();
  const router = useRouter();
  const { activeWorkout } = useWorkoutsData();
  const { workouts: history, loading: historyLoading } = useWorkoutHistory();
  const { catalog, loading: catalogLoading, addCustomExercise } = useExerciseCatalog();
  const rest = useRestTimer();
  const logger = useWorkoutLogger({ history, catalog, onSetCompleted: rest.start });
  const { workout } = logger;
  const finish = useFinishWorkout(workout, history);
  const setEntry = useSetEntry(workout, logger);

  const [picker, setPicker] = useState<PickerState | null>(null);
  const [detail, setDetail] = useState<Exercise | null>(null);

  const latestSets = useMemo(() => latestSetsByExercise(history), [history]);
  const bests = useMemo(() => bestsByExercise(history), [history]);

  const minimise = () => (router.canGoBack() ? router.back() : router.replace(WORKOUT_ROUTES.home));

  // Only on arrival: once finished, the workout is cleared while we navigate to the summary.
  useEffect(() => {
    if (!activeWorkout.get()) router.replace(WORKOUT_ROUTES.home);
  }, [activeWorkout, router]);

  if (!workout) return null;

  const confirmPicker = (exerciseIds: string[]) => {
    if (picker?.mode === "replace") logger.replaceExercise(picker.entryId, exerciseIds[0]);
    else logger.addExercises(exerciseIds);
    setPicker(null);
  };

  const openPicker = (state: PickerState) => {
    setEntry.close();
    setPicker(state);
  };

  return (
    <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-surface">
      <LoggerHeader
        name={workout.name}
        note={workout.note}
        startedAt={workout.startedAt}
        finishing={finish.saving}
        message={finish.message}
        onMinimise={minimise}
        onRename={logger.rename}
        onNoteChange={logger.setNote}
        onFinish={finish.requestFinish}
        onDismissMessage={finish.dismissMessage}
      />

      {historyLoading || catalogLoading ? (
        <Spinner />
      ) : (
        <ScrollView className="flex-1" contentContainerClassName="gap-4 px-4 pb-10 pt-3" keyboardShouldPersistTaps="handled">
          {workout.exercises.length === 0 ? (
            <Card className="items-center py-12">
              <View className="mb-4 h-12 w-12 items-center justify-center border border-line bg-surface-low">
                <Dumbbell size={24} color={colors.inkSubtle} />
              </View>
              <Text className="text-center font-display-semibold text-2xl uppercase tracking-tight text-ink">Add your first exercise</Text>
              <Text className="mt-1 text-center font-sans text-sm text-ink-muted">Pick by muscle or search, every exercise has a photo.</Text>
              <View className="mt-6">
                <Button icon={Plus} onPress={() => openPicker({ mode: "add" })}>
                  Add exercise
                </Button>
              </View>
            </Card>
          ) : (
            <>
              {workout.exercises.map((entry, index) => {
                const exercise = catalog.get(entry.exerciseId);
                if (!exercise) return null;
                return (
                  <ExerciseCard
                    key={entry.id}
                    entry={entry}
                    exercise={exercise}
                    previousSets={latestSets.get(entry.exerciseId) ?? []}
                    bests={bests.get(entry.exerciseId) ?? null}
                    isFirst={index === 0}
                    isLast={index === workout.exercises.length - 1}
                    logger={logger}
                    setEntry={setEntry}
                    onShowDetail={() => setDetail(exercise)}
                    onReplace={() => openPicker({ mode: "replace", entryId: entry.id })}
                  />
                );
              })}
              <Pressable
                accessibilityRole="button"
                onPress={() => openPicker({ mode: "add" })}
                className="flex-row items-center justify-center gap-2 border border-dashed border-ink bg-card py-4 active:bg-surface-low"
              >
                <Plus size={16} color={colors.ink} />
                <Text className="font-display-semibold text-base uppercase tracking-wide text-ink">Add exercise</Text>
              </Pressable>
            </>
          )}
        </ScrollView>
      )}

      <View>
        {rest.running ? (
          <View className="pb-2 pt-1">
            <RestPill remainingSeconds={rest.remainingSeconds} stepSeconds={rest.adjustStepSeconds} onAdjust={rest.adjust} onSkip={rest.skip} />
          </View>
        ) : null}
        {setEntry.active ? (
          <NumericKeypad
            format={setEntry.format}
            onKey={setEntry.typeKey}
            onBackspace={setEntry.backspace}
            onStep={setEntry.step}
            onNext={setEntry.next}
            onClose={setEntry.close}
          />
        ) : null}
      </View>

      {picker ? (
        <ExercisePickerSheet
          mode={picker.mode}
          catalog={catalog}
          history={history}
          onConfirm={confirmPicker}
          onCreateCustom={addCustomExercise}
          onClose={() => setPicker(null)}
        />
      ) : null}

      {detail ? <ExerciseDetailSheet exercise={detail} history={history} onClose={() => setDetail(null)} /> : null}
    </SafeAreaView>
  );
}
