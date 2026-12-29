"use client";

import { INTENT_META, INTENTS, type Intent } from "@/lib/intents";
import { useApp } from "./providers";

const TILE: Record<Intent, string> = {
  need_advice: "from-amber-400/25 to-orange-500/10 border-amber-200/30",
  just_listen: "from-violet-400/25 to-fuchsia-500/10 border-violet-200/30",
  similar_experiences: "from-teal-400/25 to-cyan-500/10 border-teal-200/30",
  different_perspectives: "from-pink-400/25 to-rose-500/10 border-pink-200/30",
};

export function IntentPicker({ value, onChange }: { value: Intent; onChange: (intent: Intent) => void }) {
  const { t } = useApp();
  return (
    <div>
      <p className="text-sm text-[var(--muted)]">{t("intentPrompt")}</p>
      <div className="mt-2 grid grid-cols-2 gap-2">
        {INTENTS.map((intent) => {
          const meta = INTENT_META[intent];
          const selected = intent === value;
          return (
            <button
              key={intent}
              type="button"
              onClick={() => onChange(intent)}
              className={`tap min-h-[72px] rounded-2xl border bg-gradient-to-br px-3 py-3 text-left ${TILE[intent]} ${
                selected ? "ring-2 ring-fuchsia-300/70" : ""
              }`}
            >
              <span className="text-lg">{meta.icon}</span>
              <span className="mt-1 block text-sm font-medium">{t(meta.labelKey)}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
