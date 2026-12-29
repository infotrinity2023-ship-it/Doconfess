"use client";

import { useState } from "react";
import { INTENT_META, INTENTS, type Intent } from "@/lib/intents";
import { useApp } from "./providers";

export function IntentPicker({ value, onChange }: { value: Intent; onChange: (intent: Intent) => void }) {
  const { t } = useApp();
  const [open, setOpen] = useState(false);
  const current = INTENT_META[value];

  return (
    <div>
      <p className="text-sm text-[var(--muted)]">{t("intentPrompt")}</p>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value as Intent)}
        className="mt-2 w-full rounded-2xl border border-white/10 bg-[#14111f] px-3 py-3 text-base md:hidden"
        aria-label={t("intentPrompt")}
      >
        {INTENTS.map((intent) => (
          <option key={intent} value={intent}>
            {INTENT_META[intent].icon} {t(INTENT_META[intent].labelKey)}
          </option>
        ))}
      </select>
      <button
        type="button"
        className="mt-2 hidden w-full items-center justify-between rounded-2xl border border-white/10 bg-white/5 px-3 py-3 text-left md:flex"
        onClick={() => setOpen(true)}
      >
        <span>
          {current.icon} {t(current.labelKey)}
        </span>
        <span className="text-[var(--muted)]">▾</span>
      </button>
      {open && (
        <div className="fixed inset-0 z-40 hidden items-end justify-center bg-black/60 p-4 md:flex md:items-center">
          <div className="glass w-full max-w-md rounded-3xl p-4">
            <p className="text-sm text-[var(--muted)]">{t("intentPrompt")}</p>
            <div className="mt-3 space-y-2">
              {INTENTS.map((intent) => {
                const meta = INTENT_META[intent];
                const selected = intent === value;
                return (
                  <button
                    key={intent}
                    type="button"
                    className={`flex w-full items-center gap-3 rounded-2xl border px-3 py-3 text-left ${
                      selected ? "border-fuchsia-300/40 bg-white/10" : "border-white/10 bg-white/4"
                    }`}
                    onClick={() => {
                      onChange(intent);
                      setOpen(false);
                    }}
                  >
                    <span className="text-lg">{meta.icon}</span>
                    <span>{t(meta.labelKey)}</span>
                  </button>
                );
              })}
            </div>
            <button type="button" className="chip mt-3 w-full rounded-2xl py-2 text-sm" onClick={() => setOpen(false)}>
              {t("cancel")}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
