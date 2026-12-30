"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/client";

type Row = { alias: string; xp: number; streak: number; rank: string };

export default function LeaderboardPage() {
  const [items, setItems] = useState<Row[]>([]);
  const [me, setMe] = useState<{ xp: number; streak: number; rank: string; alias: string | null } | null>(null);

  useEffect(() => {
    api<{ items: Row[]; me: { xp: number; streak: number; rank: string; alias: string | null } }>("/api/court/leaderboard")
      .then((data) => {
        setItems(data.items);
        setMe(data.me);
      })
      .catch(() => undefined);
  }, []);

  return (
    <div>
      <h1 className="font-serif text-4xl">Juror board</h1>
      {me && (
        <p className="mt-2 text-sm">
          {me.alias ?? "Aap"} · {me.rank} · {me.xp} XP · streak {me.streak}
        </p>
      )}
      <ol className="mt-4 space-y-2">
        {items.length === 0 && <li className="text-sm">Abhi koi juror score nahi hai.</li>}
        {items.map((item, index) => (
          <li key={`${item.alias}-${index}`} className="clipping flex justify-between gap-3 text-sm">
            <span>
              {index + 1}. {item.alias}
            </span>
            <span>
              {item.xp} XP · {item.rank}
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}
