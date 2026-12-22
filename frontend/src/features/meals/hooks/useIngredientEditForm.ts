"use client";

import { useState } from "react";
import { getErrorMessage } from "@/lib/errors";
import { macroActual } from "@/lib/nutrition";
import type { Notice } from "@/types/notice";
import { updateIngredient } from "@/features/meals/api";
import type { IngredientEditForm, IngredientEditTarget } from "@/features/meals/types";

const toNumber = (value: string) => Number(value) || 0;

/** Remembers, per browser, whether the user prefers to type exact macros. */
const MANUAL_MODE_KEY = "meal_edit_manual_macros";

type MacroKey = "calories" | "protein" | "carbs" | "fat";
const MACRO_KEYS: MacroKey[] = ["calories", "protein", "carbs", "fat"];
const perHundredKey = (key: MacroKey) => `${key}_per_100g` as const;

const readManualMode = () => {
  try {
    return window.localStorage.getItem(MANUAL_MODE_KEY) === "1";
  } catch {
    return false;
  }
};

/** Rewrites the four macro fields from per-100g values to totals for `weight` grams, or back. */
function convertMacros(form: IngredientEditForm, toTotals: boolean): IngredientEditForm {
  const weight = toNumber(form.weight_g);
  if (weight <= 0) return form;
  const next = { ...form };
  for (const key of MACRO_KEYS) {
    const value = toNumber(form[perHundredKey(key)]);
    const converted = toTotals ? macroActual(value, weight) : Math.round(((value * 100) / weight) * 10) / 10;
    next[perHundredKey(key)] = String(converted);
  }
  return next;
}

/**
 * Form state for correcting an already-logged ingredient.
 *
 * By default the macro fields are per 100 g, so the totals follow the weight. With manual
 * mode on, the fields hold the totals for this portion and are saved exactly as typed:
 * changing the weight no longer changes them.
 */
export function useIngredientEditForm(target: IngredientEditTarget, onSaved: () => Promise<void> | void) {
  const { ingredient } = target;
  const [manual, setManualState] = useState(readManualMode);
  const [form, setForm] = useState<IngredientEditForm>(() => {
    const perHundred: IngredientEditForm = {
      weight_g: String(ingredient.weight_g ?? ""),
      calories_per_100g: String(ingredient.calories_per_100g ?? ""),
      protein_per_100g: String(ingredient.protein_per_100g ?? ""),
      carbs_per_100g: String(ingredient.carbs_per_100g ?? ""),
      fat_per_100g: String(ingredient.fat_per_100g ?? ""),
    };
    return manual ? convertMacros(perHundred, true) : perHundred;
  });
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<Notice | null>(null);

  const setField = (key: keyof IngredientEditForm, value: string) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const setManual = (next: boolean) => {
    if (next === manual) return;
    setManualState(next);
    setForm((prev) => convertMacros(prev, next));
    try {
      window.localStorage.setItem(MANUAL_MODE_KEY, next ? "1" : "0");
    } catch {
      // Storage unavailable (private mode): the choice just won't be remembered.
    }
  };

  const weight = toNumber(form.weight_g);
  const resulting = Object.fromEntries(
    MACRO_KEYS.map((key) => {
      const value = toNumber(form[perHundredKey(key)]);
      return [key, manual ? value : macroActual(value, weight)];
    }),
  ) as Record<MacroKey, number>;

  /** The per-100g values the backend stores; in manual mode they are derived from the totals. */
  const perHundredForSave = (key: MacroKey) => {
    const value = toNumber(form[perHundredKey(key)]);
    return manual ? (value * 100) / weight : value;
  };

  const save = async () => {
    if (manual && weight <= 0) {
      setNotice({ tone: "error", text: "Enter a weight above 0 g to save exact macros." });
      return;
    }
    setSaving(true);
    setNotice(null);
    try {
      await updateIngredient(target.mealId, target.index, {
        weight_g: weight,
        calories_per_100g: perHundredForSave("calories"),
        protein_per_100g: perHundredForSave("protein"),
        carbs_per_100g: perHundredForSave("carbs"),
        fat_per_100g: perHundredForSave("fat"),
      });
      await onSaved();
    } catch (err) {
      setNotice({ tone: "error", text: getErrorMessage(err, "Failed to update ingredient.") });
    } finally {
      setSaving(false);
    }
  };

  return { form, setField, manual, setManual, resulting, saving, notice, save };
}
