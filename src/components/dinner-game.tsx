"use client";

import { useEffect, useState } from "react";
import { CaseHud, clockLabel } from "@/components/case-hud";
import { GameResult } from "@/components/game-result";
import { DINNER_CASE } from "@/lib/dinner-game";

export function DinnerGame() {
  const [hints, setHints] = useState(0);
  const [hinted, setHinted] = useState(false);
  const [hearts, setHearts] = useState(3);
  const [mistakes, setMistakes] = useState(0);
  const [message, setMessage] = useState(DINNER_CASE.scene);
  const [startedAt] = useState(() => Date.now());
  const [now, setNow] = useState(Date.now());
  const [done, setDone] = useState(false);
  const [won, setWon] = useState(false);

  useEffect(() => {
    if (done) return;
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [done]);

  function accuse(id: string) {
    if (done) return;
    if (id === DINNER_CASE.culpritId) {
      setWon(true);
      setDone(true);
      setMessage(DINNER_CASE.why);
      return;
    }
    const next = hearts - 1;
    setHearts(next);
    setMistakes((current) => current + 1);
    setMessage("Yeh seat chart se match nahi karti.");
    if (next <= 0) {
      setDone(true);
      setWon(false);
    }
  }

  const seconds = Math.max(0, Math.floor((now - startedAt) / 1000));

  return (
    <div>
      <p className="stamp">Logic</p>
      <h1 className="font-serif mt-3 text-4xl">The Last Dinner</h1>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="mt-3 w-full border border-[rgba(43,33,24,0.28)]" src="/khel/last-dinner.webp" alt="Haveli dinner table" width={640} height={1138} />
      {!done && (
        <CaseHud
          hearts={hearts}
          clock={clockLabel(seconds)}
          message={hinted ? DINNER_CASE.hint : message}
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
          <h2 className="font-serif mt-4 text-2xl">Baithak</h2>
          <div className="mt-2 grid gap-2">
            {DINNER_CASE.seats.map((seat) => (
              <p key={seat.id} className="case-note px-3 py-2 text-sm">
                {seat.name} · {seat.side} · {seat.place}. Saamne {seat.opposite}. Bagal {seat.next}.
              </p>
            ))}
          </div>
          <h2 className="font-serif mt-4 text-2xl">Rishte</h2>
          {DINNER_CASE.relations.map((line) => (
            <p key={line} className="mt-2 text-sm leading-6">
              {line}
            </p>
          ))}
          <h2 className="font-serif mt-4 text-2xl">Bayaan</h2>
          {DINNER_CASE.statements.map((statement) => (
            <p key={statement.id} className="case-note mt-2 px-3 py-2 text-sm leading-6">
              <span className="font-serif">{statement.name}: </span>
              {statement.text}
            </p>
          ))}
          <h2 className="font-serif mt-4 text-2xl">Letter kisne rakha?</h2>
          <div className="mt-2 grid gap-2">
            {DINNER_CASE.seats.map((seat) => (
              <button key={seat.id} className="stamp-btn tap w-full px-3" onClick={() => accuse(seat.id)}>
                {seat.name}
              </button>
            ))}
          </div>
        </>
      )}
      {done && (
        <GameResult
          title="The Last Dinner"
          gameId="last-dinner"
          seconds={seconds}
          mistakes={mistakes}
          hints={hints}
          grid={`${won ? "🟩" : "🟥"}${"❤️".repeat(hearts)}`}
          won={won}
        />
      )}
    </div>
  );
}
