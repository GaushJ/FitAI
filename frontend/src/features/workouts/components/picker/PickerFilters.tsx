"use client";

import { Search } from "lucide-react";
import { Input } from "@/components/atoms/Input";
import { ToggleChip } from "@/components/atoms/ToggleChip";
import { EQUIPMENT_FILTERS, MUSCLE_GROUPS } from "@/features/workouts/catalog/options";
import type { EquipmentFilter, MuscleGroup } from "@/features/workouts/domain/types";

interface PickerFiltersProps {
  totalCount: number;
  query: string;
  onQueryChange: (query: string) => void;
  muscleGroup: MuscleGroup | null;
  onMuscleGroupChange: (group: MuscleGroup | null) => void;
  equipment: ReadonlySet<EquipmentFilter>;
  onToggleEquipment: (id: EquipmentFilter) => void;
}

/** Search box, single-select muscle chips and multi-select equipment tags. */
export function PickerFilters({
  totalCount,
  query,
  onQueryChange,
  muscleGroup,
  onMuscleGroupChange,
  equipment,
  onToggleEquipment,
}: PickerFiltersProps) {
  return (
    <div className="space-y-3">
      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-muted" />
        <Input
          type="search"
          autoFocus
          aria-label="Search exercises"
          value={query}
          placeholder={`Search ${totalCount} exercises… e.g. chest press, lat pulldown`}
          onChange={(e) => onQueryChange(e.target.value)}
          className="pl-9"
        />
      </div>

      <div role="group" aria-label="Muscle group" className="flex flex-wrap gap-1.5">
        <ToggleChip pressed={muscleGroup === null} onClick={() => onMuscleGroupChange(null)}>
          All
        </ToggleChip>
        {MUSCLE_GROUPS.map(({ id, label }) => (
          <ToggleChip key={id} pressed={muscleGroup === id} onClick={() => onMuscleGroupChange(id)}>
            {label}
          </ToggleChip>
        ))}
      </div>

      <div role="group" aria-label="Equipment" className="flex flex-wrap items-center gap-1.5">
        <span className="mr-1 font-mono text-[11px] uppercase tracking-wider text-ink-muted">Equip:</span>
        {EQUIPMENT_FILTERS.map(({ id, label }) => (
          <ToggleChip
            key={id}
            variant="outline"
            pressed={equipment.has(id)}
            onClick={() => onToggleEquipment(id)}
            className="px-2 py-0.5 text-[10px]"
          >
            {label}
          </ToggleChip>
        ))}
      </div>
    </div>
  );
}
