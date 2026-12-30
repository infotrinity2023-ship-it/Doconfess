"use client";

import { useApp } from "./providers";

export function SupportBanner() {
  const { t } = useApp();
  return (
    <div className="mt-3 rounded-2xl border border-black/20 bg-[#fff8e6] px-3 py-3 text-sm leading-6 text-[#1c140c]">
      <p className="font-medium">{t("supportTitle")}</p>
      <p className="text-[var(--muted)]">{t("supportBody")}</p>
      <p className="mt-1">
        <a className="underline" href="https://findahelpline.com" target="_blank" rel="noreferrer">
          findahelpline.com
        </a>
        {" · "}
        <a className="underline" href="tel:14416">
          Tele-MANAS 14416
        </a>
      </p>
    </div>
  );
}
