"use client";

import { ExerciseResultRow } from "@/features/workouts/components/picker/ExerciseResultRow";
import type { ExerciseGroup } from "@/features/workouts/catalog/exerciseSearch";
import type { Exercise, LoggedSet } from "@/features/workouts/domain/types";

interface ExerciseResultListProps {
  groups: ExerciseGroup[];
  latestSets: Map<string, LoggedSet[]>;
  isSelected: (id: string) => boolean;
  onToggle: (id: string) => void;
  onShowDetail: (exercise: Exercise) => void;
}

/** Results under mono group labels ("RECENT", "CHEST", …). */
export function ExerciseResultList({ groups, latestSets, isSelected, onToggle, onShowDetail }: ExerciseResultListProps) {
  return (
    <div>
      {groups.map((group) => (
        <section key={group.key} aria-label={group.label}>
          <h4 className="border-y border-line bg-surface-low px-5 py-2 font-mono text-[11px] uppercase tracking-widest text-ink-muted">
            {group.label}
          </h4>
          <ul className="divide-y divide-line">
            {group.exercises.map((exercise) => (
              <ExerciseResultRow
                key={`${group.key}-${exercise.id}`}
                exercise={exercise}
                lastSets={latestSets.get(exercise.id)}
                selected={isSelected(exercise.id)}
                onToggle={() => onToggle(exercise.id)}
                onShowDetail={() => onShowDetail(exercise)}
              />
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
