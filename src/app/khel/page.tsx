"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { api } from "@/lib/client";
import { GAME_FILES } from "@/lib/games";

export default function KhelPage() {
  const [stats, setStats] = useState<Record<string, { plays: number; bestSeconds: number | null }>>({});

  useEffect(() => {
    let live = true;
    Promise.all(
      GAME_FILES.map((game) =>
        api<{ plays: number; bestSeconds: number | null }>(`/api/khel?game=${game.id}`)
          .then((data) => [game.id, data] as const)
          .catch(() => null),
      ),
    ).then((rows) => {
      if (!live) return;
      const next: Record<string, { plays: number; bestSeconds: number | null }> = {};
      for (const row of rows) {
        if (row) next[row[0]] = row[1];
      }
      setStats(next);
    });
    return () => {
      live = false;
    };
  }, []);

  return (
    <div>
      <p className="stamp">Khel</p>
      <h1 className="font-serif mt-3 text-4xl">Aaj ke Case Files</h1>
      <p className="mt-2 text-sm">Solo khel, phone browser pe. Har file ek clipping hai.</p>
      <div className="case-stack mt-4">
        {GAME_FILES.map((game, index) => {
          const stat = stats[game.id];
          return (
            <Link
              key={game.id}
              href={game.href}
              className={`clipping case-clip block ${index % 2 === 0 ? "case-tilt-a" : "case-tilt-b"}`}
            >
              {game.isNew && <span className="naya-stamp">NAYA</span>}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="case-cover" src={game.cover} alt="" width={640} height={360} loading={index < 2 ? "eager" : "lazy"} />
              <p className="mt-3 text-[11px] uppercase tracking-wide">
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
