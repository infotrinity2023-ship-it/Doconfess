"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/client";
import type { GameId } from "@/lib/games";
import { absoluteUrl } from "@/lib/site";

export function GameResult({
  title,
  gameId,
  seconds,
  mistakes,
  hints,
  grid,
  won,
}: {
  title: string;
  gameId: GameId;
  seconds: number;
  mistakes: number;
  hints: number;
  grid: string;
  won: boolean;
}) {
  const [stats, setStats] = useState<{ plays: number; bestSeconds: number | null } | null>(null);
  const [me, setMe] = useState<{ xp: number; streak: number; rank: string } | null>(null);
  const link = absoluteUrl(`/khel/${gameId}`);

  useEffect(() => {
    if (!won) return;
    const stamp = `${gameId}:${seconds}:${mistakes}:${hints}:${grid}`;
    try {
      if (sessionStorage.getItem("cg_game_posted") === stamp) {
        api<{ plays: number; bestSeconds: number | null }>(`/api/khel?game=${gameId}`).then(setStats).catch(() => undefined);
        return;
      }
      sessionStorage.setItem("cg_game_posted", stamp);
    } catch {
      /* ignore */
    }
    api<{ plays: number; bestSeconds: number | null }>("/api/khel", {
      method: "POST",
      body: JSON.stringify({ gameId, seconds, mistakes, hints, grid }),
    })
      .then(setStats)
      .catch(() => undefined);
    api<{ me: { xp: number; streak: number; rank: string } }>("/api/court/leaderboard")
      .then((data) => setMe(data.me))
      .catch(() => undefined);
  }, [won, gameId, seconds, mistakes, hints, grid]);

  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;

  return (
    <article className="clipping mt-4">
      <p className="stamp">{won ? "Case closed" : "Case open"}</p>
      <h2 className="font-serif mt-3 text-3xl">{title}</h2>
      <p className="mt-2 text-sm">
        Time {mins}m {secs}s · Mistakes {mistakes} · Hints {hints}
      </p>
      <p className="mt-2 text-2xl tracking-[0.3em]" aria-label="Result grid">
        {grid}
      </p>
      {me && (
        <p className="mt-2 text-sm">
          {me.rank} · {me.xp} XP · streak {me.streak}
        </p>
      )}
      {stats && (
        <p className="mt-1 text-sm">
          Asli plays: {stats.plays}
          {stats.bestSeconds != null ? ` · best ${stats.bestSeconds}s` : ""}
        </p>
      )}
      <p className="stamp mt-3">doconfess.com</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          className="chip tap px-3 text-sm"
          onClick={() => navigator.clipboard.writeText(`${title} ${grid} ${link}`)}
        >
          Share
        </button>
        <a className="chip tap px-3 text-sm" href={`https://wa.me/?text=${encodeURIComponent(`${title} ${grid} ${link}`)}`}>
          WhatsApp
        </a>
        <button className="chip tap px-3 text-sm" onClick={() => navigator.clipboard.writeText(link)}>
          Dost ko challenge
        </button>
      </div>
    </article>
  );
}
