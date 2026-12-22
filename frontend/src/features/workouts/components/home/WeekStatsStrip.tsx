import { Card } from "@/components/atoms/Card";
import { StatCell } from "@/features/workouts/components/shared/StatCell";
import { formatNumber } from "@/features/workouts/domain/format";
import type { PeriodStats } from "@/features/workouts/domain/metrics";

/** "This week" totals in one card. No chart on purpose. */
export function WeekStatsStrip({ stats }: { stats: PeriodStats }) {
  return (
    <section aria-label="This week">
      <p className="mb-2 font-mono text-xs uppercase tracking-widest text-ink-muted">{"// "}This week</p>
      <Card padding="none" className="grid grid-cols-1 divide-y divide-line sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        <StatCell label="Workouts" value={String(stats.workouts)} className="p-6" />
        <StatCell label="Sets" value={String(stats.sets)} className="p-6" />
        <StatCell label="Volume" value={formatNumber(stats.volumeKg)} unit="kg" className="p-6" />
      </Card>
    </section>
  );
}
