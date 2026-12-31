"use client";

import { useEffect, useState } from "react";
import { CaseHud, clockLabel } from "@/components/case-hud";
import { GameResult } from "@/components/game-result";
import { OBJECTION_CASE } from "@/lib/objection-game";

export function ObjectionGame() {
  const [round, setRound] = useState(0);
  const [flaw, setFlaw] = useState<string | null>(null);
  const [hearts, setHearts] = useState(3);
  const [mistakes, setMistakes] = useState(0);
  const [hints, setHints] = useState(0);
  const [hinted, setHinted] = useState(false);
  const [message, setMessage] = useState(OBJECTION_CASE.scene);
  const [startedAt] = useState(() => Date.now());
  const [now, setNow] = useState(Date.now());
  const [done, setDone] = useState(false);
  const [won, setWon] = useState(false);
  const item = OBJECTION_CASE.rounds[round];

  useEffect(() => {
    if (done) return;
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [done]);

  function lose(text: string) {
    const next = hearts - 1;
    setHearts(next);
    setMistakes((current) => current + 1);
    setMessage(text);
    if (next <= 0) {
      setDone(true);
      setWon(false);
    }
  }

  function pickFlaw(id: string) {
    if (done) return;
    if (id !== item.flawId) {
      lose("Yeh galti is line ki nahi.");
      return;
    }
    setFlaw(id);
    setMessage("Galti pakdi. Ab matching saboot pesh karo.");
  }

  function present(id: string) {
    if (done) return;
    if (!flaw) {
      setMessage("Pehle galti chuno, phir saboot.");
      return;
    }
    if (id !== item.evidenceId) {
      lose("Yeh saboot is line ko nahi kaatta.");
      return;
    }
    setHinted(false);
    setFlaw(null);
    if (round + 1 >= OBJECTION_CASE.rounds.length) {
      setDone(true);
      setWon(true);
      setMessage("Teen objection. Case palat gaya.");
      return;
    }
    setRound((current) => current + 1);
    setMessage("Agla bayaan. Galti dhoondo.");
  }

  const seconds = Math.max(0, Math.floor((now - startedAt) / 1000));

  return (
    <div>
      <p className="stamp">Court</p>
      <h1 className="font-serif mt-3 text-4xl">Objection!</h1>
      <p className="mt-2 text-sm">Fictional haveli case. Koi asli dhara nahi.</p>
      {!done && item && (
        <CaseHud
          hearts={hearts}
          clock={`${clockLabel(seconds)} · move ${3 - mistakes > 0 ? hearts : 0}`}
          message={hinted ? item.hint : message}
          hints={hints}
          onHint={() => {
            if (hinted) return;
            setHinted(true);
            setHints((current) => current + 1);
          }}
        />
      )}
      {!done && item && (
        <>
          <article className="clipping mt-3">
            <p className="text-xs uppercase tracking-wide">{item.lawyer}</p>
            <p className="mt-2 text-sm leading-6">{item.line}</p>
          </article>
          <h2 className="font-serif mt-4 text-2xl">Galti kya hai?</h2>
          <div className="mt-2 grid gap-2">
            {item.flaws.map((option) => (
              <button
                key={option.id}
                className={`case-note tap w-full px-3 py-3 text-left ${flaw === option.id ? "case-note-on" : ""}`}
                onClick={() => pickFlaw(option.id)}
              >
                {option.label}
              </button>
            ))}
          </div>
          <h2 className="font-serif mt-4 text-2xl">Saboot</h2>
          <div className="mt-2 grid gap-2">
            {item.evidence.map((option) => (
              <button key={option.id} className="case-note tap w-full px-3 py-3 text-left" onClick={() => present(option.id)}>
                {option.label}
              </button>
            ))}
          </div>
        </>
      )}
      {done && (
        <GameResult
          title="Objection!"
          gameId="objection"
          seconds={seconds}
          mistakes={mistakes}
          hints={hints}
          grid={`${"🟩".repeat(won ? 3 : round)}${"❤️".repeat(hearts)}`}
          won={won}
        />
      )}
    </div>
  );
}
