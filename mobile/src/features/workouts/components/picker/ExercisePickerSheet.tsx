import { useMemo, useState } from "react";
import { Pressable, Text, View } from "react-native";
import { BottomSheetScrollView, BottomSheetSectionList } from "@gorhom/bottom-sheet";
import { ArrowLeft, Dumbbell, Plus } from "lucide-react-native";
import { Button, EmptyState, Modal } from "@/components/ui";
import { getErrorMessage } from "@/lib/errors";
import { pluralize } from "@/lib/nutrition";
import type { ExerciseCatalog } from "@/features/workouts/catalog/exerciseCatalog";
import { ExerciseDetail } from "@/features/workouts/components/detail/ExerciseDetail";
import { CustomExerciseForm, useCustomExerciseForm } from "@/features/workouts/components/picker/CustomExerciseForm";
import { ExerciseResultRow } from "@/features/workouts/components/picker/ExerciseResultRow";
import { PickerFilters } from "@/features/workouts/components/picker/PickerFilters";
import { latestSetsByExercise, recentExerciseIds } from "@/features/workouts/domain/history";
import type { CompletedWorkout, CustomExerciseInput, Exercise } from "@/features/workouts/domain/types";
import { useExercisePicker } from "@/features/workouts/hooks/useExercisePicker";

const RECENT_LIMIT = 8;

type PickerView = { kind: "browse" } | { kind: "detail"; exercise: Exercise } | { kind: "custom" };

/** "add" ticks several exercises at once; "replace" swaps one card's exercise. */
export type PickerMode = "add" | "replace";

interface ExercisePickerSheetProps {
  mode: PickerMode;
  catalog: ExerciseCatalog;
  history: CompletedWorkout[];
  /** What the exercises are added to; only changes the detail view's button. */
  target?: "workout" | "routine";
  onConfirm: (exerciseIds: string[]) => void;
  onCreateCustom: (input: CustomExerciseInput) => Promise<Exercise>;
  onClose: () => void;
}

