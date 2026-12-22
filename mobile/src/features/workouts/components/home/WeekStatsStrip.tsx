import { Text, View } from "react-native";
import { Card } from "@/components/ui";
import { StatCell } from "@/features/workouts/components/shared/StatCell";
import { formatNumber } from "@/features/workouts/domain/format";
import type { PeriodStats } from "@/features/workouts/domain/metrics";

/** "This week" totals in one card, three compact cells in a row. No chart on purpose. */
export function WeekStatsStrip({ stats }: { stats: PeriodStats }) {
  return (
    <View accessibilityLabel="This week">
      <Text className="mb-2 font-mono text-xs uppercase tracking-widest text-ink-muted">{"// "}This week</Text>
      <Card padding="none" className="flex-row">
        <StatCell label="Workouts" value={String(stats.workouts)} className="p-4" />
        <StatCell label="Sets" value={String(stats.sets)} className="border-l border-line p-4" />
        <StatCell label="Volume" value={formatNumber(stats.volumeKg)} unit="kg" className="border-l border-line p-4" />
      </Card>
    </View>
  );
}
