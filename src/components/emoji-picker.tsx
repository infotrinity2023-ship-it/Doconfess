"use client";

import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { EMOJI_CATEGORIES, searchEmoji } from "@/lib/emoji";
import { useApp } from "./providers";

const RECENT_KEY = "dc_emoji_recents";

function readRecents(): string[] {
  try {
    const raw = localStorage.getItem(RECENT_KEY);
    const parsed = raw ? (JSON.parse(raw) as unknown) : [];
    return Array.isArray(parsed) ? parsed.filter((item) => typeof item === "string").slice(0, 24) : [];
  } catch {
    return [];
  }
}

function writeRecent(emoji: string) {
  const next = [emoji, ...readRecents().filter((item) => item !== emoji)].slice(0, 24);
  try {
    localStorage.setItem(RECENT_KEY, JSON.stringify(next));
  } catch {
    /* ignore */
  }
  return next;
}

export function EmojiPicker({ onPick }: { onPick: (emoji: string) => void }) {
  const { t } = useApp();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState(EMOJI_CATEGORIES[0]?.id ?? "smileys");
  const [recents, setRecents] = useState<string[]>([]);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (open) setRecents(readRecents());
  }, [open]);

  const items = useMemo(() => {
    if (query.trim()) return searchEmoji(query);
    if (category === "recent") return recents.map((emoji) => ({ emoji, keys: "" }));
    return EMOJI_CATEGORIES.find((item) => item.id === category)?.items ?? [];
  }, [category, query, recents]);

  function pick(emoji: string) {
    setRecents(writeRecent(emoji));
    onPick(emoji);
    setOpen(false);
    setQuery("");
  }

  const panel = open && mounted && (
    <>
      <button type="button" className="emoji-scrim" aria-label={t("close")} onClick={() => setOpen(false)} />
      <div className="emoji-panel glass" role="dialog" aria-label={t("emoji")}>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t("searchEmoji")}
          className="mb-2 w-full rounded-2xl border border-white/10 bg-white/5 px-3 py-2 text-sm outline-none"
        />
        <div className="mb-2 flex gap-1 overflow-x-auto">
          <button type="button" className={`tap rounded-full px-2 text-sm ${category === "recent" ? "chip-on" : "chip"}`} onClick={() => setCategory("recent")}>
            🕘
          </button>
          {EMOJI_CATEGORIES.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`tap rounded-full px-2 text-sm ${category === item.id ? "chip-on" : "chip"}`}
              onClick={() => {
                setCategory(item.id);
                setQuery("");
              }}
            >
              {item.icon}
            </button>
          ))}
        </div>
        <div className="grid max-h-48 grid-cols-8 gap-1 overflow-y-auto">
          {items.map((item) => (
            <button key={item.emoji + item.keys} type="button" className="tap rounded-xl text-xl hover:bg-white/10" onClick={() => pick(item.emoji)}>
              {item.emoji}
            </button>
          ))}
          {items.length === 0 && <p className="col-span-8 py-4 text-center text-xs text-[var(--muted)]">{t("noEmoji")}</p>}
        </div>
      </div>
    </>
  );

  return (
    <div className="relative shrink-0">
      <button type="button" className="chip tap rounded-full px-3 text-sm" onClick={() => setOpen((v) => !v)} aria-label={t("emoji")}>
        😊
      </button>
      {panel ? createPortal(panel, document.body) : null}
    </div>
  );
}
