"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useState } from "react";
import { AgeGate } from "./age-gate";
import { PostSheet } from "./post-sheet";
import { useApp } from "./providers";

const TABS = [
  { href: "/", label: "Akhbaar", icon: "paper" },
  { href: "/court", label: "Court", icon: "scale" },
  { href: "/post", label: "Post", icon: "quill" },
  { href: "/khel", label: "Khel", icon: "key" },
  { href: "/my", label: "Profile", icon: "seal" },
] as const;

function NavIcon({ name }: { name: (typeof TABS)[number]["icon"] }) {
  const common = { viewBox: "0 0 24 24", className: "h-5 w-5", fill: "none", stroke: "currentColor", strokeWidth: 1.7, "aria-hidden": true } as const;
  if (name === "paper") {
    return (
      <svg {...common}>
        <path d="M6 4.5h9.5L18 7v12.5H6z" />
        <path d="M15.5 4.5V7H18M8.5 10h7M8.5 13h7M8.5 16h4.5" />
      </svg>
    );
  }
  if (name === "scale") {
    return (
      <svg {...common}>
        <path d="M12 4v15M7 19h10M5 8h14" />
        <path d="M5 8 3 13h4L5 8Zm14 0-2 5h4l-2-5Z" />
      </svg>
    );
  }
  if (name === "quill") {
    return (
      <svg {...common}>
        <path d="M5 19c6-1 10-6 13-14-5 2-9 6-11 11l-2 3Z" />
        <path d="M8 16c2-.4 4-2 5.5-4" />
      </svg>
    );
  }
  if (name === "key") {
    return (
      <svg {...common}>
        <circle cx="8" cy="12" r="3.2" />
        <path d="M11 12h9v2.4h-2.2V17H15v-2.6" />
      </svg>
    );
  }
  return (
    <svg {...common}>
      <circle cx="12" cy="12" r="7.2" />
      <path d="M12 8.2v4.2l2.6 1.6" />
    </svg>
  );
}

export function Shell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const { t, lang, setLang } = useApp();
  const [sheet, setSheet] = useState(false);
  const closeSheet = useCallback(() => setSheet(false), []);
  const hideFab = true;

  return (
    <div className="min-h-screen">
      <header className="site-header sticky top-0 z-40">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-3 py-2">
          <Link href="/" className="min-w-0">
            <span className="font-mast block text-[1.45rem] leading-6">Confess Times</span>
            <span className="font-type block text-[11px] text-[var(--muted)]">{t("tagline")}</span>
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
      <nav className="site-nav fixed inset-x-0 bottom-0 z-40 px-1 pb-[calc(6px+env(safe-area-inset-bottom))] pt-1 md:hidden">
        <div className="mx-auto grid max-w-lg grid-cols-5">
          {TABS.map((tab) => {
            const active = tab.href === "/" ? path === "/" : path === tab.href || path.startsWith(`${tab.href}/`);
            return (
              <Link
                key={tab.href}
                href={tab.href}
                aria-current={active ? "page" : undefined}
                className={`tap flex flex-col items-center justify-center gap-0.5 py-1 text-[11px] ${active ? "nav-active" : ""}`}
              >
                <NavIcon name={tab.icon} />
                <span className="font-type">{tab.label}</span>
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
