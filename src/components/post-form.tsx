"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { IntentPicker } from "@/components/intent-picker";
import { useApp } from "@/components/providers";
import { CATEGORIES, MAX_TITLE_CHARS } from "@/lib/categories";
import { api } from "@/lib/client";
import { COUNTRIES } from "@/lib/countries";
import { DEFAULT_INTENT, type Intent } from "@/lib/intents";
import { categoryLook } from "@/lib/look";
import { graphemeLength } from "@/lib/unicode";
import type { ConfessionCard } from "@/lib/types";

export function PostForm({ onPosted }: { onPosted?: (card: ConfessionCard) => void }) {
  const { t, myCountry } = useApp();
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [intent, setIntent] = useState<Intent>(DEFAULT_INTENT);
  const [category, setCategory] = useState("");
  const [country, setCountry] = useState("HIDDEN");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const used = graphemeLength(body);
  const left = 1000 - used;
  const titleLeft = MAX_TITLE_CHARS - graphemeLength(title);
  const ring = Math.min(1, used / 1000);

  useEffect(() => {
    if (myCountry) setCountry(myCountry);
  }, [myCountry]);

  async function submit() {
    setBusy(true);
    setError("");
    try {
      const card = await api<ConfessionCard>("/api/confessions", {
        method: "POST",
        body: JSON.stringify({
          title: title.trim() || null,
          body,
          intent,
          category: category || null,
          countryCode: country,
        }),
      });
      if (onPosted) onPosted(card);
      else router.push(`/c/${card.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not post");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <IntentPicker value={intent} onChange={setIntent} />
      <input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder={t("titlePlaceholder")}
        className="font-serif mt-4 min-h-11 w-full bg-transparent text-xl outline-none placeholder:font-sans placeholder:text-white/35"
      />
      <p className={`text-right text-xs ${titleLeft < 0 ? "text-rose-300" : "text-[var(--muted)]"}`}>
        {titleLeft} {t("charsLeft")}
      </p>
      <textarea
        value={body}
        onChange={(e) => setBody(e.target.value)}
        placeholder={t("placeholder")}
        className="mt-2 min-h-40 w-full resize-none bg-transparent text-lg leading-8 outline-none placeholder:text-white/35"
      />
      <div className="mt-2 flex items-center justify-end gap-2">
        <svg viewBox="0 0 36 36" className="h-9 w-9 -rotate-90" aria-hidden>
          <circle cx="18" cy="18" r="15" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="3" />
          <circle
            cx="18"
            cy="18"
            r="15"
            fill="none"
            stroke={left < 0 ? "#fb7185" : "#f9a8d4"}
            strokeWidth="3"
            strokeDasharray={`${ring * 94} 94`}
            strokeLinecap="round"
          />
        </svg>
        <span className={`text-xs ${left < 0 ? "text-rose-300" : "text-[var(--muted)]"}`}>
          {left} {t("charsLeft")}
        </span>
      </div>
      <p className="mt-3 text-sm text-[var(--muted)]">
        {t("category")} ({t("optional")})
      </p>
      <div className="mt-2 flex flex-wrap gap-2">
        {CATEGORIES.map((item) => {
          const look = categoryLook(item);
          const on = category === item;
          return (
            <button
              key={item}
              type="button"
              onClick={() => setCategory(on ? "" : item)}
              className={`tap rounded-full border px-3 text-sm ${on ? "chip-on" : look.chip}`}
            >
              {look.emoji} {item}
            </button>
          );
        })}
      </div>
      <label className="mt-4 block text-sm">
        <span className="text-[var(--muted)]">{t("country")}</span>
        <select
          value={country}
          onChange={(e) => setCountry(e.target.value)}
          className="mt-1 w-full rounded-2xl border border-white/10 bg-[#14111f] px-3 py-3"
        >
          <option value="HIDDEN">{t("hidden")}</option>
          {COUNTRIES.map((item) => (
            <option key={item.code} value={item.code}>
              {item.flag} {item.name}
            </option>
          ))}
        </select>
      </label>
      {error && <p className="mt-3 text-sm text-rose-300">{error}</p>}
      <button className="gradient-btn tap mt-5 w-full rounded-2xl py-3 font-medium" disabled={busy || left < 0 || titleLeft < 0} onClick={submit}>
        {t("publish")}
      </button>
      <p className="mt-3 text-center text-xs text-[var(--muted)]">{t("postedAnon")}</p>
    </div>
  );
}
