"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useState } from "react";
import { AgeGate } from "./age-gate";
import { PostSheet } from "./post-sheet";
import { useApp } from "./providers";

const TABS = [
  { href: "/", label: "Akhbaar" },
  { href: "/court", label: "Court" },
  { href: "/post", label: "Post" },
  { href: "/khel", label: "Khel" },
  { href: "/my", label: "Profile" },
];

export function Shell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const { t, lang, setLang } = useApp();
  const [sheet, setSheet] = useState(false);
  const closeSheet = useCallback(() => setSheet(false), []);
  const hideFab = true;

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-30 border-b border-black/20 bg-[#e7d3a1]">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-3 py-2">
          <Link href="/" className="min-w-0">
            <span className="font-serif block text-lg leading-5 tracking-wide">Confess Times</span>
            <span className="block text-[11px] text-[var(--muted)]">{t("tagline")}</span>
          </Link>
          <div className="flex items-center gap-2">
            <nav className="mr-1 hidden items-center gap-1 md:flex">
              {TABS.map((tab) => (
                <Link
                  key={tab.href}
                  href={tab.href}
                  className={`chip tap px-3 text-sm${path === tab.href || (tab.href !== "/" && path.startsWith(tab.href)) ? " chip-on" : ""}`}
                >
                  {tab.label}
                </Link>
              ))}
            </nav>
            <button className="chip tap px-3 text-xs" onClick={() => setLang(lang === "en" ? "hi" : "en")} aria-label={t("language")}>
              {lang === "en" ? "हिं" : "EN"}
            </button>
            <Link href="/guidelines" className="chip tap hidden px-3 text-xs sm:inline-flex">
              {t("guidelines")}
            </Link>
          </div>
        </div>
      </header>
      <main className="safe-bottom mx-auto max-w-5xl px-3 py-4">{children}</main>
      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-black/20 bg-[#f3e6c4] px-1 pb-[calc(6px+env(safe-area-inset-bottom))] pt-1 md:hidden">
        <div className="mx-auto grid max-w-lg grid-cols-5">
          {TABS.map((tab) => {
            const active = tab.href === "/" ? path === "/" : path === tab.href || path.startsWith(`${tab.href}/`);
            return (
              <Link
                key={tab.href}
                href={tab.href}
                className={`tap flex flex-col items-center justify-center py-1 text-[11px] ${active ? "font-bold text-[#8f1d1d]" : ""}`}
              >
                {tab.label}
              </Link>
            );
          })}
        </div>
      </nav>
      {!hideFab && (
        <button className="fab gradient-btn tap" aria-label={t("writeConfession")} onClick={() => setSheet(true)}>
          +
        </button>
      )}
      <PostSheet open={sheet} onClose={closeSheet} />
      <AgeGate />
    </div>
  );
}
