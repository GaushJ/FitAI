"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { getErrorMessage } from "@/lib/errors";
import { useWorkoutsData } from "@/features/workouts/data/WorkoutsDataContext";
import type { ActiveWorkout, CompletedWorkout } from "@/features/workouts/domain/types";
import { completeWorkout, countSets } from "@/features/workouts/domain/workoutFactory";
import { WORKOUT_ROUTES } from "@/features/workouts/routes";

export const NOTHING_TICKED_MESSAGE = "Tick at least one set to save this workout.";

/**
 * The Finish button's flow: refuse when nothing is ticked, confirm when some sets
 * are unticked, then save to history and open the summary.
 */
export function useFinishWorkout(workout: ActiveWorkout | null, history: CompletedWorkout[]) {
  const router = useRouter();
  const { history: repository, activeWorkout } = useWorkoutsData();
  const [confirming, setConfirming] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const untickedCount = workout ? countSets(workout, false) : 0;

  const finish = async () => {
    if (!workout) return;
    setConfirming(false);
    setSaving(true);
    try {
      // When editing a past workout, it mustn't count as its own previous best.
      const earlier = history.filter((w) => w.id !== workout.id);
      const completed = completeWorkout(workout, earlier, new Date());
      await repository.add(completed);
      // Navigate before clearing so the logger doesn't flash its "no workout" state.
      router.push(WORKOUT_ROUTES.summary(completed.id));
      activeWorkout.clear();
    } catch (err) {
      setMessage(getErrorMessage(err, "Couldn't save this workout. Your sets are still here; try again."));
      setSaving(false);
    }
  };

  const requestFinish = () => {
    if (!workout) return;
    if (countSets(workout, true) === 0) return setMessage(NOTHING_TICKED_MESSAGE);
    setMessage(null);
    if (untickedCount > 0) setConfirming(true);
    else void finish();
  };

  return {
    requestFinish,
    finish,
    confirming,
    cancelConfirm: () => setConfirming(false),
    untickedCount,
    saving,
    message,
    dismissMessage: () => setMessage(null),
  };
}
