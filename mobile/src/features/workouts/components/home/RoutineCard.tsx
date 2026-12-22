import { Alert, Pressable, Text, View } from "react-native";
import { MoreHorizontal, Play } from "lucide-react-native";
import { Button, Card, IconButton } from "@/components/ui";
import { pluralize } from "@/lib/nutrition";
import type { ExerciseCatalog } from "@/features/workouts/catalog/exerciseCatalog";
import { ExerciseThumb } from "@/features/workouts/components/shared/ExerciseThumb";
import { formatDaysAgo } from "@/features/workouts/domain/format";
import type { Exercise, Routine } from "@/features/workouts/domain/types";

const MAX_THUMBS = 3;

interface RoutineCardProps {
  routine: Routine;
  catalog: ExerciseCatalog;
  lastDoneAt: string | null;
  /** Starting is blocked while another workout is in progress. */
  startDisabled: boolean;
  width: number;
  onStart: () => void;
  onEdit: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
}

/** One card of the routines carousel. Tap Start; long-press (or ⋯) for Edit / Duplicate / Delete. */
export function RoutineCard({ routine, catalog, lastDoneAt, startDisabled, width, onStart, onEdit, onDuplicate, onDelete }: RoutineCardProps) {
  const exercises = routine.exercises.map((e) => catalog.get(e.exerciseId)).filter((e): e is Exercise => e !== undefined);
  const totalSets = routine.exercises.reduce((sum, e) => sum + e.targetSets, 0);
  const hidden = exercises.length - MAX_THUMBS;

  const openMenu = () =>
    Alert.alert(routine.name, undefined, [
      { text: "Edit", onPress: onEdit },
      { text: "Duplicate", onPress: onDuplicate },
      { text: "Delete", style: "destructive", onPress: onDelete },
      { text: "Cancel", style: "cancel" },
    ]);

  return (
    <Pressable onLongPress={openMenu} accessibilityHint="Long-press for edit, duplicate and delete" style={{ width }}>
      <Card padding="md" className="gap-4">
        <View className="flex-row items-start justify-between gap-2">
          <View className="min-w-0 flex-1">
            <Text numberOfLines={1} className="font-display-semibold text-xl uppercase tracking-wide text-ink">
              {routine.name}
            </Text>
            <Text className="mt-1 font-mono text-xs uppercase tracking-widest text-ink-muted">
              {pluralize(routine.exercises.length, "exercise")} · {pluralize(totalSets, "set")}
            </Text>
          </View>
          <IconButton label={`${routine.name} options`} icon={MoreHorizontal} onPress={openMenu} />
        </View>

        <View className="flex-row items-center gap-2">
          {exercises.slice(0, MAX_THUMBS).map((exercise) => (
            <ExerciseThumb key={exercise.id} exercise={exercise} size="routine" />
          ))}
          {hidden > 0 ? (
            <View className="h-12 w-12 items-center justify-center border border-line bg-surface-container">
              <Text className="font-mono text-xs text-ink-muted">+{hidden}</Text>
            </View>
          ) : null}
        </View>

        <View className="flex-row items-center justify-between gap-2 border-t border-line pt-3">
          <Text numberOfLines={1} className="flex-shrink font-sans text-sm text-ink-muted">
            {lastDoneAt ? `Last done ${formatDaysAgo(lastDoneAt, new Date())}` : "Not done yet"}
          </Text>
          <Button variant="outline" size="sm" icon={Play} disabled={startDisabled} onPress={onStart}>
            Start
          </Button>
        </View>
      </Card>
    </Pressable>
  );
}
