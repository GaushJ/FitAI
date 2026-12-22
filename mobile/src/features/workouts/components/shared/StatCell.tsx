import { Text, View } from "react-native";

// Mirrors frontend/src/features/workouts/components/shared/StatCell.tsx.
interface StatCellProps {
  label: string;
  value: string;
  unit?: string;
  className?: string;
}

/** Mono label over a big Oswald number, e.g. VOLUME 14,820 KG. */
export function StatCell({ label, value, unit, className = "" }: StatCellProps) {
  return (
    <View className={`min-w-0 flex-1 ${className}`}>
      <Text numberOfLines={1} className="font-mono text-[11px] uppercase tracking-widest text-ink-muted">
        {label}
      </Text>
      <View className="mt-1.5 flex-row items-baseline gap-1">
        <Text numberOfLines={1} adjustsFontSizeToFit className="font-display text-3xl leading-none text-ink">
          {value}
        </Text>
        {unit ? <Text className="font-mono-bold text-xs uppercase text-ink-muted">{unit}</Text> : null}
      </View>
    </View>
  );
}
