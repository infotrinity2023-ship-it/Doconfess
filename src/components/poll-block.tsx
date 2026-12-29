"use client";

import { useEffect, useState } from "react";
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
  const [peek, setPeek] = useState(false);
  const [grown, setGrown] = useState(false);
  const poll = card.poll;
  const voted = poll?.myVote != null;
  const closed = !!poll?.closed;
  const showResults = voted || peek || closed;

  useEffect(() => {
    if (!showResults) {
      setGrown(false);
      return;
    }
    const id = window.requestAnimationFrame(() => setGrown(true));
    return () => window.cancelAnimationFrame(id);
  }, [showResults, poll?.total]);

  if (!poll) return null;

  async function vote(index: number) {
    if (voted || closed || busy) return;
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
      <p className="text-sm font-medium">{poll.question || t("kaunGalat")}</p>
      {closed && <p className="mt-1 text-xs text-amber-100">{t("pollClosed")}</p>}
      <div className="mt-2 space-y-2">
        {poll.options.map((option, index) => {
          const count = poll.counts[index] ?? 0;
          const pct = poll.total > 0 ? Math.round((count / poll.total) * 100) : 0;
          return (
            <button
              key={`${option}-${index}`}
              type="button"
              className={`poll-option tap ${poll.myVote === index ? "poll-option-on" : ""}`}
              onClick={() => vote(index)}
              disabled={voted || closed || busy}
            >
              {showResults && <span className="poll-bar" style={{ width: grown ? `${pct}%` : "0%" }} />}
              <span className="relative z-10 flex items-center justify-between gap-3">
                <span>{option}</span>
                {showResults && (
                  <span className="text-xs text-[var(--muted)]">
                    {count} · {pct}%
                  </span>
                )}
              </span>
            </button>
          );
        })}
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        {showResults && (
          <p className="text-xs text-[var(--muted)]">
            {poll.total} {t("votes")}
          </p>
        )}
        {!voted && !closed && !peek && (
          <button type="button" className="chip tap rounded-full px-3 text-xs" onClick={() => setPeek(true)}>
            {t("seeResults")}
          </button>
        )}
      </div>
      {error && <p className="mt-2 text-xs text-rose-300">{error}</p>}
    </div>
  );
}
