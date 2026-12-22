"use client";

import { useState, type KeyboardEvent } from "react";
import { GripVertical, Minus, Plus, X } from "lucide-react";
import { IconButton } from "@/components/atoms/IconButton";
import { cn } from "@/lib/cn";
import type { ExerciseCatalog } from "@/features/workouts/catalog/exerciseCatalog";
import { ExerciseThumb } from "@/features/workouts/components/shared/ExerciseThumb";
import { MAX_TARGET_SETS, MIN_TARGET_SETS } from "@/features/workouts/domain/routineDraft";
import type { RoutineExercise } from "@/features/workouts/domain/types";

/** Shown if a routine's exercise is no longer in the catalog. */
const UNKNOWN_EXERCISE = { name: "Unknown exercise", imageId: null, equipment: "" };

interface RoutineExerciseListProps {
  exercises: RoutineExercise[];
  catalog: ExerciseCatalog;
  onMove: (from: number, to: number) => void;
  onSetsChange: (exerciseId: string, targetSets: number) => void;
  onRemove: (exerciseId: string) => void;
}

/** W7's rows: drag the grip (or focus it and press ↑/↓) to reorder, −/+ target sets, ✕ to remove. */
export function RoutineExerciseList({ exercises, catalog, onMove, onSetsChange, onRemove }: RoutineExerciseListProps) {
  const [dragIndex, setDragIndex] = useState<number | null>(null);

  if (exercises.length === 0) {
    return (
      <p className="border-y border-line py-6 text-center text-sm text-ink-muted">No exercises yet. Add the ones this routine starts with.</p>
    );
  }

  const moveWithKeys = (index: number) => (event: KeyboardEvent) => {
    const to = event.key === "ArrowUp" ? index - 1 : event.key === "ArrowDown" ? index + 1 : null;
    if (to === null || to < 0 || to >= exercises.length) return;
    event.preventDefault();
    onMove(index, to);
  };

  return (
    <ul className="divide-y divide-line border-y border-line">
      {exercises.map((item, index) => {
        const exercise = catalog.get(item.exerciseId) ?? UNKNOWN_EXERCISE;
        return (
          <li
            key={item.exerciseId}
            draggable={dragIndex === index}
            onDragStart={(event) => {
              // Firefox only starts a drag that carries data.
              event.dataTransfer.setData("text/plain", item.exerciseId);
              event.dataTransfer.effectAllowed = "move";
            }}
            onDragOver={(event) => {
              if (dragIndex === null || dragIndex === index) return;
              event.preventDefault();
              onMove(dragIndex, index);
              setDragIndex(index);
            }}
            onDragEnd={() => setDragIndex(null)}
            className={cn("flex items-center gap-3 bg-card py-3.5", dragIndex === index && "opacity-50")}
          >
            <button
              type="button"
              aria-label={`Reorder ${exercise.name}`}
              title="Drag, or press ↑ / ↓, to reorder"
              onMouseDown={() => setDragIndex(index)}
              onMouseUp={() => setDragIndex(null)}
              onKeyDown={moveWithKeys(index)}
              className="cursor-grab px-1 text-ink-muted hover:text-ink active:cursor-grabbing"
            >
              <GripVertical className="size-4" />
            </button>
            <ExerciseThumb exercise={exercise} size="sm" />
            <span className="min-w-0 flex-1 truncate font-semibold text-ink">{exercise.name}</span>
            <div className="flex shrink-0 items-center gap-2">
              <span className="hidden font-mono text-xs uppercase tracking-widest text-ink-muted sm:inline">Sets</span>
              <div className="flex items-center border border-line">
                <IconButton
                  label={`Fewer sets of ${exercise.name}`}
                  size="sm"
                  disabled={item.targetSets <= MIN_TARGET_SETS}
                  onClick={() => onSetsChange(item.exerciseId, item.targetSets - 1)}
                >
                  <Minus />
                </IconButton>
                <span className="w-7 text-center font-mono text-sm font-bold text-ink" aria-label={`${item.targetSets} sets`}>
                  {item.targetSets}
                </span>
                <IconButton
                  label={`More sets of ${exercise.name}`}
                  size="sm"
                  disabled={item.targetSets >= MAX_TARGET_SETS}
                  onClick={() => onSetsChange(item.exerciseId, item.targetSets + 1)}
                >
                  <Plus />
                </IconButton>
              </div>
            </div>
            <IconButton label={`Remove ${exercise.name}`} variant="danger" size="sm" onClick={() => onRemove(item.exerciseId)}>
              <X />
            </IconButton>
          </li>
        );
      })}
    </ul>
  );
}
