"use client";

import Link from "next/link";
import { useApp } from "./providers";

export function AgeGate() {
  const { ready, agreed, agree, t } = useApp();
  if (!ready || agreed) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-4 sm:items-center">
      <div className="glass fade-up w-full max-w-md rounded-3xl p-6">
        <p className="text-xs uppercase tracking-[0.2em] text-fuchsia-200/80">Confess Globe</p>
        <h2 className="font-serif mt-2 text-3xl">{t("ageTitle")}</h2>
        <p className="mt-3 text-sm leading-6 text-[var(--muted)]">{t("ageBody")}</p>
        <button className="gradient-btn tap mt-5 w-full rounded-2xl px-4 font-medium" onClick={agree}>
          {t("ageAgree")}
        </button>
        <Link href="/guidelines" className="tap mt-3 flex items-center justify-center text-sm text-fuchsia-200">
          {t("readGuidelines")}
        </Link>
      </div>
    </div>
  );
}
