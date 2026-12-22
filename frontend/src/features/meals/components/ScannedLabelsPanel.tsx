"use client";

import { Check, ScanLine, X } from "lucide-react";
import { Button } from "@/components/atoms/Button";
import { IconButton } from "@/components/atoms/IconButton";
import { Input } from "@/components/atoms/Input";
import { MacroInline } from "@/components/molecules/MacroInline";
import { macroActual, pluralize } from "@/lib/nutrition";
import type { ScannedLabel } from "@/features/meals/types";

interface ScannedLabelsPanelProps {
  labels: ScannedLabel[];
  unreadLabels: string[];
  ready: boolean;
  logging: boolean;
  onAmountChange: (key: string, amount: string) => void;
  onRemove: (key: string) => void;
  onDiscard: () => void;
  onLog: () => void;
}

const macrosFor = (label: ScannedLabel, amount: number) => ({
  calories: macroActual(label.macros.calories_per_100g, amount),
  protein: macroActual(label.macros.protein_per_100g, amount),
  carbs: macroActual(label.macros.carbs_per_100g, amount),
  fat: macroActual(label.macros.fat_per_100g, amount),
});

/** Labels read from photos, each waiting for the amount eaten before they're logged as one meal. */
export function ScannedLabelsPanel({
  labels,
  unreadLabels,
  ready,
  logging,
  onAmountChange,
  onRemove,
  onDiscard,
  onLog,
}: ScannedLabelsPanelProps) {
  if (labels.length === 0 && unreadLabels.length === 0) return null;

  const total = labels.reduce(
    (sum, label) => {
      const m = macrosFor(label, Number(label.amount) || 0);
      return {
        calories: sum.calories + m.calories,
        protein: Math.round((sum.protein + m.protein) * 10) / 10,
        carbs: Math.round((sum.carbs + m.carbs) * 10) / 10,
        fat: Math.round((sum.fat + m.fat) * 10) / 10,
      };
    },
    { calories: 0, protein: 0, carbs: 0, fat: 0 },
  );

  return (
    <section aria-label="Scanned labels" className="mt-4 border border-line-strong bg-card">
      <header className="flex items-center justify-between border-b border-line px-4 py-3">
        <p className="flex items-center gap-2 font-mono text-[11px] font-medium uppercase tracking-widest text-ink">
          <ScanLine className="size-3.5" />
          Scanned labels · {labels.length}
        </p>
        <p className="hidden font-mono text-[10px] uppercase tracking-wider text-ink-muted sm:block">How much did you have?</p>
      </header>

      {labels.length > 0 && (
        <ul>
          {labels.map((label) => {
            const amount = Number(label.amount) || 0;
            const title = label.brand ? `${label.brand} ${label.name}` : label.name;
            return (
              <li
                key={label.key}
                className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 border-b border-line px-4 py-3 sm:grid-cols-[minmax(0,1fr)_auto_14rem_auto]"
              >
                <div className="min-w-0">
                  <p className="truncate font-display text-base font-semibold capitalize text-ink">{title}</p>
                  <p className="mt-0.5 font-mono text-[10px] uppercase tracking-wider text-ink-muted">
                    Per 100 {label.unit} · {Math.round(label.macros.calories_per_100g)} kcal · P{" "}
                    {label.macros.protein_per_100g}g · C {label.macros.carbs_per_100g}g · F {label.macros.fat_per_100g}g
                  </p>
                </div>

                <div className="flex w-28 items-center gap-1.5">
                  <Input
                    type="number"
                    min={0}
                    inputMode="decimal"
                    placeholder="0"
                    aria-label={`Amount of ${title} in ${label.unit}`}
                    value={label.amount}
                    onChange={(e) => onAmountChange(label.key, e.target.value)}
                    size="sm"
                    className="text-right"
                  />
                  <span className="font-mono text-xs text-ink-muted">{label.unit}</span>
                </div>

                <MacroInline macros={macrosFor(label, amount)} size="sm" className="col-span-2 sm:col-span-1 sm:justify-end" />

                <IconButton
                  label={`Remove ${title}`}
                  size="sm"
                  variant="danger"
                  className="col-start-2 row-start-1 justify-self-end sm:col-start-auto sm:row-start-auto"
                  onClick={() => onRemove(label.key)}
                >
                  <X />
                </IconButton>
              </li>
            );
          })}
        </ul>
      )}

      {unreadLabels.length > 0 && (
        <p className="border-b border-line bg-danger-soft px-4 py-2 font-mono text-[11px] text-danger">
          Couldn&apos;t read {pluralize(unreadLabels.length, "photo")}: {unreadLabels.join(", ")}. Try a clearer,
          well-lit shot.
        </p>
      )}

      <footer className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
        <div>
          {labels.length > 0 && <MacroInline macros={total} />}
          <p className="mt-1 text-xs text-ink-muted">
            Photos are discarded once read. Only the meal you log is saved.
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={onDiscard} disabled={logging}>
            Discard
          </Button>
          {labels.length > 0 && (
            <Button size="sm" icon={<Check />} onClick={onLog} disabled={!ready} loading={logging} loadingText="Logging...">
              Log {pluralize(labels.length, "item")}
            </Button>
          )}
        </div>
      </footer>
    </section>
  );
}
