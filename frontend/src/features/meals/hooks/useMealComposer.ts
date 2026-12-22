"use client";

import { useState, type FormEvent } from "react";
import type { Notifier } from "@/hooks/useFeedback";
import { getErrorMessage } from "@/lib/errors";
import { pluralize } from "@/lib/nutrition";
import { logLabelItems, readLabels, trackMeal, transcribeAudio } from "@/features/meals/api";
import { useAudioRecorder } from "@/features/meals/hooks/useAudioRecorder";
import type { ScannedLabel } from "@/features/meals/types";

interface UseMealComposerOptions {
  notify: Notifier;
  /** Called after a meal is logged, with the new meal's id when the API returns one. */
  onMealLogged: (mealId?: number) => Promise<void> | void;
}

let labelKey = 0;

const amountOf = (label: ScannedLabel) => Number(label.amount) || 0;

/** State and actions behind the "Log a meal" box: typed text, voice and label scanning. */
export function useMealComposer({ notify, onMealLogged }: UseMealComposerOptions) {
  const [text, setText] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [labels, setLabels] = useState<ScannedLabel[]>([]);
  const [unreadLabels, setUnreadLabels] = useState<string[]>([]);
  const [isLoggingLabels, setIsLoggingLabels] = useState(false);

  const transcribe = async (audio: Blob) => {
    setIsProcessing(true);
    notify.clear();
    try {
      const { transcript } = await transcribeAudio(audio);
      setText(transcript);
      notify.success("Transcribed! Review and edit below, then tap send.");
    } catch (err) {
      notify.error(getErrorMessage(err, "Network error while transcribing."));
    } finally {
      setIsProcessing(false);
    }
  };

  const recorder = useAudioRecorder({ onRecorded: transcribe, onError: notify.error });

  const startRecording = () => {
    notify.clear();
    return recorder.start();
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const query = text.trim();
    if (!query) return;
    setIsProcessing(true);
    notify.clear();
    try {
      const result = await trackMeal(query);
      notify.success(`Meal logged! ${Math.round(result.macros?.calories ?? 0)} kcal tracked.`);
      if (result.warning) notify.error(`⚠️ ${result.warning}`);
      setText("");
      await onMealLogged(result.id);
    } catch (err) {
      notify.error(getErrorMessage(err, "Network error while processing meal."));
    } finally {
      setIsProcessing(false);
    }
  };

  // Photos are only read, never kept: the read values wait here until the user types
  // how much of each they had and logs them, or discards them.
  const scan = async (files: File[]) => {
    if (files.length === 0) return;
    setIsScanning(true);
    notify.clear();
    try {
      const { labels: read = [], failed = [] } = await readLabels(files);
      setLabels((prev) => [
        ...prev,
        ...read.map((label) => ({ ...label, key: `label-${++labelKey}`, amount: "" })),
      ]);
      setUnreadLabels(failed.map((f) => f.filename || "photo"));
      if (read.length === 0) {
        notify.error("Couldn't read any of the scanned labels. Try clearer, well-lit photos.");
      }
    } catch (err) {
      notify.error(getErrorMessage(err, "Network error while scanning labels."));
    } finally {
      setIsScanning(false);
    }
  };

  const setLabelAmount = (key: string, amount: string) =>
    setLabels((prev) => prev.map((label) => (label.key === key ? { ...label, amount } : label)));

  const removeLabel = (key: string) => setLabels((prev) => prev.filter((label) => label.key !== key));

  const discardLabels = () => {
    setLabels([]);
    setUnreadLabels([]);
  };

  const labelsReady = labels.length > 0 && labels.every((label) => amountOf(label) > 0);

  const logLabels = async () => {
    if (!labelsReady) return;
    setIsLoggingLabels(true);
    notify.clear();
    try {
      const result = await logLabelItems(
        labels.map((label) => ({
          name: label.name,
          brand: label.brand || null,
          unit: label.unit,
          amount: amountOf(label),
          ...label.macros,
        })),
      );
      notify.success(
        `Logged ${pluralize(labels.length, "item")} from labels. ${Math.round(result.macros.calories)} kcal tracked.`,
      );
      discardLabels();
      await onMealLogged(result.meal_id);
    } catch (err) {
      notify.error(getErrorMessage(err, "Couldn't log the scanned items."));
    } finally {
      setIsLoggingLabels(false);
    }
  };

  return {
    text,
    setText,
    isProcessing,
    isScanning,
    isRecording: recorder.isRecording,
    elapsedSeconds: recorder.elapsedSeconds,
    startRecording,
    stopRecording: recorder.stop,
    submit,
    scan,
    labels,
    unreadLabels,
    labelsReady,
    isLoggingLabels,
    setLabelAmount,
    removeLabel,
    discardLabels,
    logLabels,
  };
}
