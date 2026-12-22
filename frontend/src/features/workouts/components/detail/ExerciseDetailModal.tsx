"use client";

import { Info } from "lucide-react";
import { Button } from "@/components/atoms/Button";
import { Modal } from "@/components/organisms/Modal";
import { ExerciseDetail } from "@/features/workouts/components/detail/ExerciseDetail";
import type { CompletedWorkout, Exercise } from "@/features/workouts/domain/types";

interface ExerciseDetailModalProps {
  exercise: Exercise;
  history: CompletedWorkout[];
  onClose: () => void;
}

/** W4 opened from the logger (tap a card's photo): read-only, so the footer just closes. */
export function ExerciseDetailModal({ exercise, history, onClose }: ExerciseDetailModalProps) {
  return (
    <Modal
      contained
      size="md"
      title="Exercise detail"
      icon={<Info />}
      onClose={onClose}
      footer={
        <Button variant="outline" fullWidth onClick={onClose}>
          Close
        </Button>
      }
    >
      <ExerciseDetail exercise={exercise} history={history} />
    </Modal>
  );
}
