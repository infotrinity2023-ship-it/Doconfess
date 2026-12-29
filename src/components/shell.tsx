"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AgeGate } from "./age-gate";
import { useApp } from "./providers";

const TABS = [
  { href: "/", key: "feed" as const, icon: "◉" },
  { href: "/explore", key: "explore" as const, icon: "✧" },
  { href: "/post", key: "post" as const, icon: "+" },
  { href: "/my", key: "my" as const, icon: "◌" },
];

export function Shell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const { t, lang, setLang } = useApp();

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-30 border-b border-white/5 bg-[#07060d]/75 backdrop-blur-xl">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <Link href="/" className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 to-pink-500 text-sm font-bold">
              CG
            </span>
            <span>
              <span className="block text-sm font-semibold tracking-wide">Confess Globe</span>
              <span className="block text-[11px] text-[var(--muted)]">{t("tagline")}</span>
            </span>
          </Link>
          <div className="flex items-center gap-2">
            <nav className="mr-2 hidden items-center gap-1 md:flex">
              {TABS.map((tab) => (
                <Link
                  key={tab.href}
                  href={tab.href}
                  className={`rounded-full px-3 py-1.5 text-sm ${path === tab.href ? "chip-on" : "chip"}`}
                >
                  {t(tab.key)}
                </Link>
              ))}
            </nav>
            <button
              className="chip rounded-full px-3 py-1.5 text-xs"
              onClick={() => setLang(lang === "en" ? "hi" : "en")}
            >
              {lang === "en" ? "हिं" : "EN"}
            </button>
            <Link href="/guidelines" className="chip hidden rounded-full px-3 py-1.5 text-xs sm:inline">
              {t("guidelines")}
            </Link>
          </div>
        </div>
      </header>
      <main className="safe-bottom mx-auto max-w-5xl px-4 py-5">{children}</main>
      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-white/10 bg-[#0b0914]/90 px-3 pb-[env(safe-area-inset-bottom)] pt-2 backdrop-blur-xl md:hidden">
        <div className="mx-auto grid max-w-lg grid-cols-4 gap-1">
          {TABS.map((tab) => {
            const active = path === tab.href;
            const plus = tab.key === "post";
            return (
              <Link
                key={tab.href}
                href={tab.href}
                className={`flex flex-col items-center rounded-2xl py-1.5 text-[11px] ${active ? "text-white" : "text-[var(--muted)]"}`}
              >
                <span
                  className={`mb-0.5 flex h-9 w-9 items-center justify-center rounded-2xl text-lg ${
                    plus ? "gradient-btn pulse-soft -mt-4 h-12 w-12 text-2xl" : active ? "bg-white/10" : ""
                  }`}
                >
                  {tab.icon}
                </span>
                {t(tab.key)}
              </Link>
            );
          })}
        </div>
      </nav>
      <AgeGate />
    </div>
  );
}
