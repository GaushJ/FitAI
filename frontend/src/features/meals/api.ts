import { request } from "@/lib/api/client";
import type { LabelLogItem, LabelLogResult, ReadLabelsResult, TrackMealResult } from "@/features/meals/types";

export function trackMeal(text: string) {
  const form = new FormData();
  form.append("text", text);
  return request<TrackMealResult>("/api/track-meal", {
    method: "POST",
    form,
    llmKeys: true,
    errorMessage: "Macro parsing failed",
  });
}

export function transcribeAudio(audio: Blob) {
  const form = new FormData();
  form.append("file", audio, "recording.webm");
  return request<{ transcript: string }>("/api/transcribe", {
    method: "POST",
    form,
    llmKeys: true,
    errorMessage: "Transcription failed",
  });
}

/** Reads nutrition labels from photos. The server keeps neither the photos nor the values. */
export function readLabels(images: File[]) {
  const form = new FormData();
  images.forEach((image) => form.append("images", image));
  return request<ReadLabelsResult>("/api/ingredients/read-labels", {
    method: "POST",
    form,
    llmKeys: true,
    errorMessage: "Label scan failed.",
  });
}

/** Logs scanned label items as one meal, using the amount eaten of each. */
export const logLabelItems = (items: LabelLogItem[]) =>
  request<LabelLogResult>("/api/log-label-items", {
    method: "POST",
    json: { items },
    errorMessage: "Couldn't log the scanned items.",
  });

export const deleteMeal = (mealId: number) =>
  request(`/api/meals/${mealId}`, { method: "DELETE", errorMessage: "Delete failed" });

export const updateIngredient = (
  mealId: number,
  index: number,
  values: {
    weight_g: number;
    calories_per_100g: number;
    protein_per_100g: number;
    carbs_per_100g: number;
    fat_per_100g: number;
  },
) =>
  request(`/api/meals/${mealId}/ingredients/${index}`, {
    method: "PATCH",
    json: values,
    errorMessage: "Update failed",
  });
