"use client";

import { useEffect, useMemo, useState } from "react";
import { GameResult } from "@/components/game-result";
import { DETECTIVE_CASE, objectionWorks } from "@/lib/games";

const SAVE_KEY = "cg_doshi";

type Save = {
  startedAt: number;
  clues: string[];
  hearts: number;
  mistakes: number;
  objections: number;
  picked: string | null;
  message: string;
  accused: string | null;
  done: boolean;
  won: boolean;
};

function fresh(): Save {
  return {
    startedAt: Date.now(),
    clues: [],
    hearts: 3,
    mistakes: 0,
    objections: 0,
    picked: null,
    message: DETECTIVE_CASE.scene,
    accused: null,
    done: false,
    won: false,
  };
}

export function DoshiKaun() {
  const [save, setSave] = useState<Save>(fresh);
  const [ready, setReady] = useState(false);
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (raw) setSave(JSON.parse(raw) as Save);
    } catch {
      /* ignore */
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    localStorage.setItem(SAVE_KEY, JSON.stringify(save));
  }, [ready, save]);

  useEffect(() => {
    if (save.done) return;
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [save.done]);

  const seconds = Math.max(0, Math.floor((now - save.startedAt) / 1000));
  const grid = useMemo(() => {
    const clueMarks = DETECTIVE_CASE.clues.map((clue) => (save.clues.includes(clue.id) ? "🟩" : "⬛")).join("");
    return `${clueMarks}${"❤️".repeat(save.hearts)}`;
  }, [save]);

  function lose(message: string) {
    setSave((current) => {
      const hearts = current.hearts - 1;
      return {
        ...current,
        hearts,
        mistakes: current.mistakes + 1,
        message,
        done: hearts <= 0,
        won: false,
      };
    });
  }

  function present(clueId: string) {
    if (!save.picked || save.done) return;
    if (!save.clues.includes(clueId)) {
      setSave((current) => ({ ...current, message: "Pehle yeh clue scene se uthao." }));
      return;
    }
    if (objectionWorks(save.picked, clueId)) {
      setSave((current) => ({
        ...current,
        objections: current.objections + 1,
        picked: null,
        message: "OBJECTION! Bayaan saboot se takra gaya.",
      }));
      return;
    }
    lose("Yeh saboot us bayaan ko nahi kaatta.");
  }

  function accuse(id: string) {
    if (save.done) return;
    if (save.objections < 1) {
      setSave((current) => ({ ...current, message: "Pehle ek OBJECTION jeeto." }));
      return;
    }
    if (id === DETECTIVE_CASE.culpritId) {
      setSave((current) => ({ ...current, accused: id, done: true, won: true, message: "Kabir doshi hai. Laptop cabin ke locker mein mila, fictional case closed." }));
      return;
    }
    setSave((current) => {
      const hearts = current.hearts - 1;
      return {
        ...current,
        accused: id,
        hearts,
        mistakes: current.mistakes + 1,
        message: "Galat ilzaam.",
        done: hearts <= 0,
        won: false,
      };
    });
  }

  if (!ready) return <div className="skeleton" />;

  return (
    <div>
      <p className="stamp">Detective</p>
      <h1 className="font-serif mt-3 text-4xl">{DETECTIVE_CASE.title}</h1>
      <div className="sticky top-[57px] z-20 mt-2 border border-black/25 bg-[#f7edd2] px-3 py-2">
        <p className="text-sm">
          {"❤️".repeat(save.hearts)}
          {"🖤".repeat(3 - save.hearts)} · {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, "0")}
        </p>
        <p className="mt-1 text-sm leading-6" aria-live="polite">
          {save.message}
        </p>
      </div>
      <h2 className="font-serif mt-4 text-2xl">Crime scene</h2>
      <div className="mt-2 grid grid-cols-2 gap-2">
        {DETECTIVE_CASE.clues.map((clue) => (
          <button
            key={clue.id}
            className="clipping tap text-left text-sm"
            onClick={() =>
              setSave((current) =>
                current.clues.includes(clue.id)
                  ? { ...current, message: clue.detail }
                  : { ...current, clues: [...current.clues, clue.id], message: clue.detail },
              )
            }
          >
            {clue.label}
          </button>
        ))}
      </div>
      <h2 className="font-serif mt-5 text-2xl">Bayaan</h2>
      <div className="mt-2 space-y-3">
        {DETECTIVE_CASE.suspects.map((suspect) => (
          <section key={suspect.id} className="clipping">
            <h3 className="font-serif text-xl">
              {suspect.name} · {suspect.role}
            </h3>
            {suspect.statements.map((statement) => (
              <button
                key={statement.id}
                className={`tap mt-2 block w-full border px-3 py-2 text-left text-sm ${save.picked === statement.id ? "bg-[#8f1d1d] text-[#f8f1de]" : ""}`}
                onClick={() => setSave((current) => ({ ...current, picked: statement.id, message: statement.text }))}
              >
                {statement.text}
              </button>
            ))}
            <button className="chip tap mt-2 px-3 text-xs" onClick={() => accuse(suspect.id)}>
              Ilzaam: {suspect.name}
            </button>
          </section>
        ))}
      </div>
      <h2 className="font-serif mt-4 text-2xl">Saboot pesh karo</h2>
      <div className="mt-2 flex flex-wrap gap-2">
        {save.clues.map((id) => {
          const clue = DETECTIVE_CASE.clues.find((item) => item.id === id);
          return (
            <button key={id} className="chip tap px-3 text-xs" onClick={() => present(id)}>
              {clue?.label}
            </button>
          );
        })}
      </div>
      <button
        className="chip tap mt-4 px-3 text-sm"
        onClick={() => {
          setSave(fresh());
          setNow(Date.now());
        }}
      >
        Naya khel
      </button>
      {save.done && (
        <GameResult
          title={DETECTIVE_CASE.title}
          gameId="doshi-kaun"
          seconds={seconds}
          mistakes={save.mistakes}
          hints={0}
          grid={grid}
          won={save.won}
        />
      )}
    </div>
  );
}
