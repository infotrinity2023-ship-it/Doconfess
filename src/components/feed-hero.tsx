"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AliasAvatar } from "./alias-avatar";
import { IntentChip } from "./intent-chip";
import { useApp } from "./providers";
import { api } from "@/lib/client";
import { categoryLook } from "@/lib/look";
import type { ConfessionCard } from "@/lib/types";

type Pulse = {
  confessions: number;
  countries: number;
  spotlight: ConfessionCard[];
  teaOfDay: ConfessionCard | null;
  hotDrama: ConfessionCard[];
  topPolls: ConfessionCard[];
};

export function FeedHero() {
  const { t, lang } = useApp();
  const [pulse, setPulse] = useState<Pulse | null>(null);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    api<Pulse>("/api/pulse")
      .then(setPulse)
      .catch(() => setPulse({ confessions: 0, countries: 0, spotlight: [], teaOfDay: null, hotDrama: [], topPolls: [] }));
  }, []);

  useEffect(() => {
    if (!pulse || pulse.spotlight.length < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => {
      setIndex((current) => (current + 1) % pulse.spotlight.length);
    }, 8000);
    return () => window.clearInterval(id);
  }, [pulse]);

  const card = pulse?.spotlight[index] ?? null;
  const look = categoryLook(card?.category);
  const countLine =
    lang === "hi"
      ? `🌍 ${pulse?.countries ?? "–"} ${t("countriesWord")} se ${pulse?.confessions ?? "–"} ${t("confessionsWord")}`
      : `🌍 ${pulse?.confessions ?? "–"} ${t("confessionsWord")} from ${pulse?.countries ?? "–"} ${t("countriesWord")}`;

  return (
    <section className="relative mb-5 space-y-3">
      <span className="hero-float left-2 top-0" aria-hidden>✨</span>
      <span className="hero-float right-4 top-8" aria-hidden>💬</span>
      <span className="hero-float bottom-2 left-8" aria-hidden>🫶</span>
      <div className="glass rounded-full px-4 py-3 text-center text-sm text-fuchsia-50">{countLine}</div>
      {pulse?.teaOfDay && (
        <Link href={`/c/${pulse.teaOfDay.id}`} className="glass block rounded-[28px] p-4">
          <p className="text-xs uppercase tracking-[0.18em] text-fuchsia-200/80">☕ {t("teaOfDay")}</p>
          {pulse.teaOfDay.title && <h2 className="font-serif mt-2 text-xl">{pulse.teaOfDay.title}</h2>}
          <p className="mt-1 line-clamp-3 text-sm leading-6">“{pulse.teaOfDay.body}”</p>
        </Link>
      )}
      {(pulse?.hotDrama.length ?? 0) > 0 && (
        <div>
          <p className="mb-2 text-sm text-fuchsia-100">{t("hotDrama")}</p>
          <div className="drama-rail">
            {pulse?.hotDrama.map((item) => (
              <Link key={item.id} href={`/c/${item.id}`} className="glass rounded-3xl p-3">
                <p className="text-xs text-[var(--muted)]">{item.alias}</p>
                <p className="mt-1 line-clamp-3 text-sm leading-6">{item.title || item.body}</p>
              </Link>
            ))}
          </div>
        </div>
      )}
      {(pulse?.topPolls.length ?? 0) > 0 && (
        <div>
          <p className="mb-2 text-sm text-[#1c140c]">📊 {t("topPolls")}</p>
          <div className="drama-rail">
            {pulse?.topPolls.map((item) => (
              <Link key={item.id} href={`/c/${item.id}`} className="glass rounded-3xl p-3">
                <p className="text-xs text-[var(--muted)]">{item.poll?.total ?? 0} {t("votes")}</p>
                <p className="mt-1 line-clamp-3 text-sm leading-6">{item.poll?.question || item.title || item.body}</p>
              </Link>
            ))}
          </div>
        </div>
      )}
      {card && (
        <Link
          href={`/c/${card.id}`}
          className="glow-border glass block rounded-[28px] p-4"
          style={{ boxShadow: `0 0 28px ${look.glow}` }}
        >
          <p className="text-xs uppercase tracking-[0.18em] text-fuchsia-200/80">{t("confessionOfDay")}</p>
          <div className="mt-3 flex items-start gap-3">
            <AliasAvatar alias={card.alias} />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <IntentChip intent={card.intent} />
                {card.category && (
                  <span className={`rounded-full border px-2 py-0.5 text-xs ${look.chip}`}>
                    {look.emoji} {card.category}
                  </span>
                )}
              </div>
              {card.title && <h2 className="font-serif mt-2 text-xl leading-7">{card.title}</h2>}
              <p className="mt-1 line-clamp-3 text-sm leading-6 text-[var(--text)]">“{card.body}”</p>
              <p className="mt-2 text-xs text-[var(--muted)]">{card.alias}</p>
            </div>
          </div>
        </Link>
      )}
    </section>
  );
}
