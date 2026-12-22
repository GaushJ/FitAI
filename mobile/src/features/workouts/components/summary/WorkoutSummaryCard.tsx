import { Text, View } from "react-native";
import { Watch } from "lucide-react-native";
import { Badge, Card } from "@/components/ui";
import type { ExerciseCatalog } from "@/features/workouts/catalog/exerciseCatalog";
import { ExerciseThumb } from "@/features/workouts/components/shared/ExerciseThumb";
import { StatCell } from "@/features/workouts/components/shared/StatCell";
import { RecordsBox } from "@/features/workouts/components/summary/RecordsBox";
import { formatClock, formatNumber, formatSet, secondsBetween } from "@/features/workouts/domain/format";
import { workoutSetCount, workoutVolume } from "@/features/workouts/domain/metrics";
import type { CompletedWorkout } from "@/features/workouts/domain/types";

/** Shown if a logged exercise is no longer in the catalog. */
const UNKNOWN_EXERCISE = { name: "Unknown exercise", imageId: null, equipment: "" };

interface WorkoutSummaryBodyProps {
  workout: CompletedWorkout;
  catalog: ExerciseCatalog;
  /** Mono kicker, e.g. "Workout complete" or "May 14 · 54 min". */
  eyebrow: string;
}

/** A finished workout at a glance: title, stats, PRs and each exercise's sets (web's WorkoutSummaryCard body). */
export function WorkoutSummaryBody({ workout, catalog, eyebrow }: WorkoutSummaryBodyProps) {
  const prExerciseIds = new Set(workout.records.map((r) => r.exerciseId));

  return (
    <View className="gap-5">
      <View className="border-b border-ink pb-4">
        <Text className="font-mono-medium text-xs uppercase tracking-widest text-primary">
          {"// "}
          {eyebrow}
        </Text>
        <Text className="mt-2 font-display text-4xl uppercase leading-tight tracking-tight text-ink">{workout.name}</Text>
        {workout.note ? <Text className="mt-2 font-sans text-sm text-ink-muted">{workout.note}</Text> : null}
        {workout.source === "watch" ? (
          <View className="mt-3">
            <Badge tone="muted" icon={Watch}>
              Logged on watch
            </Badge>
          </View>
        ) : null}
      </View>

      <View className="flex-row border-b border-line pb-5">
        <StatCell label="Duration" value={formatClock(secondsBetween(workout.startedAt, workout.finishedAt))} />
        <StatCell label="Sets" value={String(workoutSetCount(workout))} className="border-l border-line pl-3" />
        <StatCell label="Volume" value={formatNumber(workoutVolume(workout))} unit="kg" className="border-l border-line pl-3" />
      </View>

      {workout.caloriesKcal !== undefined || workout.heartRate ? (
        <View className="flex-row border-b border-line pb-5">
          <StatCell
            label="Calories"
            value={workout.caloriesKcal !== undefined ? formatNumber(Math.round(workout.caloriesKcal)) : "—"}
            unit="kcal"
          />
          <StatCell label="Avg HR" value={workout.heartRate ? String(workout.heartRate.avgBpm) : "—"} unit="bpm" className="border-l border-line pl-3" />
          <StatCell label="Max HR" value={workout.heartRate ? String(workout.heartRate.maxBpm) : "—"} unit="bpm" className="border-l border-line pl-3" />
        </View>
      ) : null}

      <RecordsBox records={workout.records} catalog={catalog} />

      <View>
        <View className="mb-2 flex-row justify-between">
          <Text className="font-mono text-xs uppercase tracking-widest text-ink-muted">{"// "}Exercise log</Text>
          <Text className="font-mono text-xs uppercase tracking-widest text-ink-muted">
            {String(workout.exercises.length).padStart(2, "0")} movements
          </Text>
        </View>
        <View className="border-t border-ink">
          {workout.exercises.map((entry, index) => {
            const exercise = catalog.get(entry.exerciseId) ?? UNKNOWN_EXERCISE;
            return (
              <View key={`${entry.exerciseId}-${index}`} className="flex-row items-center gap-3 border-b border-line py-2.5">
                <ExerciseThumb exercise={exercise} size="sm" />
                <View className="min-w-0 flex-1">
                  <Text numberOfLines={1} className="font-sans-semibold text-ink">
                    {exercise.name}
                  </Text>
                  <Text numberOfLines={2} className="font-mono text-xs text-ink-muted">
                    {entry.sets.map((s) => formatSet(s.values, entry.logType, "compact")).join(" · ")}
                  </Text>
                </View>
                {prExerciseIds.has(entry.exerciseId) ? (
                  <Badge tone="success">PR</Badge>
                ) : (
                  <Text className="font-mono text-xs text-ink-muted">{String(index + 1).padStart(2, "0")}</Text>
                )}
              </View>
            );
          })}
        </View>
      </View>
    </View>
  );
}

/** The raised card around the body, with the screen's buttons underneath (M5). */
export function WorkoutSummaryCard({ actions, ...body }: WorkoutSummaryBodyProps & { actions: React.ReactNode }) {
  return (
    <Card tone="raised" className="gap-6">
      <WorkoutSummaryBody {...body} />
      <View className="gap-2">{actions}</View>
    </Card>
  );
}
