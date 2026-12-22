import { Text, View } from "react-native";
import { Play, Target } from "lucide-react-native";
import { Button, Modal } from "@/components/ui";
import type { ExerciseCatalog } from "@/features/workouts/catalog/exerciseCatalog";
import { formatNumber, formatSet, formatShortDay } from "@/features/workouts/domain/format";
import { LOADED_LOG_TYPES } from "@/features/workouts/domain/logTypes";
import type { LogType } from "@/features/workouts/domain/types";
import { targetChangePercent, type ExerciseTarget, type RoutineTarget, type TargetSet } from "@/features/overload/domain/overloadTarget";
import type { OverloadMode } from "@/features/overload/domain/settings";

interface TodaysTargetSheetProps {
  target: RoutineTarget;
  mode: OverloadMode;
  stepKg: number;
  catalog: ExerciseCatalog;
  /** Starting would replace a workout that's still in progress, so it waits for it. */
  workoutInProgress: boolean;
  onStart: () => void;
  onClose: () => void;
}

const kg = (value: number) => formatNumber(Math.round(value * 10) / 10);

/** Opened from a workout-day reminder: last session's volume, today's target and every set to hit. */
export function TodaysTargetSheet({ target, mode, stepKg, catalog, workoutInProgress, onStart, onClose }: TodaysTargetSheetProps) {
  const { routine } = target;
  const firstTime = target.exercises.length === 0;
  const rule =
    mode === "weight"
      ? `Last ${routine.name} with +${formatNumber(stepKg)} kg on every working set, same reps.`
      : `Last ${routine.name} plus one set per exercise, at its last set’s weight and reps.`;

  return (
    <Modal
      icon={Target}
      title="Today's target"
      subtitle={`${routine.name}${target.lastDoneAt ? ` · last done ${formatShortDay(target.lastDoneAt)}` : ""}`}
      onClose={onClose}
      footer={
        <View className="gap-2">
          <Button size="lg" fullWidth icon={Play} disabled={workoutInProgress} onPress={onStart}>
            {firstTime ? `Start ${routine.name}` : `Start ${routine.name} with these targets`}
          </Button>
          <Button variant="ghost" fullWidth onPress={onClose}>
            Not today
          </Button>
          {workoutInProgress ? (
            <Text className="text-center font-sans text-xs text-ink-muted">Finish or discard the workout in progress first.</Text>
          ) : null}
        </View>
      }
    >
      {firstTime ? (
        <Text className="font-sans text-base text-ink-muted">
          No {routine.name} logged yet, so there&apos;s nothing to beat. Log it today to set your baseline.
        </Text>
      ) : (
        <View className="gap-4">
          <Text className="font-sans text-sm text-ink-muted">{rule}</Text>
          <View className="flex-row border border-line">
            <Stat label="Last time" value={kg(target.lastVolumeKg)} unit="kg" />
            <Stat label="Today" value={kg(target.targetVolumeKg)} unit="kg" highlight divider />
            <Stat label="Change" value={`+${targetChangePercent(target)}%`} divider />
          </View>
          <View>
            {target.exercises.map((exercise) => (
              <ExerciseTargetRow key={exercise.exerciseId} exercise={exercise} name={catalog.get(exercise.exerciseId)?.name ?? "Unknown exercise"} />
            ))}
          </View>
          <Text className="font-sans text-xs text-ink-muted">Red = what changed since last time. Warm-up sets stay as they were.</Text>
        </View>
      )}
    </Modal>
  );
}

interface StatProps {
  label: string;
  value: string;
  unit?: string;
  highlight?: boolean;
  /** A rule on the left, between stats. */
  divider?: boolean;
}

function Stat({ label, value, unit, highlight, divider }: StatProps) {
  return (
    <View className={`flex-1 px-3 py-3 ${divider ? "border-l border-line" : ""} ${highlight ? "bg-primary-soft/40" : ""}`}>
      <Text className={`font-mono text-[11px] uppercase tracking-widest ${highlight ? "text-primary" : "text-ink-muted"}`}>{label}</Text>
      <Text className={`mt-1 font-display-bold text-2xl ${highlight ? "text-primary" : "text-ink"}`}>
        {value}
        {unit ? <Text className="font-mono text-xs"> {unit.toUpperCase()}</Text> : null}
      </Text>
    </View>
  );
}

function ExerciseTargetRow({ exercise, name }: { exercise: ExerciseTarget; name: string }) {
  return (
    <View className="gap-2 border-b border-line py-3">
      <View className="flex-row items-baseline justify-between gap-2">
        <Text className="flex-1 font-sans-semibold text-base text-ink" numberOfLines={1}>
          {name}
        </Text>
        <Text className="font-mono text-xs text-ink-muted">
          {kg(exercise.lastVolumeKg)} → <Text className="font-mono-bold text-primary">{kg(exercise.targetVolumeKg)} kg</Text>
        </Text>
      </View>
      <View className="flex-row flex-wrap border-l border-t border-line bg-surface-low">
        {exercise.sets.map((set, index) => (
          <SetCell key={index} set={set} index={index} logType={exercise.logType} />
        ))}
      </View>
    </View>
  );
}

function SetCell({ set, index, logType }: { set: TargetSet; index: number; logType: LogType }) {
  const added = set.change === "added";
  const label = `Set ${index + 1}${added ? " · new" : set.tag === "warmup" ? " · warm-up" : ""}`;
  return (
    <View className={`w-1/3 border-b border-r border-line px-2 py-1.5 ${added ? "bg-primary-soft/40" : ""}`}>
      <Text className={`font-mono text-[10px] uppercase tracking-wider ${added ? "text-primary" : "text-ink-muted"}`}>{label}</Text>
      {LOADED_LOG_TYPES.has(logType) && (set.values.weightKg ?? 0) > 0 ? (
        <Text className="mt-0.5 font-mono-bold text-xs text-ink" numberOfLines={1}>
          <Text className={set.change === "weight" ? "text-primary" : ""}>{formatNumber(set.values.weightKg ?? 0)} kg</Text> × {set.values.reps ?? 0}
        </Text>
      ) : (
        <Text className="mt-0.5 font-mono-bold text-xs text-ink" numberOfLines={1}>
          {formatSet(set.values, logType)}
        </Text>
      )}
    </View>
  );
}
