"use client";

import { useEffect, useMemo, useState } from "react";
import { GameResult } from "@/components/game-result";
import {
  enterSafeCode,
  freshRoom,
  tapRoom,
  applyHint,
  type RoomItem,
  type RoomState,
} from "@/lib/room-404";

const SAVE_KEY = "cg_room404";

const SPOTS: Array<{ id: string; label: string; style: React.CSSProperties }> = [
  { id: "clock", label: "Clock", style: { left: "6%", top: "22%" } },
  { id: "photo", label: "Photo", style: { left: "36%", top: "24%" } },
  { id: "wardrobe", label: "Almari", style: { left: "68%", top: "34%" } },
  { id: "lamp", label: "Lamp", style: { left: "8%", top: "48%" } },
  { id: "book", label: "Book", style: { left: "40%", top: "50%" } },
  { id: "drawer", label: "Drawer", style: { left: "66%", top: "54%" } },
  { id: "safe", label: "Safe", style: { left: "12%", top: "82%" } },
  { id: "rug", label: "Rug", style: { left: "44%", top: "84%" } },
  { id: "door", label: "Door", style: { left: "72%", top: "86%" } },
];

const ITEM_LABEL: Record<RoomItem, string> = {
  "small-key": "Chhoti key",
  battery: "Battery",
  "drawer-note": "Drawer note",
  "brass-key": "Brass key",
};

export function Room404() {
  const [state, setState] = useState<RoomState>(() => freshRoom());
  const [held, setHeld] = useState<RoomItem | null>(null);
  const [code, setCode] = useState("");
  const [now, setNow] = useState(Date.now());
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (raw) setState(JSON.parse(raw) as RoomState);
    } catch {
      /* ignore */
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    localStorage.setItem(SAVE_KEY, JSON.stringify(state));
  }, [ready, state]);

  useEffect(() => {
    if (state.done) return;
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [state.done]);

  const seconds = Math.max(0, Math.floor((now - state.startedAt) / 1000));
  const grid = useMemo(() => {
    const marks = ["clock", "photo", "drawerSeen", "book", "safeOpen", "doorOpen"].map((flag) =>
      state.flags[flag] ? "🟩" : state.mistakes > 0 ? "🟨" : "⬛",
    );
    return marks.join("");
  }, [state]);

  function tap(id: string) {
    if (id === "rug" && state.flags.rugLifted) {
      setState((current) => tapRoom(current, "key"));
      return;
    }
    if (id === "safe") {
      setState((current) => tapRoom(current, "safe"));
      return;
    }
    setState((current) => tapRoom(current, id, held));
    setHeld(null);
  }

  if (!ready) return <div className="skeleton" />;

  return (
    <div>
      <p className="stamp">Escape Room</p>
      <h1 className="font-serif mt-3 text-4xl">Room 404</h1>
      <p className="mt-2 text-sm">
        Timer {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, "0")} · Hints {state.hints} · Galtiyan {state.mistakes}
      </p>
      <div className="relative mt-4 h-[420px] overflow-hidden border-2 border-black/40 bg-[#d9c08a]">
        <svg viewBox="0 0 360 420" className="absolute inset-0 h-full w-full" aria-hidden>
          <rect x="0" y="0" width="360" height="250" fill="#cbb07a" />
          <rect x="0" y="250" width="360" height="170" fill="#b08958" />
          <rect x="24" y="28" width="54" height="54" rx="27" fill="#f4e6c4" stroke="#1c140c" />
          <line x1="51" y1="55" x2="51" y2="38" stroke="#1c140c" strokeWidth="2" />
          <line x1="51" y1="55" x2="64" y2="55" stroke="#1c140c" strokeWidth="2" />
          <rect x="140" y="36" width="70" height="54" fill="#efe0b8" stroke="#1c140c" />
          <rect x="268" y="40" width="64" height="120" fill="#8d6238" stroke="#1c140c" />
          <rect x="36" y="150" width="28" height="46" fill="#f6e7b8" stroke="#1c140c" />
          <rect x="150" y="168" width="58" height="18" fill="#7a2e1f" />
          <rect x="250" y="190" width="78" height="36" fill="#6d4a2c" stroke="#1c140c" />
          <rect x="48" y="286" width="70" height="54" fill="#4d4a45" stroke="#1c140c" />
          <ellipse cx="180" cy="330" rx="54" ry="22" fill="#8f1d1d" opacity="0.75" />
          <rect x="286" y="270" width="48" height="110" fill="#5c3b24" stroke="#1c140c" />
        </svg>
        {SPOTS.map((spot) => (
          <button
            key={spot.id}
            className="tap absolute rounded-sm border border-black/30 bg-[#f8efd6]/90 px-2 text-xs"
            style={spot.style}
            onClick={() => tap(spot.id)}
          >
            {spot.label}
          </button>
        ))}
      </div>
      {state.flags.rugLifted && !state.flags.drawerOpen && !state.inventory.includes("small-key") && (
        <button className="chip tap mt-2 px-3 text-sm" onClick={() => setState((current) => tapRoom(current, "key"))}>
          Chhoti key uthao
        </button>
      )}
      <p className="mt-3 text-sm leading-6" aria-live="polite">
        {state.message}
      </p>
      <p className="mt-3 text-sm font-semibold">Inventory</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {state.inventory.length === 0 && <p className="text-sm text-[var(--muted)]">Abhi khaali hai. Cheez tap karke uthao, phir doosri cheez pe use karo.</p>}
        {state.inventory.map((item) => (
          <button key={item} className={`chip tap px-3 text-xs ${held === item ? "chip-on" : ""}`} onClick={() => setHeld(held === item ? null : item)}>
            {ITEM_LABEL[item]}
          </button>
        ))}
      </div>
      <div className="mt-3 flex gap-2">
        <input
          className="min-h-11 flex-1 border px-3"
          inputMode="numeric"
          value={code}
          onChange={(event) => setCode(event.target.value.replace(/\D/g, "").slice(0, 4))}
          placeholder="Safe code"
          aria-label="Safe code"
        />
        <button className="gradient-btn tap px-4" onClick={() => setState((current) => enterSafeCode(current, code))}>
          Lock
        </button>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <button className="chip tap px-3 text-sm" onClick={() => setState((current) => applyHint(current))}>
          Hint, 5 XP
        </button>
        <button
          className="chip tap px-3 text-sm"
          onClick={() => {
            const next = freshRoom();
            setState(next);
            setHeld(null);
            setCode("");
            setNow(Date.now());
          }}
        >
          Naya khel
        </button>
      </div>
      {state.done && (
        <GameResult
          title="Room 404"
          gameId="room-404"
          seconds={seconds}
          mistakes={state.mistakes}
          hints={state.hints}
          grid={grid}
          won
        />
      )}
    </div>
  );
}
