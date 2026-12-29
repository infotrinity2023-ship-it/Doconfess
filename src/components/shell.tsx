"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useState } from "react";
import { AgeGate } from "./age-gate";
import { PostSheet } from "./post-sheet";
import { useApp } from "./providers";

const TABS = [
  { href: "/", key: "feed" as const, icon: "◉" },
  { href: "/explore", key: "explore" as const, icon: "✧" },
  { href: "/my", key: "my" as const, icon: "◌" },
];

const DESKTOP_TABS = [...TABS.slice(0, 2), { href: "/post", key: "post" as const, icon: "+" }, TABS[2]];

function GlobeMark() {
  return (
    <span className="relative flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 via-fuchsia-500 to-sky-400 shadow-[0_0_24px_rgba(192,132,252,0.45)]">
      <svg viewBox="0 0 32 32" className="h-6 w-6" aria-hidden>
        <circle cx="16" cy="16" r="10" fill="none" stroke="white" strokeWidth="1.6" />
        <ellipse cx="16" cy="16" rx="4.5" ry="10" fill="none" stroke="white" strokeWidth="1.4" />
        <path d="M6 16h20M8.5 11h15M8.5 21h15" fill="none" stroke="white" strokeWidth="1.3" />
      </svg>
      <span className="sparkle absolute -right-1 -top-1 text-xs">✦</span>
    </span>
  );
}

export function Shell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const { t, lang, setLang } = useApp();
  const [sheet, setSheet] = useState(false);
  const closeSheet = useCallback(() => setSheet(false), []);
  const hideFab = path === "/post" || path.startsWith("/admin");

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#07060f]/55 backdrop-blur-xl">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <Link href="/" className="flex items-center gap-2.5">
            <GlobeMark />
            <span>
              <span className="font-serif gradient-text block text-lg leading-5 tracking-wide">Confess Globe</span>
              <span className="block text-[11px] text-[var(--muted)]">{t("tagline")}</span>
            </span>
          </Link>
          <div className="flex items-center gap-2">
            <nav className="mr-2 hidden items-center gap-1 md:flex">
              {DESKTOP_TABS.map((tab) => (
                <Link
                  key={tab.href}
                  href={tab.href}
                  className={`chip tap rounded-full px-3 text-sm${path === tab.href ? " chip-on" : ""}`}
                >
                  {t(tab.key)}
                </Link>
              ))}
            </nav>
            <button
              className="chip tap rounded-full px-3 text-xs"
              onClick={() => setLang(lang === "en" ? "hi" : "en")}
              aria-label={t("language")}
            >
              {lang === "en" ? "हिं" : "EN"}
            </button>
            <Link href="/guidelines" className="chip tap hidden rounded-full px-3 text-xs sm:inline-flex">
              {t("guidelines")}
            </Link>
          </div>
        </div>
      </header>
      <main className="safe-bottom mx-auto max-w-5xl px-4 py-5">{children}</main>
      <nav className="fixed inset-x-0 bottom-0 z-30 flex justify-center px-4 pb-[calc(12px+env(safe-area-inset-bottom))] md:hidden">
        <div className="nav-pill">
          {TABS.map((tab) => {
            const active = path === tab.href;
            return (
              <Link
                key={tab.href}
                href={tab.href}
                className={`nav-item flex flex-col items-center justify-center px-3 text-[11px]${active ? " nav-item-on" : ""}`}
              >
                <span className={`text-base transition-transform${active ? " scale-110" : ""}`}>{tab.icon}</span>
                {t(tab.key)}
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
