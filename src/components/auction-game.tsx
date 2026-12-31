"use client";

import { useEffect, useState } from "react";
import { CaseHud, clockLabel } from "@/components/case-hud";
import { GameResult } from "@/components/game-result";
import { AUCTION_CASE, auctionScore } from "@/lib/auction-game";

export function AuctionGame() {
  const [bought, setBought] = useState<string[]>([]);
  const [hints, setHints] = useState(0);
  const [hinted, setHinted] = useState(false);
  const [mistakes, setMistakes] = useState(0);
  const [message, setMessage] = useState(AUCTION_CASE.scene);
  const [startedAt] = useState(() => Date.now());
  const [now, setNow] = useState(Date.now());
  const [done, setDone] = useState(false);
  const [won, setWon] = useState(false);
  const left = AUCTION_CASE.credits - bought.length;

  useEffect(() => {
    if (done) return;
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [done]);

  function buy(id: string) {
    if (done || bought.includes(id) || left <= 0) return;
    const clue = AUCTION_CASE.clues.find((item) => item.id === id);
    setBought((current) => [...current, id]);
    setMessage(clue?.detail ?? "Clue kharid liya.");
  }

  function accuse(id: string) {
    if (done) return;
    if (bought.length < AUCTION_CASE.credits) {
      setMessage("Pehle chaar clue kharido.");
      return;
    }
    const score = auctionScore(bought, id);
    if (!score.won) {
      const nextMistakes = mistakes + 1;
      setMistakes(nextMistakes);
      setMessage("Galat naam. Clue dobara padho.");
      if (nextMistakes >= 2) {
        setDone(true);
        setWon(false);
      }
      return;
    }
    setWon(true);
    setDone(true);
    setMessage(score.smart ? "Sahi doshi, aur clue bhi samajhdari se chune." : "Doshi sahi, lekin kuch clue kamzor the.");
  }

  const seconds = Math.max(0, Math.floor((now - startedAt) / 1000));
  const score = auctionScore(bought, won ? AUCTION_CASE.culpritId : "");

  return (
    <div>
      <p className="stamp">Auction</p>
      <h1 className="font-serif mt-3 text-4xl">The Evidence Auction</h1>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="case-cover mt-3" src="/khel/evidence-auction.webp" alt="" width={640} height={360} />
      {!done && (
        <CaseHud
          clock={`${clockLabel(seconds)} · credit ${left}`}
          message={hinted ? AUCTION_CASE.hint : message}
          hints={hints}
          onHint={() => {
            if (hinted) return;
            setHinted(true);
            setHints((current) => current + 1);
          }}
        />
      )}
      {!done && (
        <>
          <div className="mt-3 grid gap-2">
            {AUCTION_CASE.clues.map((clue) => (
              <button key={clue.id} className="case-note tap w-full px-3 py-3 text-left" onClick={() => buy(clue.id)}>
                Lot {clue.lot} · {clue.title}
                {bought.includes(clue.id) ? " · kharida" : ""}
              </button>
            ))}
          </div>
          {bought.length > 0 && (
            <div className="mt-3 grid gap-2">
              {bought.map((id) => {
                const clue = AUCTION_CASE.clues.find((item) => item.id === id);
                return (
                  <p key={id} className="text-sm leading-6">
                    {clue?.detail}
                  </p>
                );
              })}
            </div>
          )}
          <h2 className="font-serif mt-4 text-2xl">Doshi kaun?</h2>
          <div className="mt-2 grid gap-2">
            {AUCTION_CASE.suspects.map((suspect) => (
              <button key={suspect.id} className="stamp-btn tap w-full px-3" onClick={() => accuse(suspect.id)}>
                {suspect.name} · {suspect.role}
              </button>
            ))}
          </div>
        </>
      )}
      {done && (
        <GameResult
          title="The Evidence Auction"
          gameId="evidence-auction"
          seconds={seconds}
          mistakes={mistakes}
          hints={hints}
          grid={`${"🟩".repeat(score.useful)}${"🟨".repeat(Math.max(0, 4 - score.useful))}`}
          won={won}
        />
      )}
    </div>
  );
}
