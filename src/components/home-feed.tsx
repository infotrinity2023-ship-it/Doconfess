"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { ConfessionCardView } from "@/components/confession-card";
import { EmptyState } from "@/components/empty-state";
import { FeedHero } from "@/components/feed-hero";
import { GossipTopics, isMidnightHour, TypeTiles } from "@/components/type-tiles";
import { useApp } from "@/components/providers";
import { CATEGORIES } from "@/lib/categories";
import { INTENT_META, INTENTS } from "@/lib/intents";
import { api } from "@/lib/client";
import { COUNTRIES } from "@/lib/countries";
import { categoryLook } from "@/lib/look";
import { isGossipTopic, isPostType, POST_TYPES, type GossipTopic, type PostType } from "@/lib/post-types";
import type { ConfessionCard, FeedTab, TopRange } from "@/lib/types";

const TABS: FeedTab[] = ["trending", "latest", "top"];

export default function HomeFeed({ compact = false }: { compact?: boolean }) {
  return (
    <Suspense fallback={<FeedSkeleton />}>
      <FeedInner compact={compact} />
    </Suspense>
  );
}

function FeedSkeleton() {
  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div className="skeleton" />
      <div className="skeleton" />
      <div className="skeleton" />
    </div>
  );
}

function FeedInner({ compact }: { compact: boolean }) {
  const { t, myCountry } = useApp();
  const search = useSearchParams();
  const [tab, setTab] = useState<FeedTab>("latest");
  const [range, setRange] = useState<TopRange>("week");
  const [category, setCategory] = useState(search.get("category") ?? "");
  const [country, setCountry] = useState(search.get("country") ?? "");
  const [intent, setIntent] = useState(search.get("intent") ?? "");
  const initialType = search.get("type") ?? "";
  const [postType, setPostType] = useState<PostType | "">(isPostType(initialType) ? initialType : "");
  const initialTopic = search.get("topic") ?? "";
  const [topic, setTopic] = useState<GossipTopic | "">(isGossipTopic(initialTopic) ? initialTopic : "");
  const [midnight, setMidnight] = useState(false);
  const [items, setItems] = useState<ConfessionCard[]>([]);
  const [cursor, setCursor] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [pull, setPull] = useState(0);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [underline, setUnderline] = useState({ left: 0, width: 0 });
  const startY = useRef<number | null>(null);

  const load = useCallback(
    async (next?: string | null, replace = false) => {
      setLoading(true);
      setError("");
      const params = new URLSearchParams({ tab, range });
      if (category) params.set("category", category);
      if (country) params.set("country", country);
      if (intent) params.set("intent", intent);
      if (postType) params.set("type", postType);
      if (postType === "gossip" && topic) params.set("topic", topic);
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
    [tab, range, category, country, intent, postType, topic],
  );

  useEffect(() => {
    void load(null, true);
  }, [load]);

  useEffect(() => {
    setMidnight(isMidnightHour());
  }, []);

  const typeParam = search.get("type") ?? "";
  const topicParam = search.get("topic") ?? "";
  useEffect(() => {
    setPostType(isPostType(typeParam) ? typeParam : "");
    setTopic(isGossipTopic(topicParam) ? topicParam : "");
  }, [typeParam, topicParam]);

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

  useEffect(() => {
    const index = TABS.indexOf(tab);
    const el = tabRefs.current[index];
    if (!el) return;
    setUnderline({ left: el.offsetLeft, width: el.offsetWidth });
  }, [tab]);

  return (
    <div
      className="mx-auto max-w-2xl"
      onTouchStart={(event) => {
        if (window.scrollY <= 0) startY.current = event.touches[0]?.clientY ?? null;
      }}
      onTouchMove={(event) => {
        if (startY.current == null) return;
        const delta = (event.touches[0]?.clientY ?? startY.current) - startY.current;
        if (delta > 0 && window.scrollY <= 0) setPull(Math.min(delta, 90));
      }}
      onTouchEnd={() => {
        if (pull > 64) void load(null, true);
        setPull(0);
        startY.current = null;
      }}
    >
      {pull > 8 && (
        <p className="mb-2 text-center text-xs text-fuchsia-200" style={{ transform: `translateY(${pull / 4}px)` }}>
          {t("refreshing")}
        </p>
      )}
      <div className="filter-row mb-3">
        <button
          className={`tap whitespace-nowrap rounded-full px-3 text-xs ${!postType ? "chip-on" : "chip"}`}
          onClick={() => {
            setPostType("");
            setTopic("");
          }}
        >
          {t("typeAll")}
        </button>
        {POST_TYPES.map((type) => (
          <button
            key={type}
            className={`tap whitespace-nowrap rounded-full px-3 text-xs ${postType === type ? "chip-on" : "chip"}`}
            onClick={() => {
              setPostType(type);
              if (type !== "gossip") setTopic("");
            }}
          >
            {type === "confess"
              ? t("typeConfess")
              : type === "gossip"
                ? t("chipGossip")
                : type === "vent"
                  ? t("chipVent")
                  : type === "life"
                    ? t("chipLife")
                    : type === "midnight"
                      ? t("chipMidnight")
                      : type === "polls"
                        ? t("typePolls")
                        : t("typeUnsent")}
          </button>
        ))}
      </div>
      {!compact && !postType && (
        <div className="mb-4">
          <TypeTiles
            value={postType}
            midnight={midnight}
            onChange={(type) => {
              setPostType(type);
              setTopic("");
            }}
          />
        </div>
      )}
      {postType === "gossip" && (
        <div className="mb-3">
          <GossipTopics value={topic} onChange={setTopic} />
        </div>
      )}
      {!postType && <FeedHero />}
      <div className="tab-row mb-3 flex gap-1 border-b border-white/10">
        {TABS.map((key, index) => (
          <button
            key={key}
            ref={(node) => {
              tabRefs.current[index] = node;
            }}
            aria-pressed={tab === key}
            className={`tap px-3 text-sm ${tab === key ? "font-bold text-[#8f1d1d]" : "text-[var(--muted)]"}`}
            onClick={() => setTab(key)}
          >
            {t(key)}
          </button>
        ))}
        <span className="tab-underline" style={{ width: underline.width, transform: `translateX(${underline.left}px)` }} />
      </div>
      {tab === "top" && (
        <div className="mb-3 flex gap-2">
          {(["today", "week", "all"] as TopRange[]).map((key) => (
            <button
              key={key}
              className={`tap rounded-full px-3 text-xs ${range === key ? "chip-on" : "chip"}`}
              onClick={() => setRange(key)}
            >
              {key === "all" ? t("allTime") : t(key)}
            </button>
          ))}
        </div>
      )}
      <div className="filter-row mb-3">
        <button className={`tap whitespace-nowrap rounded-full px-3 text-xs ${!intent ? "chip-on" : "chip"}`} onClick={() => setIntent("")}>
          {t("allIntents")}
        </button>
        {INTENTS.map((item) => (
          <button
            key={item}
            className={`tap whitespace-nowrap rounded-full px-3 text-xs ${intent === item ? "chip-on" : "chip"}`}
            onClick={() => setIntent(item)}
          >
            {INTENT_META[item].icon} {t(INTENT_META[item].labelKey)}
          </button>
        ))}
      </div>
      <div className="filter-row mb-3">
        <button
          className={`tap whitespace-nowrap rounded-full px-3 text-xs ${!category ? "chip-on" : "chip"}`}
          onClick={() => setCategory("")}
        >
          {t("allCategories")}
        </button>
        {CATEGORIES.map((item) => {
          const look = categoryLook(item);
          return (
            <button
              key={item}
              className={`chip tap whitespace-nowrap rounded-full border px-3 text-xs ${category === item ? "chip-on" : look.chip}`}
              onClick={() => setCategory(item)}
            >
              {look.emoji} {item}
            </button>
          );
        })}
      </div>
      <div className="filter-row mb-5">
        <button
          className={`tap whitespace-nowrap rounded-full px-3 text-xs ${!country ? "chip-on" : "chip"}`}
          onClick={() => setCountry("")}
        >
          {t("allCountries")}
        </button>
        {myCountry && (
          <button
            className={`tap whitespace-nowrap rounded-full px-3 text-xs ${country === myCountry ? "chip-on" : "chip"}`}
            onClick={() => setCountry(myCountry)}
          >
            {t("nearMe")}
          </button>
        )}
        {COUNTRIES.map((item) => (
          <button
            key={item.code}
            className={`tap whitespace-nowrap rounded-full px-3 text-xs ${country === item.code ? "chip-on" : "chip"}`}
            onClick={() => setCountry(item.code)}
          >
            {item.flag} {item.name}
          </button>
        ))}
      </div>
      {error && <p className="mb-3 text-sm text-rose-300">{error}</p>}
      {loading && items.length === 0 && <FeedSkeleton />}
      <div className="space-y-4">
        {items.map((card, index) => (
          <ConfessionCardView
            key={card.id}
            card={card}
            index={index}
            onChange={(next) => setItems((prev) => prev.map((item) => (item.id === next.id ? next : item)))}
          />
        ))}
      </div>
      {!loading && items.length === 0 && <EmptyState title={t("emptyTitle")} body={t("empty")} />}
      {cursor && (
        <button className="gradient-btn tap mt-5 w-full rounded-2xl py-3" onClick={() => load(cursor, false)} disabled={loading}>
          {t("loadMore")}
        </button>
      )}
    </div>
  );
}
