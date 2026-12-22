import { useState } from "react";
import { Text, View } from "react-native";
import { History, Pencil, RotateCcw, Trash2 } from "lucide-react-native";
import { Alert, Button, Modal } from "@/components/ui";
import { getErrorMessage } from "@/lib/errors";
import type { ExerciseCatalog } from "@/features/workouts/catalog/exerciseCatalog";
import { WorkoutSummaryBody } from "@/features/workouts/components/summary/WorkoutSummaryCard";
import { formatShortDay, minutesBetween } from "@/features/workouts/domain/format";
import type { CompletedWorkout } from "@/features/workouts/domain/types";
import { colors } from "@/theme/colors";

interface PastWorkoutSheetProps {
  workout: CompletedWorkout;
  catalog: ExerciseCatalog;
  /** Repeat and Edit would replace a workout that's still in progress, so they wait for it. */
  workoutInProgress: boolean;
  onRepeat: () => void;
  onEdit: () => void;
  onDelete: () => Promise<void>;
  onClose: () => void;
}

/** M6: a finished workout, read-only, with Repeat this workout / Edit / Delete (no confirm, like web). */
export function PastWorkoutSheet({ workout, catalog, workoutInProgress, onRepeat, onEdit, onDelete, onClose }: PastWorkoutSheetProps) {
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const eyebrow = `${formatShortDay(workout.finishedAt)} · ${minutesBetween(workout.startedAt, workout.finishedAt)} min`;

  const remove = async () => {
    setDeleting(true);
    setError(null);
    try {
      await onDelete();
      onClose();
    } catch (err) {
      setError(getErrorMessage(err, "Couldn't delete the workout."));
      setDeleting(false);
    }
  };

  return (
    <Modal
      icon={History}
      title="Past workout"
      onClose={onClose}
      footer={
        <View className="gap-2">
          <Button size="lg" fullWidth icon={RotateCcw} disabled={workoutInProgress} onPress={onRepeat}>
            Repeat this workout
          </Button>
          <View className="flex-row gap-2">
            <View className="flex-1">
              <Button variant="outline" fullWidth icon={Pencil} disabled={workoutInProgress} onPress={onEdit}>
                Edit
              </Button>
            </View>
            <View className="flex-1">
              <Button variant="ghost" fullWidth icon={Trash2} iconColor={colors.primary} textClassName="text-primary" loading={deleting} onPress={remove}>
                Delete
              </Button>
            </View>
          </View>
          {workoutInProgress ? (
            <Text className="text-center font-sans text-xs text-ink-muted">Finish or discard the workout in progress first.</Text>
          ) : null}
        </View>
      }
    >
      <WorkoutSummaryBody workout={workout} catalog={catalog} eyebrow={eyebrow} />
      {error ? <Alert tone="error">{error}</Alert> : null}
    </Modal>
  );
}
