"use client";

import { useEffect, useState } from "react";
import { CaseHud, clockLabel } from "@/components/case-hud";
import { GameResult } from "@/components/game-result";
import { WITNESS_SCENES } from "@/lib/witness-game";

function OfficeScene() {
  return (
    <svg className="game-stage" viewBox="0 0 320 220" role="img" aria-label="Station office">
      <rect width="320" height="220" fill="#e7d7b0" />
      <circle cx="250" cy="42" r="22" fill="#f6ecd4" stroke="#2b2118" />
      <line x1="250" y1="42" x2="250" y2="28" stroke="#2b2118" />
      <line x1="250" y1="42" x2="262" y2="48" stroke="#2b2118" />
      <text x="250" y="78" textAnchor="middle" fontSize="10">
        3:15
      </text>
      <rect x="40" y="110" width="150" height="16" fill="#6b4a2b" />
      <circle cx="70" cy="102" r="8" fill="#f6ecd4" stroke="#2b2118" />
      <circle cx="110" cy="102" r="8" fill="#f6ecd4" stroke="#2b2118" />
      <circle cx="150" cy="102" r="8" fill="#f6ecd4" stroke="#2b2118" />
      <rect x="210" y="120" width="50" height="36" fill="#8a6a32" />
      <ellipse cx="235" cy="112" rx="16" ry="8" fill="#2f4f7a" />
      <rect x="24" y="176" width="70" height="22" fill="#f3e6c4" stroke="#2b2118" />
      <text x="58" y="191" textAnchor="middle" fontSize="9">
        akhbaar
      </text>
      <rect x="280" y="96" width="10" height="28" fill="#8b2e1f" />
      <circle cx="285" cy="90" r="8" fill="#e0b84a" />
    </svg>
  );
}

function KitchenScene() {
  return (
    <svg className="game-stage" viewBox="0 0 320 220" role="img" aria-label="Haveli kitchen">
      <rect width="320" height="220" fill="#ead9b4" />
      <circle cx="48" cy="36" r="18" fill="#f6ecd4" stroke="#2b2118" />
      <line x1="48" y1="36" x2="48" y2="24" stroke="#2b2118" />
      <line x1="48" y1="36" x2="60" y2="42" stroke="#2b2118" />
      <text x="48" y="66" textAnchor="middle" fontSize="10">
        7:45
      </text>
      <rect x="90" y="120" width="120" height="18" fill="#5c4632" />
      <rect x="108" y="96" width="28" height="24" fill="#8a8175" />
      <rect x="156" y="92" width="32" height="28" fill="#8a8175" />
      <rect x="230" y="108" width="36" height="28" rx="6" fill="#8b2e1f" />
      <rect x="248" y="150" width="48" height="60" fill="#6b4a2b" />
      <ellipse cx="236" cy="196" rx="16" ry="10" fill="#2b2118" />
      <text x="236" y="214" textAnchor="middle" fontSize="9">
        billi
      </text>
      <line x1="70" y1="188" x2="96" y2="188" stroke="#2b2118" strokeWidth="3" />
    </svg>
  );
}

export function WitnessGame() {
  const [sceneIndex, setSceneIndex] = useState(0);
  const [phase, setPhase] = useState<"look" | "ask" | "done">("look");
  const [left, setLeft] = useState(30);
  const [qIndex, setQIndex] = useState(0);
  const [hearts, setHearts] = useState(3);
  const [mistakes, setMistakes] = useState(0);
  const [hints, setHints] = useState(0);
  const [hinted, setHinted] = useState(false);
  const [correct, setCorrect] = useState(0);
  const [message, setMessage] = useState("Scene 30 second dekho. Phir sawaal aayenge.");
  const [startedAt] = useState(() => Date.now());
  const [now, setNow] = useState(Date.now());
  const [won, setWon] = useState(false);

  const scene = WITNESS_SCENES[sceneIndex];
  const question = scene?.questions[qIndex];
  const seconds = Math.max(0, Math.floor((now - startedAt) / 1000));

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (phase !== "look") return;
    setLeft(30);
    const id = window.setInterval(() => {
      setLeft((current) => {
        if (current <= 1) {
          window.clearInterval(id);
          setPhase("ask");
          setMessage("Scene gayab. Ab yaad se jawab do.");
          return 0;
        }
        return current - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [phase, sceneIndex]);

  function answer(choice: string) {
    if (!question || phase !== "ask") return;
    if (choice === question.answer) {
      setCorrect((current) => current + 1);
      setHinted(false);
      if (qIndex + 1 < scene.questions.length) {
        setQIndex((current) => current + 1);
        setMessage("Sahi. Agla sawaal.");
        return;
      }
      if (sceneIndex + 1 < WITNESS_SCENES.length) {
        setSceneIndex((current) => current + 1);
        setQIndex(0);
        setPhase("look");
        setMessage("Agli scene. 30 second.");
        return;
      }
      setWon(true);
      setPhase("done");
      setMessage("Teenon scene yaad rahe.");
      return;
    }
    const nextHearts = hearts - 1;
    setHearts(nextHearts);
    setMistakes((current) => current + 1);
    setMessage("Yeh detail match nahi hui.");
    if (nextHearts <= 0) {
      setPhase("done");
      setWon(false);
    }
  }

  return (
    <div>
      <p className="stamp">Memory</p>
      <h1 className="font-serif mt-3 text-4xl">30-Second Witness</h1>
      <p className="mt-2 text-sm">Fictional scenes. {scene?.title}</p>
      {phase !== "done" && (
        <CaseHud
          hearts={hearts}
          clock={phase === "look" ? `0:${String(left).padStart(2, "0")}` : clockLabel(seconds)}
          message={hinted && scene ? scene.hint : message}
          hints={hints}
          onHint={() => {
            if (hinted) return;
            setHinted(true);
            setHints((current) => current + 1);
          }}
        />
      )}
      {phase === "look" && scene && (
        <div className="mt-3">
          {scene.kind === "photo" && scene.image ? (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="witness-scene" src={scene.image} alt="Waiting room scene" width={640} height={1138} />
            </>
          ) : scene.kind === "office" ? (
            <OfficeScene />
          ) : (
            <KitchenScene />
          )}
        </div>
      )}
      {phase === "ask" && question && (
        <div className="mt-3">
          <p className="text-sm leading-6">{question.prompt}</p>
          <div className="mt-3 grid gap-2">
            {question.choices.map((choice) => (
              <button key={choice.id} className="case-note tap w-full px-3 text-left" onClick={() => answer(choice.id)}>
                {choice.label}
              </button>
            ))}
          </div>
        </div>
      )}
      {phase === "done" && (
        <GameResult
          title="30-Second Witness"
          gameId="30-second-witness"
          seconds={seconds}
          mistakes={mistakes}
          hints={hints}
          grid={`${"🟩".repeat(Math.min(correct, 8))}${"❤️".repeat(hearts)}`}
          won={won}
        />
      )}
    </div>
  );
}
