"use client";

import { useEffect, useState } from "react";
import { CaseHud } from "@/components/case-hud";
import { GameResult } from "@/components/game-result";
import { ANOMALY_SCENES, type AnomalyScene } from "@/lib/anomaly-game";

function SceneArt({ scene }: { scene: AnomalyScene }) {
  if (scene.kind === "study") {
    return (
      <svg className="game-stage" viewBox="0 0 320 240" role="img" aria-label="Study">
        <rect width="320" height="240" fill="#e4d0a4" />
        <rect x="0" y="168" width="320" height="72" fill="#c4a574" />
        <rect x="14" y="22" width="78" height="86" fill="#1d2a44" stroke="#2b2118" strokeWidth="3" />
        <circle cx="36" cy="42" r="7" fill="#f3e6c4" />
        <circle cx="68" cy="70" r="12" fill="#e0b84a" />
        <rect x="108" y="28" width="62" height="78" rx="4" fill="#d5e2ea" stroke="#6b4a2b" strokeWidth="4" />
        <path d="M118 88c12-22 30-22 42 0" fill="#3f6b3a" />
        <rect x="176" y="36" width="8" height="78" fill="#6b4a2b" />
        <circle cx="198" cy="62" r="20" fill="#f6ecd4" stroke="#2b2118" strokeWidth="2" />
        <line x1="198" y1="62" x2="198" y2="46" stroke="#2b2118" strokeWidth="2" />
        <line x1="198" y1="62" x2="198" y2="48" stroke="#8b2e1f" strokeWidth="2" />
        <rect x="236" y="70" width="70" height="62" fill="#f7edd4" stroke="#2b2118" />
        <text x="271" y="88" textAnchor="middle" fontSize="11">
          FEB
        </text>
        <text x="271" y="112" textAnchor="middle" fontSize="16">
          30
        </text>
        <rect x="188" y="128" width="14" height="36" fill="#8b2e1f" />
        <ellipse cx="176" cy="168" rx="20" ry="6" fill="#2b2118" opacity="0.35" />
        <rect x="36" y="176" width="248" height="14" fill="#6b4a2b" />
        <rect x="48" y="190" width="18" height="28" fill="#5c4632" />
        <rect x="250" y="190" width="18" height="28" fill="#5c4632" />
      </svg>
    );
  }
  if (scene.kind === "platform") {
    return (
      <svg className="game-stage" viewBox="0 0 320 240" role="img" aria-label="Platform">
        <rect width="320" height="240" fill="#d7c49a" />
        <rect x="0" y="0" width="320" height="70" fill="#2a3348" />
        <rect x="14" y="18" width="86" height="40" fill="#f6ecd4" stroke="#2b2118" />
        <text x="57" y="42" textAnchor="middle" fontSize="12">
          KAL 32
        </text>
        <circle cx="232" cy="40" r="22" fill="#f6ecd4" stroke="#2b2118" />
        <text x="232" y="44" textAnchor="middle" fontSize="11">
          12:70
        </text>
        <rect x="268" y="78" width="10" height="42" fill="#6b4a2b" />
        <circle cx="273" cy="72" r="9" fill="#e0b84a" />
        <rect x="132" y="108" width="108" height="32" rx="4" fill="#5c4632" />
        <rect x="146" y="116" width="18" height="12" fill="#d7e4ea" />
        <rect x="172" y="116" width="18" height="12" fill="#d7e4ea" />
        <rect x="198" y="116" width="18" height="12" fill="#d7e4ea" />
        <line x1="16" y1="176" x2="304" y2="176" stroke="#2b2118" strokeWidth="4" />
        <line x1="16" y1="188" x2="304" y2="188" stroke="#2b2118" strokeWidth="4" />
        <circle cx="96" cy="142" r="11" fill="#2b2118" />
        <rect x="88" y="154" width="16" height="30" fill="#2b2118" />
        <ellipse cx="62" cy="206" rx="20" ry="6" fill="#2b2118" opacity="0.32" />
        <ellipse cx="128" cy="206" rx="20" ry="6" fill="#2b2118" opacity="0.32" />
      </svg>
    );
  }
  return (
    <svg className="game-stage" viewBox="0 0 320 240" role="img" aria-label="Kitchen">
      <rect width="320" height="240" fill="#ead9b4" />
      <rect x="0" y="168" width="320" height="72" fill="#cbb892" />
      <rect x="16" y="52" width="58" height="70" fill="#d7e4ea" stroke="#6b4a2b" strokeWidth="4" />
      <rect x="188" y="150" width="28" height="22" rx="4" fill="#8b2e1f" />
      <rect x="112" y="22" width="78" height="42" fill="#f7edd4" stroke="#2b2118" />
      <text x="151" y="40" textAnchor="middle" fontSize="11">
        MARCH
      </text>
      <text x="151" y="56" textAnchor="middle" fontSize="14">
        32
      </text>
      <circle cx="252" cy="46" r="20" fill="#f6ecd4" stroke="#2b2118" />
      <text x="252" y="50" textAnchor="middle" fontSize="11">
        4:60
      </text>
      <rect x="58" y="148" width="86" height="16" fill="#5c4632" />
      <rect x="78" y="118" width="40" height="30" fill="#b9d7ea" stroke="#2b2118" />
      <path d="M86 140h24" stroke="#e8f4ff" strokeWidth="3" />
      <rect x="188" y="112" width="34" height="28" rx="4" fill="#8a8175" />
      <path d="M205 112c10-18 10-32 0-44" stroke="#4d7ea8" fill="none" strokeWidth="4" />
      <circle cx="205" cy="62" r="5" fill="#4d7ea8" />
    </svg>
  );
}

