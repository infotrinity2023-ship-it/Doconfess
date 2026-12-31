"use client";

import { useEffect, useState } from "react";
import { CaseHud, clockLabel } from "@/components/case-hud";
import { GameResult } from "@/components/game-result";
import { FALSE_CASE } from "@/lib/confession-mystery";

export function ConfessionMystery() {
  const [marked, setMarked] = useState<string[]>([]);
  const [hints, setHints] = useState(0);
  const [hinted, setHinted] = useState(false);
  const [mistakes, setMistakes] = useState(0);
  const [hearts, setHearts] = useState(3);
  const [message, setMessage] = useState(FALSE_CASE.scene);
  const [startedAt] = useState(() => Date.now());
  const [now, setNow] = useState(Date.now());
  const [done, setDone] = useState(false);
  const [won, setWon] = useState(false);

  useEffect(() => {
    if (done) return;
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [done]);

  function mark(id: string) {
    if (done) return;
    if (!FALSE_CASE.contradictions.includes(id)) {
      const next = hearts - 1;
      setHearts(next);
      setMistakes((current) => current + 1);
      setMessage("Yeh line saboot se nahi takrati.");
      if (next <= 0) {
        setDone(true);
        setWon(false);
      }
      return;
    }
    setMarked((current) => (current.includes(id) ? current : [...current, id]));
    setMessage("Yeh line saboot se takrati hai.");
  }

  function answer(id: string) {
    if (done) return;
    if (marked.length < FALSE_CASE.contradictions.length) {
      setMessage("Pehle teen takrav wali line chuno.");
      return;
    }
    if (id === FALSE_CASE.truthId) {
      setWon(true);
      setDone(true);
      setMessage(FALSE_CASE.why);
      return;
    }
    const next = hearts - 1;
    setHearts(next);
    setMistakes((current) => current + 1);
    setMessage("Yeh sach nahi.");
    if (next <= 0) {
      setDone(true);
      setWon(false);
    }
  }

  const seconds = Math.max(0, Math.floor((now - startedAt) / 1000));

  return (
    <div>
      <p className="stamp">Mystery</p>
      <h1 className="font-serif mt-3 text-4xl">The False Confession</h1>
      <p className="mt-2 text-sm">Fictional case. Naam aur shehar asli nahi.</p>
      {!done && (
        <CaseHud
          hearts={hearts}
          clock={clockLabel(seconds)}
          message={hinted ? FALSE_CASE.hint : message}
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
          <h2 className="font-serif mt-4 text-2xl">Kabir Mehra ka iqbaal</h2>
          <div className="mt-2 grid gap-2">
            {FALSE_CASE.letter.map((line) => (
              <button
                key={line.id}
                className={`case-note tap w-full px-3 py-3 text-left ${marked.includes(line.id) ? "case-note-on" : ""}`}
                onClick={() => mark(line.id)}
              >
                {line.text}
              </button>
            ))}
          </div>
          <h2 className="font-serif mt-4 text-2xl">Saboot</h2>
          {FALSE_CASE.evidence.map((item) => (
            <p key={item.id} className="case-note mt-2 px-3 py-2 text-sm leading-6">
              <span className="font-serif">{item.title}: </span>
              {item.detail}
            </p>
          ))}
          <h2 className="font-serif mt-4 text-2xl">Asli baat</h2>
          <div className="mt-2 grid gap-2">
            {FALSE_CASE.answers.map((item) => (
              <button key={item.id} className="stamp-btn tap w-full px-3 text-left" onClick={() => answer(item.id)}>
                {item.label}
              </button>
            ))}
          </div>
        </>
      )}
      {done && (
        <GameResult
          title="The False Confession"
          gameId="false-confession"
          seconds={seconds}
          mistakes={mistakes}
          hints={hints}
          grid={`${"🟩".repeat(marked.length)}${"❤️".repeat(hearts)}`}
          won={won}
        />
      )}
    </div>
  );
}
