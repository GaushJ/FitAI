import { Pressable, Text, View } from "react-native";
import { ChevronDown, Delete } from "lucide-react-native";
import type { FieldFormat } from "@/features/workouts/domain/logTypes";
import { STEP_BY_FORMAT } from "@/features/workouts/domain/setEntry";
import { colors } from "@/theme/colors";

const DIGIT_ROWS = [
  ["1", "2", "3"],
  ["4", "5", "6"],
  ["7", "8", "9"],
];

/** The key left of 0: a decimal point for kg/km, a colon for mm:ss, nothing for whole numbers. */
const EXTRA_KEY: Record<FieldFormat, string | null> = { decimal: ".", duration: ":", integer: null };

interface NumericKeypadProps {
  format: FieldFormat;
  onKey: (key: string) => void;
  onBackspace: () => void;
  onStep: (direction: -1 | 1) => void;
  onNext: () => void;
  onClose: () => void;
}

/**
 * M2's in-app number pad, docked at the bottom while a set cell is selected:
 * a `−2.5 | +2.5 | NEXT →` toolbar over a 3×4 keypad, so a whole set is entered
 * one-handed without the system keyboard covering the table.
 */
export function NumericKeypad({ format, onKey, onBackspace, onStep, onNext, onClose }: NumericKeypadProps) {
  const step = STEP_BY_FORMAT[format];
  const stepLabel = format === "duration" ? `${step}s` : String(step);
  const extra = EXTRA_KEY[format];

  return (
    <View className="border-t border-line bg-card">
      <View className="flex-row border-b border-line bg-surface-low">
        <ToolbarKey label="Hide keypad" onPress={onClose} className="w-14">
          <ChevronDown size={20} color={colors.ink} />
        </ToolbarKey>
        <ToolbarKey label={`Minus ${stepLabel}`} onPress={() => onStep(-1)}>
          <Text className="font-mono text-sm text-ink">−{stepLabel}</Text>
        </ToolbarKey>
        <ToolbarKey label={`Plus ${stepLabel}`} onPress={() => onStep(1)}>
          <Text className="font-mono text-sm text-ink">+{stepLabel}</Text>
        </ToolbarKey>
        <ToolbarKey label="Next" onPress={onNext} last>
          <Text className="font-mono-bold text-sm text-primary">NEXT →</Text>
        </ToolbarKey>
      </View>
      {DIGIT_ROWS.map((row) => (
        <View key={row[0]} className="flex-row">
          {row.map((digit, i) => (
            <Key key={digit} label={digit} onPress={() => onKey(digit)} last={i === 2} />
          ))}
        </View>
      ))}
      <View className="flex-row">
        {extra ? <Key label={extra} onPress={() => onKey(extra)} /> : <View className="h-14 flex-1 border-r border-line" />}
        <Key label="0" onPress={() => onKey("0")} />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Backspace"
          onPress={onBackspace}
          className="h-14 flex-1 items-center justify-center active:bg-surface-container"
        >
          <Delete size={22} color={colors.ink} />
        </Pressable>
      </View>
    </View>
  );
}

function Key({ label, onPress, last }: { label: string; onPress: () => void; last?: boolean }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      className={`h-14 flex-1 items-center justify-center border-b border-line active:bg-surface-container ${last ? "" : "border-r"}`}
    >
      <Text className="font-mono-bold text-xl text-ink">{label}</Text>
    </Pressable>
  );
}

function ToolbarKey({
  label,
  onPress,
  last,
  className = "flex-1",
  children,
}: {
  label: string;
  onPress: () => void;
  last?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      className={`h-11 items-center justify-center active:bg-surface-container ${last ? "" : "border-r border-line"} ${className}`}
    >
      {children}
    </Pressable>
  );
}
