"use client";

import { useApp } from "./providers";

export function SupportBanner() {
  const { t } = useApp();
  return (
    <div className="mt-3 rounded-2xl border border-sky-300/20 bg-sky-400/10 px-3 py-3 text-sm leading-6 text-sky-50">
      <p className="font-medium">{t("supportTitle")}</p>
      <p className="text-sky-100/80">{t("supportBody")}</p>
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
