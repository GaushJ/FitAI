import { Alert, Pressable, Text, View } from "react-native";
import { Swipeable } from "react-native-gesture-handler";
import { Check, Trash2 } from "lucide-react-native";
import { Badge } from "@/components/ui";
import { formatSet } from "@/features/workouts/domain/format";
import { LOG_TYPE_COLUMNS } from "@/features/workouts/domain/logTypes";
import { SET_TAG_LETTERS, SET_TAG_NAMES } from "@/features/workouts/domain/setTags";
import { canComplete } from "@/features/workouts/domain/sets";
import type { SetTag, SetValues, WorkoutExercise, WorkoutSet } from "@/features/workouts/domain/types";
import type { SetEntry } from "@/features/workouts/hooks/useSetEntry";
import { colors } from "@/theme/colors";

/** Column widths shared by the header and every row, so they line up. */
export const SET_COLUMN_WIDTH = { set: 40, cell: 64, check: 48 } as const;

const TAG_ORDER: SetTag[] = ["normal", "warmup", "drop", "failure"];

interface SetRowProps {
  entry: WorkoutExercise;
  set: WorkoutSet;
  /** 1-based number among the normal (non-warm-up) sets. */
  number: number;
  previous: SetValues | undefined;
  isRecord: boolean;
  setEntry: SetEntry;
  onSetTag: (tag: SetTag) => void;
  onCopyPrevious: () => void;
  onToggle: () => void;
  onRemove: () => void;
}

/**
 * One set: tag · previous · value cells · ✓. Tapping a value cell opens the number pad;
 * long-press the set number for its type, swipe left to delete (mobile conventions).
 */
export function SetRow({ entry, set, number, previous, isRecord, setEntry, onSetTag, onCopyPrevious, onToggle, onRemove }: SetRowProps) {
  const columns = LOG_TYPE_COLUMNS[entry.logType];
  const tickable = set.completed || canComplete(set, entry.logType);
  const tagLetter = set.tag === "normal" ? String(number).padStart(2, "0") : SET_TAG_LETTERS[set.tag];

  const chooseTag = () =>
    Alert.alert(`Set ${tagLetter}`, "Set type", [
      ...TAG_ORDER.map((tag) => ({ text: SET_TAG_NAMES[tag], onPress: () => onSetTag(tag) })),
      { text: "Delete set", style: "destructive" as const, onPress: onRemove },
      { text: "Cancel", style: "cancel" as const },
    ]);

  return (
    <Swipeable
      overshootRight={false}
      renderRightActions={() => (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Delete set"
          onPress={onRemove}
          className="w-20 items-center justify-center bg-primary"
        >
          <Trash2 size={18} color={colors.white} />
        </Pressable>
      )}
    >
      <View className={`flex-row items-center px-3 py-1.5 ${set.completed ? "bg-success-soft" : "bg-card"}`}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Set ${tagLetter}: ${SET_TAG_NAMES[set.tag]}. Long-press to change`}
          onLongPress={chooseTag}
          onPress={chooseTag}
          style={{ width: SET_COLUMN_WIDTH.set }}
          className="items-center"
        >
          <Text className={`px-1 font-mono-bold text-xs ${set.tag === "normal" ? (set.completed ? "text-success" : "text-ink") : "bg-ink text-white"}`}>
            {tagLetter}
          </Text>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Copy the previous numbers into this set"
          disabled={!previous}
          onPress={onCopyPrevious}
          className="min-w-0 flex-1 px-2"
        >
          <Text numberOfLines={1} className={`font-mono text-xs ${previous ? "text-ink-muted" : "text-ink-subtle"}`}>
            {previous ? formatSet(previous, entry.logType, "compact") : "—"}
          </Text>
          {isRecord ? (
            <View className="mt-0.5">
              <Badge tone="success">PR</Badge>
            </View>
          ) : null}
        </Pressable>

        {columns.map((column) => {
          const cell = setEntry.display(entry, set, column);
          return (
            <View key={column.field} style={{ width: SET_COLUMN_WIDTH.cell }} className="px-1">
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`${column.label}, set ${tagLetter}`}
                accessibilityValue={{ text: cell.text || "empty" }}
                onPress={() => setEntry.toggle({ entryId: entry.id, setId: set.id, field: column.field })}
                className={`h-11 items-center justify-center bg-card ${cell.isActive ? "border-2 border-primary" : "border border-line"}`}
              >
                <Text className={`font-mono-bold text-sm ${cell.isPrefill ? "text-ink-subtle" : "text-ink"}`}>
                  {cell.text || (cell.isActive ? "_" : "")}
                </Text>
              </Pressable>
            </View>
          );
        })}

        <View style={{ width: SET_COLUMN_WIDTH.check }} className="items-end">
          <Pressable
            accessibilityRole="checkbox"
            accessibilityState={{ checked: set.completed, disabled: !tickable }}
            accessibilityLabel={set.completed ? "Mark set not done" : "Mark set done"}
            disabled={!tickable}
            onPress={onToggle}
            className={`h-11 w-11 items-center justify-center ${
              set.completed ? "bg-success" : "border border-line bg-surface-high"
            } ${tickable ? "" : "opacity-40"}`}
          >
            <Check size={20} color={set.completed ? colors.white : colors.inkMuted} />
          </Pressable>
        </View>
      </View>
    </Swipeable>
  );
}
