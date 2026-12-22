import { useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { BottomSheetTextInput } from "@gorhom/bottom-sheet";
import { Search, SlidersHorizontal } from "lucide-react-native";
import { Input } from "@/components/ui";
import { EQUIPMENT_FILTERS, MUSCLE_GROUPS } from "@/features/workouts/catalog/options";
import type { EquipmentFilter, MuscleGroup } from "@/features/workouts/domain/types";
import { colors } from "@/theme/colors";

interface PickerFiltersProps {
  totalCount: number;
  query: string;
  onQueryChange: (query: string) => void;
  muscleGroup: MuscleGroup | null;
  onMuscleGroupChange: (group: MuscleGroup | null) => void;
  equipment: ReadonlySet<EquipmentFilter>;
  onToggleEquipment: (id: EquipmentFilter) => void;
}

function Chip({ label, active, outline, onPress }: { label: string; active: boolean; outline?: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      onPress={onPress}
      className={`border px-3 py-1.5 ${active ? "border-ink bg-ink" : outline ? "border-line bg-card" : "border-line bg-surface-container"}`}
    >
      <Text className={`font-mono-medium text-[11px] uppercase tracking-wider ${active ? "text-white" : "text-ink-muted"}`}>{label}</Text>
    </Pressable>
  );
}

/**
 * Search, a sideways-scrolling row of muscle chips, and the equipment tags behind a
 * Filter button so the list keeps the room (mobile's allowed difference from web).
 */
export function PickerFilters({
  totalCount,
  query,
  onQueryChange,
  muscleGroup,
  onMuscleGroupChange,
  equipment,
  onToggleEquipment,
}: PickerFiltersProps) {
  const [equipmentOpen, setEquipmentOpen] = useState(equipment.size > 0);

  return (
    <View className="gap-3">
      <View className="flex-row items-center gap-2">
        <View className="flex-1 justify-center">
          <Input
            InputComponent={BottomSheetTextInput}
            accessibilityLabel="Search exercises"
            value={query}
            placeholder={`Search ${totalCount} exercises…`}
            onChangeText={onQueryChange}
            autoCorrect={false}
            className="pl-9"
          />
          <View pointerEvents="none" className="absolute left-3">
            <Search size={16} color={colors.inkMuted} />
          </View>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Equipment filter"
          accessibilityState={{ expanded: equipmentOpen }}
          onPress={() => setEquipmentOpen((open) => !open)}
          className={`h-11 w-11 items-center justify-center border ${equipment.size > 0 || equipmentOpen ? "border-ink bg-ink" : "border-line-strong bg-surface-low"}`}
        >
          <SlidersHorizontal size={18} color={equipment.size > 0 || equipmentOpen ? colors.white : colors.ink} />
        </Pressable>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerClassName="gap-1.5">
        <Chip label="All" active={muscleGroup === null} onPress={() => onMuscleGroupChange(null)} />
        {MUSCLE_GROUPS.map(({ id, label }) => (
          <Chip key={id} label={label} active={muscleGroup === id} onPress={() => onMuscleGroupChange(id)} />
        ))}
      </ScrollView>

      {equipmentOpen ? (
        <View accessibilityLabel="Equipment" className="flex-row flex-wrap items-center gap-1.5">
          {EQUIPMENT_FILTERS.map(({ id, label }) => (
            <Chip key={id} outline label={label} active={equipment.has(id)} onPress={() => onToggleEquipment(id)} />
          ))}
        </View>
      ) : null}
    </View>
  );
}
