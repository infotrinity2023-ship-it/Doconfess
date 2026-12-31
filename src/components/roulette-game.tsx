"use client";

import { useEffect, useState } from "react";
import { CaseHud, clockLabel } from "@/components/case-hud";
import { GameResult } from "@/components/game-result";
import { ROULETTE_ROUNDS } from "@/lib/roulette-game";

const CHOICES = [
  { id: "sach", label: "Sach" },
  { id: "jhooth", label: "Jhooth" },
  { id: "adhoora", label: "Adhoora" },
] as const;

export function RouletteGame() {
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [hints, setHints] = useState(0);
  const [hinted, setHinted] = useState(false);
  const [message, setMessage] = useState("Note aur clue padho. Phir faisla.");
  const [startedAt] = useState(() => Date.now());
  const [now, setNow] = useState(Date.now());
  const [done, setDone] = useState(false);
  const [locked, setLocked] = useState(false);
  const round = ROULETTE_ROUNDS[index];

  useEffect(() => {
    if (done) return;
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [done]);

  function choose(id: "sach" | "jhooth" | "adhoora") {
    if (done || locked || !round) return;
    const right = id === round.answer;
    if (right) setScore((current) => current + 1);
    else setMistakes((current) => current + 1);
    setMessage(right ? "Sahi pakda." : round.why);
    setHinted(false);
    setLocked(true);
  }

  function next() {
    if (!locked) return;
    if (index + 1 >= ROULETTE_ROUNDS.length) {
      setDone(true);
      return;
    }
    setIndex((current) => current + 1);
    setLocked(false);
    setMessage("Agla note. Clue padho.");
  }

  const seconds = Math.max(0, Math.floor((now - startedAt) / 1000));
  const won = done && score >= 6;

  return (
    <div>
      <p className="stamp">Judgment</p>
      <h1 className="font-serif mt-3 text-4xl">Confession Roulette</h1>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="case-cover mt-3" src="/khel/confession-roulette.webp" alt="" width={640} height={360} />
      <p className="mt-2 text-sm">Gumnaam fictional notes. Naam nahi, ilzaam nahi.</p>
      {!done && round && (
        <CaseHud
          clock={`${clockLabel(seconds)} · ${index + 1}/${ROULETTE_ROUNDS.length}`}
          message={hinted ? round.hint : message}
          hints={hints}
          onHint={() => {
            if (hinted) return;
            setHinted(true);
            setHints((current) => current + 1);
          }}
        />
      )}
      {!done && round && (
        <>
          <article className="clipping mt-3">
            <p className="text-sm leading-6">{round.note}</p>
          </article>
          {round.clues.map((clue) => (
            <p key={clue} className="case-note mt-2 px-3 py-2 text-sm leading-6">
              {clue}
            </p>
          ))}
          <div className="mt-3 grid grid-cols-3 gap-2">
            {CHOICES.map((choice) => (
              <button key={choice.id} className="stamp-btn tap px-2 text-sm" onClick={() => choose(choice.id)} disabled={locked}>
                {choice.label}
              </button>
            ))}
          </div>
          {locked && (
            <button className="chip tap mt-3 px-3 text-sm" onClick={next}>
              {index + 1 >= ROULETTE_ROUNDS.length ? "Result dekho" : "Agla note"}
            </button>
          )}
        </>
      )}
      {done && (
        <GameResult
          title="Confession Roulette"
          gameId="confession-roulette"
          seconds={seconds}
          mistakes={mistakes}
          hints={hints}
          grid={`${"🟩".repeat(score)}${"🟥".repeat(mistakes)}`.slice(0, 20)}
          won={won}
        />
      )}
    </div>
  );
}
