"use client";

import { useEffect, useState } from "react";
import { CaseHud, clockLabel } from "@/components/case-hud";
import { GameResult } from "@/components/game-result";
import { CRIME_LEVELS, crimeGrid, gearAnswer, type CrimeLevel } from "@/lib/crime-iq";

function Gear({ x, label, spin, dir }: { x: number; label: string; spin: boolean; dir: "cw" | "ccw" }) {
  return (
    <g transform={`translate(${x} 54)`}>
      <g className={spin ? (dir === "cw" ? "gear-spin-cw" : "gear-spin-ccw") : undefined}>
        <circle r="22" fill="#8a8175" stroke="#2b2118" strokeWidth="2" />
        {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
          <rect key={deg} x="-3" y="-28" width="6" height="10" fill="#6d655c" transform={`rotate(${deg})`} />
        ))}
        <circle r="7" fill="#d7c49a" stroke="#2b2118" />
      </g>
      <text y="42" textAnchor="middle" fontSize="11" fill="#2b2118">
        {label}
      </text>
    </g>
  );
}

function CrimeArt({ level, spin }: { level: CrimeLevel; spin: boolean }) {
  if (level.kind === "gears") {
    const count = level.gears ?? 3;
    const driver = level.driver ?? "cw";
    return (
      <svg className="game-stage" viewBox="0 0 320 120" role="img" aria-label="Gears">
        <Gear x={42} label="D" spin={spin} dir={driver} />
        {Array.from({ length: count - 1 }, (_, index) => {
          const ask = index + 1;
          const dir = gearAnswer(driver, ask);
          return <Gear key={ask} x={42 + ask * 46} label={String(ask)} spin={spin} dir={dir} />;
        })}
      </svg>
    );
  }
  if (level.kind === "lock") {
    return (
      <svg className="game-stage" viewBox="0 0 320 130" role="img" aria-label="Lock and keys">
        <rect x="16" y="18" width="70" height="90" rx="8" fill="#6b4a2b" stroke="#2b2118" />
        {(level.teeth ?? []).map((tooth, index) => (
          <rect key={index} x={28 + index * 16} y={78 - tooth * 12} width="10" height={tooth * 12} fill="#d7c49a" />
        ))}
        {(level.keys ?? []).map((key, keyIndex) => (
          <g key={key.id} transform={`translate(${110 + keyIndex * 68} 28)`}>
            <text x="18" y="0" textAnchor="middle" fontSize="12">
              {key.id.toUpperCase()}
            </text>
            {key.teeth.map((tooth, index) => (
              <rect key={index} x={6 + index * 14} y={70 - tooth * 12} width="8" height={tooth * 12} fill="#8a6a32" />
            ))}
          </g>
        ))}
      </svg>
    );
  }
  if (level.kind === "foot") {
    return (
      <svg className="game-stage" viewBox="0 0 320 110" role="img" aria-label="Footprints">
        {(level.path ?? []).map((step, index) => (
          <g key={step + index} transform={`translate(${36 + index * 70} 48)`}>
            <ellipse rx="14" ry="22" fill="#5c4632" />
            <text y="40" textAnchor="middle" fontSize="11">
              {step}
            </text>
          </g>
        ))}
        <text x="280" y="54" fontSize="22">
          ?
        </text>
      </svg>
    );
  }
  if (level.kind === "fuse") {
    return (
      <svg className="game-stage" viewBox="0 0 320 120" role="img" aria-label="Wires">
        <circle cx="280" cy="60" r="16" fill="#d7c49a" stroke="#2b2118" />
        {(level.wires ?? []).map((wire, index) => (
          <g key={wire.id}>
            <text x="12" y={28 + index * 32} fontSize="12">
              {wire.id.toUpperCase()}
            </text>
            <line x1="36" y1={24 + index * 32} x2={wire.closed ? 250 : 140} y2={24 + index * 32} stroke="#2b2118" strokeWidth="3" />
            {wire.closed ? null : <line x1="168" y1={24 + index * 32} x2="250" y2={24 + index * 32} stroke="#2b2118" strokeWidth="3" />}
          </g>
        ))}
      </svg>
    );
  }
  if (level.kind === "mirror") {
    return (
      <svg className="game-stage" viewBox="0 0 320 110" role="img" aria-label="Mirror">
        <text x="70" y="64" textAnchor="middle" fontSize="36">
          {level.mark === "right" ? "→" : level.mark}
        </text>
        <rect x="150" y="16" width="10" height="78" fill="#9bb7c9" stroke="#2b2118" />
        <text x="230" y="64" textAnchor="middle" fontSize="28">
          ?
        </text>
      </svg>
    );
  }
  if (level.kind === "shadow") {
    return (
      <svg className="game-stage" viewBox="0 0 320 110" role="img" aria-label="Shadow">
        <circle cx="40" cy="40" r="16" fill="#e0b84a" />
        <rect x="130" y="48" width="50" height="28" fill="#6b4a2b" />
        <ellipse cx="210" cy="78" rx="36" ry="8" fill="#2b2118" opacity="0.35" />
      </svg>
    );
  }
  if (level.kind === "pattern") {
    return (
      <svg className="game-stage" viewBox="0 0 320 90" role="img" aria-label="Pattern">
        {(level.seq ?? []).map((item, index) => (
          <text key={item + index} x={36 + index * 56} y="54" textAnchor="middle" fontSize="24">
            {item}
          </text>
        ))}
      </svg>
    );
  }
  return (
    <svg className="game-stage" viewBox="0 0 320 100" role="img" aria-label="Safe">
      <circle cx="160" cy="50" r="36" fill="#6d655c" stroke="#2b2118" strokeWidth="3" />
      <circle cx="160" cy="50" r="8" fill="#d7c49a" />
      <text x="160" y="96" textAnchor="middle" fontSize="12">
        Note padho, dial ghumao
      </text>
    </svg>
  );
}

