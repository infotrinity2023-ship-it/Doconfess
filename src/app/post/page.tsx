"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { IntentPicker } from "@/components/intent-picker";
import { useApp } from "@/components/providers";
import { CATEGORIES, MAX_TITLE_CHARS } from "@/lib/categories";
import { api } from "@/lib/client";
import { COUNTRIES } from "@/lib/countries";
import { DEFAULT_INTENT, type Intent } from "@/lib/intents";
import { graphemeLength } from "@/lib/unicode";
import type { ConfessionCard } from "@/lib/types";

export default function PostPage() {
  const { t, myCountry } = useApp();
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [intent, setIntent] = useState<Intent>(DEFAULT_INTENT);
  const [category, setCategory] = useState("");
  const [country, setCountry] = useState("HIDDEN");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const left = 1000 - graphemeLength(body);
  const titleLeft = MAX_TITLE_CHARS - graphemeLength(title);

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
      router.push(`/c/${card.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not post");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="text-3xl font-semibold">{t("writeConfession")}</h1>
      <p className="mt-1 text-sm text-[var(--muted)]">{t("filterHint")}</p>
      <div className="glass mt-5 rounded-[28px] p-5">
        <IntentPicker value={intent} onChange={setIntent} />
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder={t("titlePlaceholder")}
          className="mt-4 w-full bg-transparent text-lg font-semibold outline-none placeholder:font-normal placeholder:text-white/30"
        />
        <p className={`text-right text-xs ${titleLeft < 0 ? "text-rose-300" : "text-[var(--muted)]"}`}>
          {titleLeft} {t("charsLeft")}
        </p>
        <textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder={t("placeholder")}
          className="mt-2 min-h-48 w-full resize-none bg-transparent text-lg leading-7 outline-none placeholder:text-white/30"
        />
        <p className={`text-right text-xs ${left < 0 ? "text-rose-300" : "text-[var(--muted)]"}`}>
          {left} {t("charsLeft")}
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <label className="text-sm">
            <span className="text-[var(--muted)]">
              {t("category")} ({t("optional")})
            </span>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="mt-1 w-full rounded-2xl border border-white/10 bg-[#14111f] px-3 py-2"
            >
              <option value="">—</option>
              {CATEGORIES.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm">
            <span className="text-[var(--muted)]">{t("country")}</span>
            <select
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              className="mt-1 w-full rounded-2xl border border-white/10 bg-[#14111f] px-3 py-2"
            >
              <option value="HIDDEN">{t("hidden")}</option>
              {COUNTRIES.map((item) => (
                <option key={item.code} value={item.code}>
                  {item.flag} {item.name}
                </option>
              ))}
            </select>
          </label>
        </div>
        {error && <p className="mt-3 text-sm text-rose-300">{error}</p>}
        <button
          className="gradient-btn mt-5 w-full rounded-2xl py-3 font-medium"
          disabled={busy || left < 0 || titleLeft < 0}
          onClick={submit}
        >
          {t("publish")}
        </button>
        <p className="mt-3 text-center text-xs text-[var(--muted)]">{t("postedAnon")}</p>
      </div>
    </div>
  );
}
