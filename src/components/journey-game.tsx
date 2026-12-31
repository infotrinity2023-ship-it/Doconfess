"use client";

import { useEffect, useState } from "react";
import { CaseHud, clockLabel } from "@/components/case-hud";
import { GameResult } from "@/components/game-result";
import { JOURNEY_CASES } from "@/lib/journey-game";

export function JourneyGame() {
  const [index, setIndex] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [hints, setHints] = useState(0);
  const [hinted, setHinted] = useState(false);
  const [hearts, setHearts] = useState(3);
  const [message, setMessage] = useState("Time-table padho. Jo bayaan namumkin ho, uspe tap karo.");
  const [startedAt] = useState(() => Date.now());
  const [now, setNow] = useState(Date.now());
  const [done, setDone] = useState(false);
  const [won, setWon] = useState(false);
  const item = JOURNEY_CASES[index];

  useEffect(() => {
    if (done) return;
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [done]);

  function pick(id: string) {
    if (done) return;
    if (id === item.impossibleId) {
      setHinted(false);
      setMessage(item.why);
      if (index + 1 >= JOURNEY_CASES.length) {
        setDone(true);
        setWon(true);
        return;
      }
      window.setTimeout(() => {
        setIndex((current) => current + 1);
        setMessage("Agla case. Namumkin bayaan dhoondo.");
      }, 700);
      return;
    }
    const next = hearts - 1;
    setHearts(next);
    setMistakes((current) => current + 1);
    setMessage("Yeh bayaan time-table se milta hai.");
    if (next <= 0) {
      setDone(true);
      setWon(false);
    }
  }

  const seconds = Math.max(0, Math.floor((now - startedAt) / 1000));

  return (
    <div>
      <p className="stamp">Alibi</p>
      <h1 className="font-serif mt-3 text-4xl">The Impossible Journey</h1>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="case-cover mt-3" src="/khel/impossible-journey.webp" alt="" width={640} height={360} />
      {!done && (
        <CaseHud
          hearts={hearts}
          clock={clockLabel(seconds)}
          message={hinted ? item.hint : message}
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
          <h2 className="font-serif mt-4 text-2xl">{item.title}</h2>
          <p className="mt-2 text-sm leading-6">{item.scene}</p>
          <p className="mt-2 text-sm">{item.clock}</p>
          <div className="mt-3 grid gap-2">
            {item.table.map((row) => (
              <p key={row.station} className="case-note px-3 py-2 text-sm">
                {row.station} · {row.time}
              </p>
            ))}
          </div>
          <div className="mt-3 grid gap-2">
            {item.statements.map((statement) => (
              <button key={statement.id} className="case-note tap w-full px-3 py-3 text-left" onClick={() => pick(statement.id)}>
                <span className="font-serif block">{statement.name}</span>
                {statement.text}
              </button>
            ))}
          </div>
        </>
      )}
      {done && (
        <GameResult
          title="The Impossible Journey"
          gameId="impossible-journey"
          seconds={seconds}
          mistakes={mistakes}
          hints={hints}
          grid={`${"🟩".repeat(won ? 3 : index)}${"❤️".repeat(hearts)}`}
          won={won}
        />
      )}
    </div>
  );
}
