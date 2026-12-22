import { Pressable, Text, View } from "react-native";
import { formatClock } from "@/features/workouts/domain/format";

interface RestPillProps {
  remainingSeconds: number;
  stepSeconds: number;
  onAdjust: (direction: -1 | 1) => void;
  onSkip: () => void;
}

/** M2's floating rest timer: `REST 1:28 · −15 · +15 · SKIP` (web shows a bar). */
export function RestPill({ remainingSeconds, stepSeconds, onAdjust, onSkip }: RestPillProps) {
  return (
    <View accessibilityRole="timer" className="flex-row items-center self-center rounded-full bg-ink px-4 py-1.5">
      <Text className="font-mono-bold text-xs uppercase tracking-wider text-white">REST {formatClock(remainingSeconds)}</Text>
      <Dot />
      <PillButton label={`−${stepSeconds}`} accessibilityLabel={`${stepSeconds} seconds less`} onPress={() => onAdjust(-1)} />
      <Dot />
      <PillButton label={`+${stepSeconds}`} accessibilityLabel={`${stepSeconds} seconds more`} onPress={() => onAdjust(1)} />
      <Dot />
      <PillButton label="SKIP" accessibilityLabel="Skip rest" onPress={onSkip} strong />
    </View>
  );
}

const Dot = () => <Text className="px-1 font-mono text-xs text-ink-subtle">·</Text>;

function PillButton({ label, accessibilityLabel, onPress, strong }: { label: string; accessibilityLabel: string; onPress: () => void; strong?: boolean }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={accessibilityLabel} onPress={onPress} hitSlop={8} className="px-1.5 py-1">
      <Text className={`font-mono text-xs uppercase ${strong ? "font-mono-bold text-primary-soft" : "text-white"}`}>{label}</Text>
    </Pressable>
  );
}
