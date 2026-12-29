"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useApp } from "@/components/providers";
import { CATEGORIES } from "@/lib/categories";
import { api } from "@/lib/client";
import { countryOf } from "@/lib/countries";
import { categoryLook } from "@/lib/look";
import { POST_TYPES, POST_TYPE_META } from "@/lib/post-types";
import { TypeIcon } from "@/components/type-tiles";

export default function ExplorePage() {
  const { t } = useApp();
  const [categories, setCategories] = useState<Array<{ category: string; n: number }>>([]);
  const [countries, setCountries] = useState<Array<{ country_code: string; n: number }>>([]);
  const [types, setTypes] = useState<Array<{ post_type: string; n: number }>>([]);

  useEffect(() => {
    api<{
      categories: Array<{ category: string; n: number }>;
      countries: Array<{ country_code: string; n: number }>;
      types: Array<{ post_type: string; n: number }>;
    }>("/api/explore")
      .then((data) => {
        setCategories(data.categories);
        setCountries(data.countries);
        setTypes(data.types ?? []);
      })
      .catch(() => undefined);
  }, []);

  const countFor = (name: string) => categories.find((c) => c.category === name)?.n ?? 0;

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="font-serif text-4xl">{t("explore")}</h1>
      <p className="mt-1 text-sm text-[var(--muted)]">{t("exploreHint")}</p>
      <div className="mt-5 grid grid-cols-2 gap-3">
        {POST_TYPES.map((type) => {
          const meta = POST_TYPE_META[type];
          const count = types.find((row) => row.post_type === type)?.n ?? 0;
          return (
            <Link key={type} href={`/?type=${type}`} className="type-tile tap block">
              <TypeIcon type={type} />
              <p className="mt-3 font-semibold">
                {meta.icon} {t(meta.labelKey)}
              </p>
              <p className="mt-1 text-xs text-[var(--muted)]">{t(meta.hintKey)}</p>
              {type === "gossip" && <p className="mt-2 text-[11px] text-fuchsia-100/80">{t("gossipNote")}</p>}
              <p className="mt-2 text-xs text-[var(--muted)]">
                {count} {t("confessionsWord")}
              </p>
            </Link>
          );
        })}
      </div>
      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
        {CATEGORIES.map((category) => {
          const look = categoryLook(category);
          return (
            <Link
              key={category}
              href={`/?category=${encodeURIComponent(category)}`}
              className="glass stagger rounded-3xl p-4"
              style={{ boxShadow: `0 12px 30px ${look.glow}` }}
            >
              <p className="text-2xl">{look.emoji}</p>
              <p className="mt-2 font-medium">{category}</p>
              <p className="mt-1 text-xs text-[var(--muted)]">
                {countFor(category)} {t("confessionsWord")}
              </p>
            </Link>
          );
        })}
      </div>
      <h2 className="mt-8 text-lg font-medium">{t("country")}</h2>
      <div className="mt-3 flex flex-wrap gap-2">
        {countries.map((row) => {
          const country = countryOf(row.country_code);
          if (!country) return null;
          return (
            <Link key={row.country_code} href={`/?country=${row.country_code}`} className="chip tap rounded-full px-3 text-sm">
              {country.flag} {country.name} · {row.n}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
