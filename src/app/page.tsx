"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useState } from "react";
import { ConfessionCardView } from "@/components/confession-card";
import { useApp } from "@/components/providers";
import { CATEGORIES } from "@/lib/categories";
import { INTENT_META, INTENTS } from "@/lib/intents";
import { api } from "@/lib/client";
import { COUNTRIES } from "@/lib/countries";
import type { ConfessionCard, FeedTab, TopRange } from "@/lib/types";

export default function FeedPage() {
  return (
    <Suspense fallback={<p className="text-sm text-[var(--muted)]">…</p>}>
      <FeedInner />
    </Suspense>
  );
}

function FeedInner() {
  const { t, myCountry } = useApp();
  const search = useSearchParams();
  const [tab, setTab] = useState<FeedTab>("trending");
  const [range, setRange] = useState<TopRange>("week");
  const [category, setCategory] = useState(search.get("category") ?? "");
  const [country, setCountry] = useState(search.get("country") ?? "");
  const [intent, setIntent] = useState(search.get("intent") ?? "");
  const [items, setItems] = useState<ConfessionCard[]>([]);
  const [cursor, setCursor] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(
    async (next?: string | null, replace = false) => {
      setLoading(true);
      setError("");
      const params = new URLSearchParams({ tab, range });
      if (category) params.set("category", category);
      if (country) params.set("country", country);
      if (intent) params.set("intent", intent);
      if (next) params.set("cursor", next);
      try {
        const data = await api<{ items: ConfessionCard[]; nextCursor: string | null }>(`/api/feed?${params}`);
        setItems((prev) => (replace ? data.items : [...prev, ...data.items]));
        setCursor(data.nextCursor);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Could not load feed");
      } finally {
        setLoading(false);
      }
    },
    [tab, range, category, country, intent],
  );

  useEffect(() => {
    void load(null, true);
  }, [load]);

  useEffect(() => {
    const onScroll = () => {
      if (!cursor || loading) return;
      if (window.innerHeight + window.scrollY > document.body.offsetHeight - 400) {
        void load(cursor, false);
      }
    };
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, [cursor, load, loading]);

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-5">
        <h1 className="text-3xl font-semibold tracking-tight">
          <span className="gradient-text">Confess Globe</span>
        </h1>
        <p className="mt-1 text-sm text-[var(--muted)]">{t("tagline")}</p>
      </div>
      <div className="mb-3 flex gap-2 overflow-x-auto pb-1">
        {(["trending", "latest", "top"] as FeedTab[]).map((key) => (
          <button key={key} className={`rounded-full px-3 py-1.5 text-sm ${tab === key ? "chip-on" : "chip"}`} onClick={() => setTab(key)}>
            {t(key)}
          </button>
        ))}
      </div>
      {tab === "top" && (
        <div className="mb-3 flex gap-2">
          {(["today", "week", "all"] as TopRange[]).map((key) => (
            <button key={key} className={`rounded-full px-3 py-1 text-xs ${range === key ? "chip-on" : "chip"}`} onClick={() => setRange(key)}>
              {key === "all" ? t("allTime") : t(key)}
            </button>
          ))}
        </div>
      )}
      <div className="mb-3 flex gap-2 overflow-x-auto pb-1">
        <button className={`rounded-full px-3 py-1 text-xs ${!intent ? "chip-on" : "chip"}`} onClick={() => setIntent("")}>
          {t("allIntents")}
        </button>
        {INTENTS.map((item) => (
          <button
            key={item}
            className={`whitespace-nowrap rounded-full px-3 py-1 text-xs ${intent === item ? "chip-on" : "chip"}`}
            onClick={() => setIntent(item)}
          >
            {INTENT_META[item].icon} {t(INTENT_META[item].labelKey)}
          </button>
        ))}
      </div>
      <div className="mb-3 flex gap-2 overflow-x-auto pb-1">
        <button className={`rounded-full px-3 py-1 text-xs ${!category ? "chip-on" : "chip"}`} onClick={() => setCategory("")}>
          {t("allCategories")}
        </button>
        {CATEGORIES.map((item) => (
          <button key={item} className={`whitespace-nowrap rounded-full px-3 py-1 text-xs ${category === item ? "chip-on" : "chip"}`} onClick={() => setCategory(item)}>
            {item}
          </button>
        ))}
      </div>
      <div className="mb-5 flex gap-2 overflow-x-auto pb-1">
        <button className={`rounded-full px-3 py-1 text-xs ${!country ? "chip-on" : "chip"}`} onClick={() => setCountry("")}>
          {t("allCountries")}
        </button>
        {myCountry && (
          <button className={`rounded-full px-3 py-1 text-xs ${country === myCountry ? "chip-on" : "chip"}`} onClick={() => setCountry(myCountry)}>
            {t("nearMe")}
          </button>
        )}
        {COUNTRIES.map((item) => (
          <button key={item.code} className={`whitespace-nowrap rounded-full px-3 py-1 text-xs ${country === item.code ? "chip-on" : "chip"}`} onClick={() => setCountry(item.code)}>
            {item.flag} {item.name}
          </button>
        ))}
      </div>
      {error && <p className="mb-3 text-sm text-rose-300">{error}</p>}
      <div className="space-y-4">
        {items.map((card) => (
          <ConfessionCardView
            key={card.id}
            card={card}
            onChange={(next) => setItems((prev) => prev.map((item) => (item.id === next.id ? next : item)))}
          />
        ))}
      </div>
      {!loading && items.length === 0 && <p className="py-10 text-center text-sm text-[var(--muted)]">{t("empty")}</p>}
      {cursor && (
        <button className="gradient-btn mt-5 w-full rounded-2xl py-3" onClick={() => load(cursor, false)} disabled={loading}>
          {t("loadMore")}
        </button>
      )}
    </div>
  );
}