export function AnomalyGame() {
  const [sceneIndex, setSceneIndex] = useState(0);
  const [found, setFound] = useState<string[]>([]);
  const [hearts, setHearts] = useState(3);
  const [mistakes, setMistakes] = useState(0);
  const [hints, setHints] = useState(0);
  const [message, setMessage] = useState("Paanch galat cheezein tap karo.");
  const [startedAt] = useState(() => Date.now());
  const [now, setNow] = useState(Date.now());
  const [left, setLeft] = useState(90);
  const [done, setDone] = useState(false);
  const [won, setWon] = useState(false);

  const scene = ANOMALY_SCENES[sceneIndex];

  useEffect(() => {
    if (done) return;
    const id = window.setInterval(() => {
      setNow(Date.now());
      setLeft((current) => {
        if (current <= 1) {
          setDone(true);
          setWon(false);
          setMessage("Time khatam.");
          return 0;
        }
        return current - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [done, sceneIndex]);

  function tap(id: string) {
    if (done || found.includes(id)) return;
    const next = [...found, id];
    setFound(next);
    setMessage("Yeh galat hai. Pakad liya.");
    if (next.length < scene.spots.length) return;
    if (sceneIndex + 1 < ANOMALY_SCENES.length) {
      setSceneIndex((current) => current + 1);
      setFound([]);
      setLeft(90);
      setMessage("Agli scene. Phir paanch galtiyan.");
      return;
    }
    setDone(true);
    setWon(true);
    setMessage("Teeno scene saaf.");
  }

  function miss() {
    if (done) return;
    const next = hearts - 1;
    setHearts(next);
    setMistakes((current) => current + 1);
    setMessage("Yahan kuch galat nahi.");
    if (next <= 0) {
      setDone(true);
      setWon(false);
    }
  }

  const seconds = Math.max(0, Math.floor((now - startedAt) / 1000));

  return (
    <div>
      <p className="stamp">Spot</p>
      <h1 className="font-serif mt-3 text-4xl">Something Isn&apos;t Right</h1>
      <p className="mt-2 text-sm">
        Fictional scene. {scene.title}. Mile: {found.length}/5
      </p>
      {!done && (
        <CaseHud
          hearts={hearts}
          clock={`0:${String(left).padStart(2, "0")}`}
          message={message}
          hints={hints}
          onHint={() => {
            const hidden = scene.spots.find((spot) => !found.includes(spot.id));
            if (!hidden) return;
            setHints((current) => current + 1);
            setMessage(`Hint: ${hidden.label}`);
          }}
        />
      )}
      {!done && (
        <div className="relative mt-3" onClick={miss}>
          <SceneArt scene={scene} />
          {scene.spots.map((spot) => (
            <button
              key={spot.id}
              type="button"
              aria-label={spot.label}
              className={`hotspot ${found.includes(spot.id) ? "hotspot-found" : ""}`}
              style={{ left: `${spot.x}%`, top: `${spot.y}%`, transform: "translate(-50%, -50%)" }}
              onClick={(event) => {
                event.stopPropagation();
                tap(spot.id);
              }}
            />
          ))}
        </div>
      )}
      {done && (
        <GameResult
          title="Something Isn't Right"
          gameId="something-isnt-right"
          seconds={seconds}
          mistakes={mistakes}
          hints={hints}
          grid={`${"🟩".repeat(Math.min(sceneIndex + (won ? 1 : 0), 3))}${"❤️".repeat(hearts)}`}
          won={won}
        />
      )}
    </div>
  );
}
