"use client";

import { useMemo, useState } from "react";
import type { ExerciseCatalog } from "@/features/workouts/catalog/exerciseCatalog";
import { filterExercises, groupExercises, rankExercises } from "@/features/workouts/catalog/exerciseSearch";
import type { EquipmentFilter, MuscleGroup } from "@/features/workouts/domain/types";

/** Search, filter and multi-select state for the exercise picker. */
export function useExercisePicker(catalog: ExerciseCatalog, recentIds: string[], multiSelect: boolean) {
  const [query, setQuery] = useState("");
  const [muscleGroup, setMuscleGroup] = useState<MuscleGroup | null>(null);
  const [equipment, setEquipment] = useState<ReadonlySet<EquipmentFilter>>(new Set());
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const groups = useMemo(() => {
    const matches = filterExercises(catalog.all, { query, muscleGroup, equipment });
    // "Recent" only makes sense for an unfiltered browse.
    const showRecent = !query.trim() && muscleGroup === null && equipment.size === 0;
    return groupExercises(rankExercises(matches, query), showRecent ? recentIds : []);
  }, [catalog, query, muscleGroup, equipment, recentIds]);

  const toggleEquipment = (id: EquipmentFilter) =>
    setEquipment((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const toggleSelected = (id: string) =>
    setSelectedIds((current) => {
      if (current.includes(id)) return current.filter((x) => x !== id);
      return multiSelect ? [...current, id] : [id];
    });

  return {
    query,
    setQuery,
    muscleGroup,
    setMuscleGroup,
    equipment,
    toggleEquipment,
    groups,
    hasResults: groups.length > 0,
    selectedIds,
    toggleSelected,
    isSelected: (id: string) => selectedIds.includes(id),
  };
}
