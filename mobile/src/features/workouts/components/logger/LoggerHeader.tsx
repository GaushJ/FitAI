import { useState } from "react";
import { Pressable, Text, TextInput, View } from "react-native";
import { ChevronDown } from "lucide-react-native";
import { Alert, Button, IconButton } from "@/components/ui";
import { ElapsedClock } from "@/features/workouts/components/shared/ElapsedClock";
import { colors } from "@/theme/colors";

interface LoggerHeaderProps {
  name: string;
  note: string;
  startedAt: string;
  finishing: boolean;
  /** Inline message under the bar, e.g. "Tick at least one set…". */
  message: string | null;
  onMinimise: () => void;
  onRename: (name: string) => void;
  onNoteChange: (note: string) => void;
  onFinish: () => void;
  onDismissMessage: () => void;
}

/** M2's top bar: ⌄ minimise · editable name over the timer · FINISH, plus the workout note. */
export function LoggerHeader({ name, note, startedAt, finishing, message, onMinimise, onRename, onNoteChange, onFinish, onDismissMessage }: LoggerHeaderProps) {
  const [noteOpen, setNoteOpen] = useState(note !== "");

  return (
    <View className="gap-2 border-b border-line bg-surface px-2 pb-2">
      <View className="flex-row items-center justify-between gap-2">
        <IconButton label="Minimise workout" icon={ChevronDown} size="lg" onPress={onMinimise} />
        <View className="min-w-0 flex-1 items-center">
          <TextInput
            accessibilityLabel="Workout name"
            value={name}
            onChangeText={onRename}
            textAlign="center"
            className="w-full p-0 font-display-semibold text-xl uppercase text-ink"
          />
          <ElapsedClock startedAt={startedAt} className="font-mono text-xs text-ink-muted" />
        </View>
        <Button size="sm" loading={finishing} onPress={onFinish}>
          Finish
        </Button>
      </View>

      {noteOpen ? (
        <TextInput
          autoFocus={note === ""}
          accessibilityLabel="Workout note"
          value={note}
          multiline
          placeholder="How did it feel?"
          placeholderTextColor={colors.inkSubtle}
          onChangeText={onNoteChange}
          className="mx-2 min-h-[48px] border border-line-strong bg-surface-low px-3 py-2 font-sans text-sm text-ink"
        />
      ) : (
        <Pressable accessibilityRole="button" onPress={() => setNoteOpen(true)} className="items-center">
          <Text className="font-sans text-sm text-ink-muted">Add note</Text>
        </Pressable>
      )}

      {message ? (
        <View className="mx-2">
          <Alert tone="warning" onDismiss={onDismissMessage}>
            {message}
          </Alert>
        </View>
      ) : null}
    </View>
  );
}
