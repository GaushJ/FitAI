"use client";

import { Plus } from "lucide-react";
import { Alert } from "@/components/atoms/Alert";
import { Button } from "@/components/atoms/Button";
import { EmptyState } from "@/components/molecules/EmptyState";
import { SectionHeading } from "@/components/molecules/SectionHeading";
import type { ExerciseCatalog } from "@/features/workouts/catalog/exerciseCatalog";
import { RoutineCard } from "@/features/workouts/components/home/RoutineCard";
import { lastDoneAt } from "@/features/workouts/domain/history";
import type { CompletedWorkout, Routine } from "@/features/workouts/domain/types";

interface RoutinesSectionProps {
  routines: Routine[];
  error: string | null;
  catalog: ExerciseCatalog;
  history: CompletedWorkout[];
  startDisabled: boolean;
  onNew: () => void;
  onStart: (routine: Routine) => void;
  onEdit: (routine: Routine) => void;
  onDuplicate: (routine: Routine) => void;
  onDelete: (routine: Routine) => void;
}

export function RoutinesSection({
  routines,
  error,
  catalog,
  history,
  startDisabled,
  onNew,
  onStart,
  onEdit,
  onDuplicate,
  onDelete,
}: RoutinesSectionProps) {
  return (
    <section className="space-y-4">
      <SectionHeading
        index="01"
        subtitle="Saved workouts you can repeat in one tap"
        className="border-b border-line pb-3"
        action={
          <Button variant="ghost" size="sm" icon={<Plus />} onClick={onNew}>
            New routine
          </Button>
        }
      >
        Routines
      </SectionHeading>
      {error && <Alert tone="error">{error}</Alert>}
      {routines.length === 0 ? (
        <EmptyState size="sm">Build one with New routine (e.g. Push, Pull, Legs), or save a finished workout as a routine.</EmptyState>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {routines.map((routine) => (
            <RoutineCard
              key={routine.id}
              routine={routine}
              catalog={catalog}
              lastDoneAt={lastDoneAt(history, routine.id)}
              startDisabled={startDisabled}
              onStart={() => onStart(routine)}
              onEdit={() => onEdit(routine)}
              onDuplicate={() => onDuplicate(routine)}
              onDelete={() => onDelete(routine)}
            />
          ))}
        </div>
      )}
    </section>
  );
}
