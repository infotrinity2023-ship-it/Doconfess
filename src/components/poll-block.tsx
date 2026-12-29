"use client";

import { useState } from "react";
import { useApp } from "@/components/providers";
import { api } from "@/lib/client";
import type { ConfessionCard } from "@/lib/types";

export function PollBlock({
  card,
  onChange,
}: {
  card: ConfessionCard;
  onChange?: (card: ConfessionCard) => void;
}) {
  const { t } = useApp();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const poll = card.poll;
  if (!poll) return null;
  const voted = poll.myVote != null;

  async function vote(index: number) {
    if (voted || busy) return;
    setBusy(true);
    setError("");
    try {
      const next = await api<ConfessionCard>(`/api/confessions/${card.id}/poll`, {
        method: "POST",
        body: JSON.stringify({ optionIndex: index }),
      });
      onChange?.(next);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not vote");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="poll-block mt-4">
      <p className="text-sm font-medium">{t("kaunGalat")}</p>
      <div className="mt-2 space-y-2">
        {poll.options.map((option, index) => {
          const count = poll.counts[index] ?? 0;
          const pct = poll.total > 0 ? Math.round((count / poll.total) * 100) : 0;
          return (
            <button
              key={option}
              type="button"
              className={`poll-option tap ${poll.myVote === index ? "poll-option-on" : ""}`}
              onClick={() => vote(index)}
              disabled={voted || busy}
            >
              {voted && <span className="poll-bar" style={{ width: `${pct}%` }} />}
              <span className="relative z-10 flex items-center justify-between gap-3">
                <span>{option}</span>
                {voted && (
                  <span className="text-xs text-[var(--muted)]">
                    {count} · {pct}%
                  </span>
                )}
              </span>
            </button>
          );
        })}
      </div>
      {voted && (
        <p className="mt-2 text-xs text-[var(--muted)]">
          {poll.total} {t("votes")}
        </p>
      )}
      {error && <p className="mt-2 text-xs text-rose-300">{error}</p>}
    </div>
  );
}
