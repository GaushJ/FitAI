import { useEffect, useState } from "react";
import { Pressable, Text, View } from "react-native";
import { Badge, SegmentedTabs } from "@/components/ui";
import type { ImagePhase } from "@/features/workouts/catalog/exerciseImages";
import { ExerciseImage, PlaceholderTile } from "@/features/workouts/components/shared/ExerciseThumb";
import { exerciseStats, type ExerciseStats } from "@/features/workouts/domain/exerciseStats";
import { formatDaysAgo, formatNumber, formatSetList } from "@/features/workouts/domain/format";
import type { CompletedWorkout, Exercise } from "@/features/workouts/domain/types";

const ALTERNATE_EVERY_MS = 1200;

const PHASE_TABS = [
  { id: "start" as const, label: "Start" },
  { id: "end" as const, label: "End" },
];

/**
 * Large 4:3 photo that flips start ↔ end to show the movement. Tapping the photo
 * or picking a phase stops the animation so the user can study that position.
 */
function ExercisePhotoViewer({ exercise }: { exercise: Exercise }) {
  const [phase, setPhase] = useState<ImagePhase>("start");
  const [autoPlay, setAutoPlay] = useState(true);
  const hasPhotos = exercise.imageId !== null;

  useEffect(() => {
    if (!autoPlay || !hasPhotos) return;
    const timer = setInterval(() => setPhase((p) => (p === "start" ? "end" : "start")), ALTERNATE_EVERY_MS);
    return () => clearInterval(timer);
  }, [autoPlay, hasPhotos]);

  const choose = (next: ImagePhase) => {
    setAutoPlay(false);
    setPhase(next);
  };

  return (
    <View className="gap-3">
      <Pressable
        accessibilityRole="imagebutton"
        accessibilityLabel="Switch between start and end position"
        disabled={!hasPhotos}
        onPress={() => choose(phase === "start" ? "end" : "start")}
        className="w-full overflow-hidden border border-ink bg-surface-container"
        style={{ aspectRatio: 4 / 3 }}
      >
        <ExerciseImage
          exercise={exercise}
          phase={phase}
          style={{ width: "100%", height: "100%" }}
          placeholder={<PlaceholderTile equipment={exercise.equipment} />}
        />
      </Pressable>
      {hasPhotos ? (
        <View className="items-center">
          <SegmentedTabs tabs={PHASE_TABS} value={phase} onChange={choose} />
        </View>
      ) : null}
    </View>
  );
}

/** M4 body: photo, muscles, how-to steps and the user's numbers (web's ExerciseDetail). */
export function ExerciseDetail({ exercise, history }: { exercise: Exercise; history: CompletedWorkout[] }) {
  const stats = exerciseStats(history, exercise.id);

  return (
    <View className="gap-5">
      <ExercisePhotoViewer exercise={exercise} />

      <View className="border-b border-line pb-4">
        <Text className="font-display text-3xl uppercase leading-tight tracking-tight text-ink">{exercise.name}</Text>
        <View className="mt-3 flex-row flex-wrap gap-1.5">
          <Badge tone="dark">{exercise.primaryMuscle}</Badge>
          {exercise.secondaryMuscles.map((muscle) => (
            <Badge key={muscle} tone="muted">
              {muscle}
            </Badge>
          ))}
          <Badge tone="muted">{exercise.equipment}</Badge>
        </View>
      </View>

      {exercise.instructions.length > 0 ? (
        <DetailSection title="How to do it">
          <View className="gap-2.5">
            {exercise.instructions.map((step, index) => (
              <View key={step} className="flex-row items-start gap-3">
                <Text className="pt-0.5 font-mono text-xs text-ink-muted">{String(index + 1).padStart(2, "0")}</Text>
                <Text className="flex-1 font-sans text-sm text-ink">{step}</Text>
              </View>
            ))}
          </View>
        </DetailSection>
      ) : null}

      {stats ? (
        <DetailSection title="Your stats">
          <StatsList stats={stats} logType={exercise.logType} />
        </DetailSection>
      ) : null}
    </View>
  );
}

function DetailSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View>
      <Text className="mb-3 font-mono text-xs uppercase tracking-widest text-ink-muted">{title}</Text>
      {children}
    </View>
  );
}

function StatsList({ stats, logType }: { stats: ExerciseStats; logType: Exercise["logType"] }) {
  const lastSets = stats.last.sets.map((s) => s.values);
  const rows = [
    stats.bests && { label: "Best", value: `${formatNumber(stats.bests.topSet.weightKg)} kg × ${stats.bests.topSet.reps}` },
    stats.bests && { label: "Est. 1RM", value: `${formatNumber(Math.round(stats.bests.e1rmKg))} kg` },
    { label: "Last", value: `${formatSetList(lastSets, logType)} · ${formatDaysAgo(stats.last.finishedAt, new Date())}` },
  ].filter((row): row is { label: string; value: string } => Boolean(row));

  return (
    <View>
      {rows.map(({ label, value }, index) => (
        <View key={label} className={`flex-row items-center justify-between gap-4 py-2 ${index > 0 ? "border-t border-line" : ""}`}>
          <Text className="font-mono text-xs uppercase text-ink-muted">{label}</Text>
          <Text className="flex-shrink text-right font-mono-bold text-xs uppercase text-ink">{value}</Text>
        </View>
      ))}
    </View>
  );
}
