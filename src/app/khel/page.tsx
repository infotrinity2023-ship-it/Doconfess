"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { api } from "@/lib/client";
import { GAME_FILES } from "@/lib/games";

export default function KhelPage() {
  const [stats, setStats] = useState<Record<string, { plays: number; bestSeconds: number | null }>>({});

  useEffect(() => {
    for (const game of GAME_FILES) {
      api<{ plays: number; bestSeconds: number | null }>(`/api/khel?game=${game.id}`)
        .then((data) => setStats((current) => ({ ...current, [game.id]: data })))
        .catch(() => undefined);
    }
  }, []);

  return (
    <div>
      <p className="stamp">Khel</p>
      <h1 className="font-serif mt-3 text-4xl">Case files</h1>
      <p className="mt-2 text-sm">Solo khel, phone browser pe. Koi live player nahi chahiye.</p>
      <div className="mt-4 grid gap-3">
        {GAME_FILES.map((game) => {
          const stat = stats[game.id];
          return (
            <Link key={game.id} href={game.href} className="clipping block">
              <p className="text-[11px] uppercase tracking-wide">
                {game.kind} · {game.difficulty} · {game.minutes}
              </p>
              <h2 className="font-serif mt-1 text-2xl">{game.title}</h2>
              <p className="mt-2 text-sm leading-6">{game.blurb}</p>
              <p className="mt-2 text-xs">
                {stat ? `Asli plays: ${stat.plays}${stat.bestSeconds != null ? ` · best ${stat.bestSeconds}s` : ""}` : "Plays load ho rahe hain"}
              </p>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
