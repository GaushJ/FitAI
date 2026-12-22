import { useMemo, useState } from "react";
import { Alert, Pressable, Text, TextInput, View } from "react-native";
import { Minus, MoreVertical, Plus } from "lucide-react-native";
import { Badge, Card, IconButton } from "@/components/ui";
import { SET_COLUMN_WIDTH, SetRow } from "@/features/workouts/components/logger/SetRow";
import { ExerciseThumb } from "@/features/workouts/components/shared/ExerciseThumb";
import { formatClock, formatSetList } from "@/features/workouts/domain/format";
import { LOG_TYPE_COLUMNS } from "@/features/workouts/domain/logTypes";
import { liveRecordSetIds, type ExerciseBests } from "@/features/workouts/domain/records";
import type { Exercise, LoggedSet, WorkoutExercise, WorkoutSet } from "@/features/workouts/domain/types";
import type { SetEntry } from "@/features/workouts/hooks/useSetEntry";
import type { WorkoutLogger } from "@/features/workouts/hooks/useWorkoutLogger";
import { colors } from "@/theme/colors";

const REST_STEP_SECONDS = 15;

interface ExerciseCardProps {
  entry: WorkoutExercise;
  exercise: Exercise;
  previousSets: LoggedSet[];
  bests: ExerciseBests | null;
  isFirst: boolean;
  isLast: boolean;
  logger: WorkoutLogger;
  setEntry: SetEntry;
  onShowDetail: () => void;
  onReplace: () => void;
}

/** Warm-ups show "W"; only normal and other tagged sets are counted 1, 2, 3… */
function setNumbers(sets: WorkoutSet[]): number[] {
  let count = 0;
  return sets.map((s) => (s.tag === "warmup" ? 0 : ++count));
}

/** One exercise in the logger: header, set table and "+ Add set" (web's ExerciseCard, compacted). */
export function ExerciseCard({ entry, exercise, previousSets, bests, isFirst, isLast, logger, setEntry, onShowDetail, onReplace }: ExerciseCardProps) {
  const [noteOpen, setNoteOpen] = useState(entry.note !== "");
  const [restOpen, setRestOpen] = useState(false);
  const recordSetIds = useMemo(() => liveRecordSetIds(entry.sets, entry.logType, bests), [entry.sets, entry.logType, bests]);
  const numbers = setNumbers(entry.sets);
  const lastText = previousSets.length ? `Last: ${formatSetList(previousSets.map((s) => s.values), entry.logType)}` : "New exercise";

  const openOptions = () =>
    Alert.alert(exercise.name, undefined, [
      { text: "Replace exercise", onPress: onReplace },
      ...(isFirst ? [] : [{ text: "Move up", onPress: () => logger.moveExercise(entry.id, -1) }]),
      ...(isLast ? [] : [{ text: "Move down", onPress: () => logger.moveExercise(entry.id, 1) }]),
      { text: noteOpen ? "Hide note" : "Add note", onPress: () => setNoteOpen((o) => !o) },
      { text: `Rest timer (${formatClock(entry.restSeconds)})`, onPress: () => setRestOpen((o) => !o) },
      { text: "Remove exercise", style: "destructive", onPress: () => logger.removeExercise(entry.id) },
      { text: "Cancel", style: "cancel" },
    ]);

  return (
    <Card padding="none">
      <View className="flex-row items-start justify-between gap-2 border-b border-line p-4">
        <Pressable accessibilityRole="button" accessibilityLabel={`About ${exercise.name}`} onPress={onShowDetail} className="min-w-0 flex-1 flex-row items-center gap-3">
          <ExerciseThumb exercise={exercise} size="lg" />
          <View className="min-w-0 flex-1 gap-1">
            <Text className="font-display-semibold text-lg uppercase leading-tight text-ink">{exercise.name}</Text>
            <Badge tone="muted">{exercise.primaryMuscle}</Badge>
            <Text numberOfLines={1} className="font-sans text-xs text-ink-muted">
              {exercise.equipment} · {lastText}
            </Text>
          </View>
        </Pressable>
        <IconButton label="Exercise options" icon={MoreVertical} size="lg" onPress={openOptions} />
      </View>

      {noteOpen ? (
        <View className="border-b border-line p-3">
          <TextInput
            accessibilityLabel={`Note for ${exercise.name}`}
            value={entry.note}
            multiline
            placeholder="Seat height 4, slow negatives…"
            placeholderTextColor={colors.inkSubtle}
            onChangeText={(note) => logger.setExerciseNote(entry.id, note)}
            className="min-h-[56px] border border-line-strong bg-surface-low px-3 py-2 font-sans text-sm text-ink"
          />
        </View>
      ) : null}

      {restOpen ? (
        <View className="flex-row items-center gap-3 border-b border-line bg-surface-low px-4 py-2">
          <Text className="flex-1 font-mono text-[11px] uppercase tracking-widest text-ink-muted">Rest after each set</Text>
          <IconButton label="15 seconds less" variant="outline" icon={Minus} onPress={() => logger.setRestSeconds(entry.id, entry.restSeconds - REST_STEP_SECONDS)} />
          <Text className="w-12 text-center font-mono-bold text-sm text-ink">{entry.restSeconds > 0 ? formatClock(entry.restSeconds) : "Off"}</Text>
          <IconButton label="15 seconds more" variant="outline" icon={Plus} onPress={() => logger.setRestSeconds(entry.id, entry.restSeconds + REST_STEP_SECONDS)} />
        </View>
      ) : null}

      <View className="flex-row items-center border-b border-line bg-surface-low px-3 py-2">
        <View style={{ width: SET_COLUMN_WIDTH.set }}>
          <Text className="text-center font-mono text-[11px] uppercase text-ink-muted">Set</Text>
        </View>
        <Text className="flex-1 px-2 font-mono text-[11px] uppercase text-ink-muted">Previous</Text>
        {LOG_TYPE_COLUMNS[entry.logType].map((column) => (
          <View key={column.field} style={{ width: SET_COLUMN_WIDTH.cell }}>
            <Text numberOfLines={1} className="text-center font-mono text-[11px] uppercase text-ink-muted">
              {column.label}
            </Text>
          </View>
        ))}
        <View style={{ width: SET_COLUMN_WIDTH.check }} />
      </View>

      <View>
        {entry.sets.map((set, index) => (
          <View key={set.id} className={index > 0 ? "border-t border-line" : ""}>
            <SetRow
              entry={entry}
              set={set}
              number={numbers[index]}
              previous={previousSets[index]?.values}
              isRecord={recordSetIds.has(set.id)}
              setEntry={setEntry}
              onSetTag={(tag) => logger.setSetTag(entry.id, set.id, tag)}
              onCopyPrevious={() => logger.copyPrefill(entry.id, set.id)}
              onToggle={() => logger.toggleSet(entry, set)}
              onRemove={() => logger.removeSet(entry.id, set.id)}
            />
          </View>
        ))}
      </View>

      <Pressable accessibilityRole="button" onPress={() => logger.addSet(entry)} className="items-center border-t border-line py-3 active:bg-surface-low">
        <Text className="font-mono-medium text-xs uppercase tracking-widest text-ink">+ Add set</Text>
      </Pressable>
    </Card>
  );
}
