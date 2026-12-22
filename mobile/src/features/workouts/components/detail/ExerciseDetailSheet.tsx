import { Info } from "lucide-react-native";
import { Button, Modal } from "@/components/ui";
import { ExerciseDetail } from "@/features/workouts/components/detail/ExerciseDetail";
import type { CompletedWorkout, Exercise } from "@/features/workouts/domain/types";

interface ExerciseDetailSheetProps {
  exercise: Exercise;
  history: CompletedWorkout[];
  onClose: () => void;
}

/** M4 opened from the logger (tap a card's photo): read-only, so the footer just closes. */
export function ExerciseDetailSheet({ exercise, history, onClose }: ExerciseDetailSheetProps) {
  return (
    <Modal
      title="Exercise detail"
      icon={Info}
      onClose={onClose}
      footer={
        <Button variant="outline" fullWidth onPress={onClose}>
          Close
        </Button>
      }
    >
      <ExerciseDetail exercise={exercise} history={history} />
    </Modal>
  );
}
