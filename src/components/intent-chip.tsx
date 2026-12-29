"use client";

import { INTENT_META, type Intent } from "@/lib/intents";
import { useApp } from "./providers";

export function IntentChip({ intent }: { intent: Intent }) {
  const { t } = useApp();
  const meta = INTENT_META[intent];
  return (
    <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs ${meta.className}`}>
      <span aria-hidden>{meta.icon}</span>
      {t(meta.labelKey)}
    </span>
  );
}