export function CrimeIq() {
  const [index, setIndex] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [hints, setHints] = useState(0);
  const [hinted, setHinted] = useState(false);
  const [spin, setSpin] = useState(false);
  const [message, setMessage] = useState("Vault ke gear padho. Sahi jawab pe gears ghoomenge.");
  const [startedAt] = useState(() => Date.now());
  const [now, setNow] = useState(Date.now());
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (done) return;
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [done]);

  const level = CRIME_LEVELS[index];
  const seconds = Math.max(0, Math.floor((now - startedAt) / 1000));

  function choose(choice: string) {
    if (done || spin) return;
    if (choice === level.answer) {
      setSpin(true);
      setMessage("Sahi. Gears ghoom rahe hain.");
      window.setTimeout(() => {
        setSpin(false);
        setHinted(false);
        if (index + 1 >= CRIME_LEVELS.length) {
          setDone(true);
          setMessage("Vault khul gaya. Saare puzzle clear.");
        } else {
          setIndex((current) => current + 1);
          setMessage("Agla puzzle.");
        }
      }, 800);
      return;
    }
    setMistakes((current) => current + 1);
    setMessage("Galat. Gear ruke. Phir socho.");
  }

  return (
    <div>
      <p className="stamp">Puzzle</p>
      <h1 className="font-serif mt-3 text-4xl">Crime IQ</h1>
      <p className="mt-2 text-sm">Fictional vault puzzles. Level {Math.min(index + 1, CRIME_LEVELS.length)} / {CRIME_LEVELS.length}</p>
      {!done && (
        <CaseHud
          clock={clockLabel(seconds)}
          message={hinted ? level.hint : message}
          hints={hints}
          onHint={() => {
            if (hinted) return;
            setHinted(true);
            setHints((current) => current + 1);
          }}
        />
      )}
      {!done && level && (
        <>
          <div className="mt-3">
            <CrimeArt level={level} spin={spin} />
          </div>
          <p className="mt-3 text-sm leading-6">{level.prompt}</p>
          <div className="mt-3 grid gap-2">
            {level.choices.map((choice) => (
              <button key={choice.id} className="case-note tap w-full px-3 text-left" onClick={() => choose(choice.id)}>
                {choice.label}
              </button>
            ))}
          </div>
        </>
      )}
      {done && (
        <GameResult
          title="Crime IQ"
          gameId="crime-iq"
          seconds={seconds}
          mistakes={mistakes}
          hints={hints}
          grid={crimeGrid(CRIME_LEVELS.length, mistakes)}
          won
        />
      )}
    </div>
  );
}