/** M3: find exercises by photo, search or muscle, with M4 detail and a custom-exercise form in the same sheet. */
export function ExercisePickerSheet({ mode, catalog, history, target = "workout", onConfirm, onCreateCustom, onClose }: ExercisePickerSheetProps) {
  const recentIds = useMemo(() => recentExerciseIds(history, RECENT_LIMIT), [history]);
  const latestSets = useMemo(() => latestSetsByExercise(history), [history]);
  const picker = useExercisePicker(catalog, recentIds, mode === "add");
  const [view, setView] = useState<PickerView>({ kind: "browse" });
  const customForm = useCustomExerciseForm("");
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);

  const sections = useMemo(
    () => picker.groups.map((group) => ({ key: group.key, title: group.label, data: group.exercises })),
    [picker.groups],
  );

  const backToList = () => setView({ kind: "browse" });
  /** Confirms the ticked exercises, plus `exerciseId` when confirming from its detail view. */
  const confirmWith = (exerciseId?: string) => {
    if (!exerciseId) return onConfirm(picker.selectedIds);
    if (mode === "replace") return onConfirm([exerciseId]);
    onConfirm(picker.isSelected(exerciseId) ? picker.selectedIds : [...picker.selectedIds, exerciseId]);
  };

  const openCustom = () => {
    customForm.patch({ name: picker.query.trim() });
    setView({ kind: "custom" });
  };

  const createCustom = async () => {
    const input = customForm.validated();
    if (!input) return;
    setCreating(true);
    setCreateError(null);
    try {
      const exercise = await onCreateCustom(input);
      picker.setQuery(exercise.name);
      picker.setMuscleGroup(null);
      if (!picker.isSelected(exercise.id)) picker.toggleSelected(exercise.id);
      backToList();
    } catch (err) {
      setCreateError(getErrorMessage(err, "Couldn't save the exercise."));
    } finally {
      setCreating(false);
    }
  };

  const addLabel = mode === "replace" ? "Replace exercise" : `Add ${pluralize(picker.selectedIds.length, "exercise")}`;

  const footers: Record<PickerView["kind"], React.ReactNode> = {
    browse: (
      <View className="gap-3">
        <Button size="lg" fullWidth icon={Plus} disabled={picker.selectedIds.length === 0} onPress={() => confirmWith()}>
          {addLabel}
        </Button>
        <Pressable accessibilityRole="button" onPress={openCustom} className="items-center">
          <Text className="font-sans text-sm text-ink-muted underline">Can&apos;t find it? Create custom exercise</Text>
        </Pressable>
      </View>
    ),
    detail: (
      <View className="flex-row gap-2">
        <Button variant="outline" icon={ArrowLeft} onPress={backToList}>
          Back
        </Button>
        <View className="flex-1">
          <Button fullWidth icon={Plus} onPress={() => view.kind === "detail" && confirmWith(view.exercise.id)}>
            {mode === "replace" ? "Use this exercise" : target === "routine" ? "Add to routine" : "Add to workout"}
          </Button>
        </View>
      </View>
    ),
    custom: (
      <View className="flex-row gap-2">
        <Button variant="outline" icon={ArrowLeft} onPress={backToList}>
          Back
        </Button>
        <View className="flex-1">
          <Button fullWidth loading={creating} onPress={createCustom}>
            Create exercise
          </Button>
        </View>
      </View>
    ),
  };

  return (
    <Modal
      icon={Dumbbell}
      title={view.kind === "custom" ? "Custom exercise" : mode === "replace" ? "Replace exercise" : "Add exercise"}
      onClose={onClose}
      heightRatio={0.85}
      scroll="none"
      stickyHeader={
        view.kind === "browse" ? (
          <PickerFilters
            totalCount={catalog.all.length}
            query={picker.query}
            onQueryChange={picker.setQuery}
            muscleGroup={picker.muscleGroup}
            onMuscleGroupChange={picker.setMuscleGroup}
            equipment={picker.equipment}
            onToggleEquipment={picker.toggleEquipment}
          />
        ) : undefined
      }
      footer={footers[view.kind]}
    >
      {view.kind === "detail" ? (
        <BottomSheetScrollView contentContainerClassName="p-5">
          <ExerciseDetail exercise={view.exercise} history={history} />
        </BottomSheetScrollView>
      ) : null}

      {view.kind === "custom" ? (
        <BottomSheetScrollView keyboardShouldPersistTaps="handled" contentContainerClassName="p-5">
          <CustomExerciseForm form={customForm} error={createError} />
        </BottomSheetScrollView>
      ) : null}

      {view.kind === "browse" ? (
        picker.hasResults ? (
          <BottomSheetSectionList
            sections={sections}
            keyExtractor={(exercise: Exercise, index: number) => `${exercise.id}-${index}`}
            keyboardShouldPersistTaps="handled"
            stickySectionHeadersEnabled={false}
            initialNumToRender={12}
            renderSectionHeader={({ section }: { section: { title: string } }) => (
              <Text className="border-b border-line bg-surface-low px-5 py-2 font-mono text-[11px] uppercase tracking-widest text-ink-muted">
                {section.title}
              </Text>
            )}
            renderItem={({ item }: { item: Exercise }) => (
              <ExerciseResultRow
                exercise={item}
                lastSets={latestSets.get(item.id)}
                selected={picker.isSelected(item.id)}
                onToggle={() => picker.toggleSelected(item.id)}
                onShowDetail={() => setView({ kind: "detail", exercise: item })}
              />
            )}
          />
        ) : (
          <View className="p-5">
            <EmptyState size="sm" bordered={false}>
              {picker.query.trim()
                ? `No match for '${picker.query.trim()}'. Try another word, or create it as a custom exercise.`
                : "No exercises match these filters."}
            </EmptyState>
          </View>
        )
      ) : null}
    </Modal>
  );
}
