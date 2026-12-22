"use client";

import { Check, Pencil } from "lucide-react";
import { Button } from "@/components/atoms/Button";
import { InlineNotice } from "@/components/atoms/InlineNotice";
import { Input } from "@/components/atoms/Input";
import { Switch } from "@/components/atoms/Switch";
import { FormField } from "@/components/molecules/FormField";
import { MacroInline } from "@/components/molecules/MacroInline";
import { Modal } from "@/components/organisms/Modal";
import { MACRO_TEXT } from "@/lib/macroStyles";
import { useIngredientEditForm } from "@/features/meals/hooks/useIngredientEditForm";
import type { IngredientEditForm, IngredientEditTarget } from "@/features/meals/types";

const MACRO_FIELDS: Array<{ key: keyof IngredientEditForm; name: string; tone: string }> = [
  { key: "calories_per_100g", name: "Kcal", tone: MACRO_TEXT.calories },
  { key: "protein_per_100g", name: "Protein (g)", tone: MACRO_TEXT.protein },
  { key: "carbs_per_100g", name: "Carbs (g)", tone: MACRO_TEXT.carbs },
  { key: "fat_per_100g", name: "Fat (g)", tone: MACRO_TEXT.fat },
];

interface IngredientEditModalProps {
  target: IngredientEditTarget;
  onClose: () => void;
  onSaved: () => Promise<void> | void;
}

/** Corrects one logged ingredient's weight / macros and previews the resulting totals; macros are per 100 g or, with the switch on, exact totals. */
export function IngredientEditModal({ target, onClose, onSaved }: IngredientEditModalProps) {
  const { form, setField, manual, setManual, resulting, saving, notice, save } = useIngredientEditForm(target, onSaved);

  return (
    <Modal
      size="sm"
      title="Edit ingredient"
      icon={<Pencil />}
      subtitle={<span className="capitalize">{target.ingredient.name}</span>}
      onClose={onClose}
      bodyClassName="space-y-4"
    >
      <Switch
        checked={manual}
        onChange={setManual}
        label="Use my numbers as entered"
        description={
          manual
            ? "Macros are the totals for this portion. Changing the weight won't change them."
            : "Macros are per 100 g and adjust automatically to the weight."
        }
        className="border border-line bg-surface-low p-3"
      />

      <FormField label="Weight (g)">
        <Input type="number" min={0} value={form.weight_g} onChange={(e) => setField("weight_g", e.target.value)} />
      </FormField>

      <div className="grid grid-cols-2 gap-3">
        {MACRO_FIELDS.map(({ key, name, tone }) => (
          <FormField key={key} label={manual ? `${name} · total` : `${name} / 100g`} labelClassName={tone}>
            <Input type="number" min={0} value={form[key]} onChange={(e) => setField(key, e.target.value)} />
          </FormField>
        ))}
      </div>

      <div className="border border-line bg-surface-low p-3">
        <p className="mb-1.5 font-mono text-[10px] uppercase tracking-widest text-ink-muted">
          Resulting macros for this ingredient
        </p>
        <MacroInline macros={resulting} />
      </div>

      {notice && <InlineNotice notice={notice} />}

      <div className="flex gap-3 pt-1">
        <Button variant="outline" className="flex-1" onClick={onClose}>
          Cancel
        </Button>
        <Button className="flex-1" onClick={save} loading={saving} loadingText="Saving..." icon={<Check />}>
          Save
        </Button>
      </div>
    </Modal>
  );
}
