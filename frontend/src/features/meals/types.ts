import type { Ingredient, Macros } from "@/types/nutrition";

export interface MealLog {
  id: number;
  raw_transcript: string;
  date: string;
  macros: Macros;
  ingredients: Ingredient[];
}

export interface IngredientEditTarget {
  mealId: number;
  index: number;
  ingredient: Ingredient;
}

export interface TrackMealResult {
  id?: number;
  macros?: Macros;
  warning?: string;
}

export interface LabelMacros {
  calories_per_100g: number;
  protein_per_100g: number;
  carbs_per_100g: number;
  fat_per_100g: number;
}

/** One nutrition label as read from a photo (the photo itself is not kept). */
export interface ReadLabel {
  filename: string;
  name: string;
  brand: string;
  unit: "g" | "ml";
  macros: LabelMacros;
}

export interface ReadLabelsResult {
  labels: ReadLabel[];
  failed: Array<{ filename: string; error: string }>;
}

/** A read label waiting in the composer for the user to type how much they had. */
export interface ScannedLabel extends ReadLabel {
  key: string;
  amount: string;
}

export interface LabelLogItem extends LabelMacros {
  name: string;
  brand: string | null;
  unit: "g" | "ml";
  amount: number;
}

export interface LabelLogResult {
  meal_id: number;
  macros: Macros;
}

/** Editable per-100g values + weight, as strings for controlled inputs. */
export interface IngredientEditForm {
  weight_g: string;
  calories_per_100g: string;
  protein_per_100g: string;
  carbs_per_100g: string;
  fat_per_100g: string;
}
