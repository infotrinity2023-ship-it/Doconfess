"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { api } from "@/lib/client";
import { KALESH_CATEGORIES } from "@/lib/kalesh-time";
import type { CaseCard } from "@/lib/kalesh";

export default function CourtPage() {
  const [items, setItems] = useState<CaseCard[]>([]);
  const [category, setCategory] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    api<{ items: CaseCard[] }>("/api/court")
      .then((data) => setItems(data.items))
      .catch((err: unknown) => setError(err instanceof Error ? err.message : "Could not load court"));
  }, []);

  const shown = (category ? items.filter((item) => item.category === category) : items).slice().sort((a, b) => Number(b.daily) - Number(a.daily));

  return (
    <div>
      <p className="stamp">Kalesh Court</p>
      <h1 className="font-serif mt-3 text-4xl">Aaj ki sunwai</h1>
      <p className="mt-2 text-sm text-[var(--muted)]">Entertainment only. Yeh legal judgment nahi hai.</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <Link href="/court/submit" className="gradient-btn tap px-4 py-2 text-sm">
          Submit Your Kalesh
        </Link>
        <Link href="/court/leaderboard" className="chip tap px-4 py-2 text-sm">
          Juror board
        </Link>
      </div>
      <div className="filter-row mt-4">
        <button className={`chip tap px-3 text-xs ${!category ? "chip-on" : ""}`} onClick={() => setCategory("")}>
          All
        </button>
        {KALESH_CATEGORIES.map((item) => (
          <button key={item} className={`chip tap px-3 text-xs ${category === item ? "chip-on" : ""}`} onClick={() => setCategory(item)}>
            {item}
          </button>
        ))}
      </div>
      {error && <p className="mt-3 text-sm">{error}</p>}
      <div className="mt-4 grid gap-3">
        {shown.map((item) => (
          <Link key={item.id} href={`/court/${item.id}`} className="clipping block">
            <p className="text-[11px] uppercase tracking-wide">{item.category}{item.daily ? " · Daily Kalesh" : ""}</p>
            <h2 className="font-serif mt-1 text-2xl">{item.title}</h2>
            <p className="mt-2 line-clamp-3 text-sm leading-6">{item.partyA}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
