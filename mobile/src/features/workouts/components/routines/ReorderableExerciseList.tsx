import { useState } from "react";
import { Animated, Pressable, Text, View } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import { GripVertical, Minus, Plus, X } from "lucide-react-native";
import type { ExerciseCatalog } from "@/features/workouts/catalog/exerciseCatalog";
import { ExerciseThumb } from "@/features/workouts/components/shared/ExerciseThumb";
import { MAX_TARGET_SETS, MIN_TARGET_SETS } from "@/features/workouts/domain/routineDraft";
import type { RoutineExercise } from "@/features/workouts/domain/types";
import { colors } from "@/theme/colors";

/** Every row has this height, so a drag distance maps straight to a new position. */
const ROW_HEIGHT = 64;
const HOLD_TO_DRAG_MS = 200;

const UNKNOWN_EXERCISE = { name: "Unknown exercise", imageId: null, equipment: "" };

interface ReorderableExerciseListProps {
  exercises: RoutineExercise[];
  catalog: ExerciseCatalog;
  onMove: (from: number, to: number) => void;
  onSetsChange: (exerciseId: string, targetSets: number) => void;
  onRemove: (exerciseId: string) => void;
}

/** M7's list: hold the grip and drag to reorder · 40px photo · name · SETS [−] 3 [+] · ✕. */
export function ReorderableExerciseList({ exercises, catalog, onMove, onSetsChange, onRemove }: ReorderableExerciseListProps) {
  return (
    <View className="border-t border-line">
      {exercises.map((item, index) => (
        <ExerciseRow
          key={item.exerciseId}
          item={item}
          index={index}
          count={exercises.length}
          name={(catalog.get(item.exerciseId) ?? UNKNOWN_EXERCISE).name}
          thumb={catalog.get(item.exerciseId) ?? UNKNOWN_EXERCISE}
          onMove={onMove}
          onSetsChange={onSetsChange}
          onRemove={onRemove}
        />
      ))}
    </View>
  );
}

interface ExerciseRowProps {
  item: RoutineExercise;
  index: number;
  count: number;
  name: string;
  thumb: Parameters<typeof ExerciseThumb>[0]["exercise"];
  onMove: (from: number, to: number) => void;
  onSetsChange: (exerciseId: string, targetSets: number) => void;
  onRemove: (exerciseId: string) => void;
}

function ExerciseRow({ item, index, count, name, thumb, onMove, onSetsChange, onRemove }: ExerciseRowProps) {
  // A state initialiser, not a ref: the gesture reads it while rendering.
  const [offset] = useState(() => new Animated.Value(0));
  const [dragging, setDragging] = useState(false);

  const targetIndex = (dy: number) => Math.min(count - 1, Math.max(0, index + Math.round(dy / ROW_HEIGHT)));

  // Runs on the JS thread with RN's Animated, so it needs no Reanimated worklets.
  const drag = Gesture.Pan()
    .runOnJS(true)
    .activateAfterLongPress(HOLD_TO_DRAG_MS)
    .onStart(() => setDragging(true))
    .onUpdate((e) => offset.setValue(e.translationY))
    .onEnd((e) => onMove(index, targetIndex(e.translationY)))
    .onFinalize(() => {
      offset.setValue(0);
      setDragging(false);
    });

  return (
    <Animated.View
      style={{ height: ROW_HEIGHT, transform: [{ translateY: offset }], zIndex: dragging ? 10 : 0 }}
      className={`flex-row items-center gap-2 border-b border-line ${dragging ? "border border-ink bg-surface-low" : "bg-card"}`}
    >
      <GestureDetector gesture={drag}>
        <View accessible accessibilityLabel={`Reorder ${name}: hold and drag`} className="h-full justify-center px-1">
          <GripVertical size={20} color={colors.inkMuted} />
        </View>
      </GestureDetector>
      <ExerciseThumb exercise={thumb} size="sm" />
      <View className="min-w-0 flex-1">
        <Text numberOfLines={1} className="font-sans-semibold text-ink">
          {name}
        </Text>
        <View className="mt-1 flex-row items-center gap-2">
          <Text className="font-mono text-[11px] uppercase text-ink-muted">Sets</Text>
          <View className="flex-row items-center border border-ink">
            <StepButton
              label="Fewer sets"
              disabled={item.targetSets <= MIN_TARGET_SETS}
              onPress={() => onSetsChange(item.exerciseId, item.targetSets - 1)}
              icon={Minus}
            />
            <Text className="w-8 border-x border-line text-center font-mono-bold text-sm text-ink">{item.targetSets}</Text>
            <StepButton
              label="More sets"
              disabled={item.targetSets >= MAX_TARGET_SETS}
              onPress={() => onSetsChange(item.exerciseId, item.targetSets + 1)}
              icon={Plus}
            />
          </View>
        </View>
      </View>
      <Pressable accessibilityRole="button" accessibilityLabel={`Remove ${name}`} onPress={() => onRemove(item.exerciseId)} hitSlop={6} className="h-9 w-9 items-center justify-center">
        <X size={18} color={colors.inkMuted} />
      </Pressable>
    </Animated.View>
  );
}

function StepButton({ label, disabled, onPress, icon: Icon }: { label: string; disabled: boolean; onPress: () => void; icon: typeof Plus }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled}
      onPress={onPress}
      className={`h-7 w-7 items-center justify-center active:bg-surface-low ${disabled ? "opacity-30" : ""}`}
    >
      <Icon size={14} color={colors.ink} />
    </Pressable>
  );
}
