"use client";

import { useEffect, useMemo, useState } from "react";
import { GameResult } from "@/components/game-result";
import { RoomScene } from "@/components/room-scene";
import {
  ITEM_DETAIL,
  ITEM_LABEL,
  WALLS,
  applyHint,
  combineItems,
  enterLatchCode,
  enterSafeCode,
  freshRoom,
  isRoomState,
  managerNote,
  placeLetter,
  resultGrid,
  rotateLetter,
  setSwitch,
  tapRoom,
  tuneRadio,
  type RoomItem,
  type RoomState,
  type WallId,
} from "@/lib/room-404";

const SAVE_KEY = "cg_room404_v2";
const LETTERS: RoomItem[] = ["letter-a", "letter-b", "letter-c", "letter-d"];

function beep(kind: "click" | "ok" | "paper", muted: boolean) {
  if (muted || typeof window === "undefined") return;
  const AudioCtx = window.AudioContext || (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return;
  const ctx = new AudioCtx();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = kind === "paper" ? "triangle" : "square";
  osc.frequency.value = kind === "ok" ? 520 : kind === "paper" ? 180 : 240;
  gain.gain.value = 0.03;
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start();
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.12);
  osc.stop(ctx.currentTime + 0.13);
  window.setTimeout(() => ctx.close().catch(() => undefined), 200);
}

export function Room404() {
  const [state, setState] = useState<RoomState>(() => freshRoom());
  const [held, setHeld] = useState<RoomItem | null>(null);
  const [focus, setFocus] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const [latch, setLatch] = useState("");
  const [now, setNow] = useState(Date.now());
  const [ready, setReady] = useState(false);
  const [muted, setMuted] = useState(false);
  const [journalOpen, setJournalOpen] = useState(false);
  const [letterOpen, setLetterOpen] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as unknown;
        if (isRoomState(parsed)) setState(parsed);
      }
      setMuted(localStorage.getItem("cg_room404_mute") === "1");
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

  useEffect(() => {
    if (!state.done) return;
    setFocus(null);
    window.setTimeout(() => document.getElementById("room-result")?.scrollIntoView({ block: "center" }), 50);
  }, [state.done]);

  const seconds = Math.max(0, Math.floor((now - state.startedAt) / 1000));
  const warning = managerNote(seconds);
  const grid = useMemo(() => resultGrid(state), [state]);
  const lettersFound = LETTERS.every((item) => state.inventory.includes(item) || state.letterSlots.includes(item) || state.flags.letterDone);

  function commit(next: RoomState, sound: "click" | "ok" | "paper" = "click") {
    setState(next);
    if (next.message !== state.message) beep(next.mistakes > state.mistakes ? "click" : sound, muted);
  }

  function inspect(id: string) {
    setFocus(id);
    if (held) {
      commit(tapRoom(state, id, held), "ok");
      setHeld(null);
      return;
    }
    commit(tapRoom(state, id), id.startsWith("letter") || id === "pillow" ? "paper" : "click");
  }

  function go(wall: WallId) {
    setState((current) => ({ ...current, wall }));
    setFocus(null);
  }

  function shift(step: number) {
    const index = WALLS.findIndex((wall) => wall.id === state.wall);
    const next = WALLS[(index + step + WALLS.length) % WALLS.length];
    if (next) go(next.id);
  }

  if (!ready) return <div className="skeleton" />;

  return (
    <div>
      <p className="stamp">Escape Room</p>
      <h1 className="font-serif mt-3 text-4xl">Room 404</h1>
      <p className="mt-2 text-[17px] leading-7">
        Darwaza lock. Pillow pe unsent confession. Night manager ke lautne se pehle nikalna hai.
      </p>
      <p className="font-type mt-2 text-sm">
        {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, "0")} · Hints {state.hints} · Galtiyan {state.mistakes}
      </p>
      {warning && <p className="case-slip mt-2 px-3 py-2 text-sm">{warning}</p>}

      <div className="mt-3 flex items-center justify-between gap-2">
        <button className="chip tap px-3 text-sm" data-room="prev" onClick={() => shift(-1)} aria-label="Pichhli deewar">
          ←
        </button>
        <p className="font-type text-center text-sm">{WALLS.find((wall) => wall.id === state.wall)?.label}</p>
        <button className="chip tap px-3 text-sm" data-room="next" onClick={() => shift(1)} aria-label="Agli deewar">
          →
        </button>
      </div>

      <div
        className="mt-2"
        onTouchStart={(event) => {
          const x = event.changedTouches[0]?.clientX ?? 0;
          event.currentTarget.dataset.x = String(x);
        }}
        onTouchEnd={(event) => {
          const start = Number(event.currentTarget.dataset.x ?? 0);
          const end = event.changedTouches[0]?.clientX ?? start;
          if (end - start > 50) shift(-1);
          if (start - end > 50) shift(1);
        }}
      >
        <RoomScene state={state} onInspect={inspect} />
      </div>

      <p className="case-slip mt-3 px-3 py-2 text-base leading-6" aria-live="polite">
        {state.message}
      </p>

      {focus && (
        <section className="case-file room-closeup" data-room-focus={focus}>
          <p className="font-type text-xs uppercase tracking-wide">Close-up</p>
          <h2 className="font-serif mt-1 text-2xl">{focusLabel(focus)}</h2>
          <p className="mt-2 text-[17px] leading-7">{state.message}</p>
          {focus === "safe" && !state.flags.safeOpen && (
            <CodeRow value={code} onChange={setCode} label="Safe code" action="Safe kholo" onSubmit={() => commit(enterSafeCode(state, code), "ok")} />
          )}
          {focus === "door" && state.flags.pinIn && !state.flags.latchOpen && (
            <CodeRow value={latch} onChange={setLatch} label="Latch code" action="Latch" onSubmit={() => commit(enterLatchCode(state, latch), "ok")} />
          )}
          {focus === "radio" && (
            <div className="mt-3 flex items-center gap-2">
              <button className="chip tap px-3" data-room="radio-down" onClick={() => commit(tuneRadio(state, state.radio - 1))}>
                −
              </button>
              <p className="font-type flex-1 text-center text-xl">{state.radio}</p>
              <button className="chip tap px-3" data-room="radio-up" onClick={() => commit(tuneRadio(state, state.radio + 1))}>
                +
              </button>
            </div>
          )}
          {focus === "switches" && (
            <div className="mt-3 grid grid-cols-3 gap-2">
              {state.switches.map((on, index) => (
                <button key={index} className={`case-note tap ${on ? "case-note-on" : ""}`} data-room={`switch-${index}`} onClick={() => commit(setSwitch(state, index), "ok")}>
                  {on ? "Up" : "Down"}
                </button>
              ))}
            </div>
          )}
          {focus === "mirror" && state.flags.uvSeen && (
            <button className="chip tap mt-3 px-3 text-sm" data-room="mirror-read" onClick={() => commit(tapRoom(state, "mirror"), "paper")}>
              Mirror view palto
            </button>
          )}
          <button className="chip tap mt-3 px-3 text-sm" onClick={() => setFocus(null)}>
            Wapas
          </button>
        </section>
      )}

      <div className="mt-3 flex flex-wrap gap-2">
        <button className="chip tap px-3 text-sm" data-room="letter" onClick={() => setLetterOpen((open) => !open)}>
          Khat {lettersFound ? "jodo" : "ke tukde"}
        </button>
        <button className="chip tap px-3 text-sm" onClick={() => setJournalOpen((open) => !open)}>
          Journal
        </button>
        <button
          className="chip tap px-3 text-sm"
          onClick={() => {
            const next = !muted;
            setMuted(next);
            localStorage.setItem("cg_room404_mute", next ? "1" : "0");
          }}
        >
          {muted ? "Sound off" : "Sound on"}
        </button>
      </div>

      {letterOpen && (
        <section className="case-file mt-3">
          <h2 className="font-serif text-2xl">Phata hua khat</h2>
          <p className="mt-1 text-sm">Tukda chuno, ghumao, phir khaali jagah pe rakho.</p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {state.letterSlots.map((slot, index) => (
              <button
                key={index}
                className="case-note tap min-h-20 text-left"
                data-room={`slot-${index}`}
                onDragOver={(event) => event.preventDefault()}
                onDrop={(event) => {
                  event.preventDefault();
                  const piece = (held ?? event.dataTransfer.getData("text/plain")) as RoomItem;
                  if (piece?.startsWith("letter-")) {
                    commit(placeLetter(state, piece, index), "paper");
                    setHeld(null);
                  }
                }}
                onClick={() => {
                  if (held && held.startsWith("letter-")) {
                    commit(placeLetter(state, held, index), "paper");
                    setHeld(null);
                    return;
                  }
                  if (slot) {
                    setState((current) => ({
                      ...current,
                      letterSlots: current.letterSlots.map((entry, slotIndex) => (slotIndex === index ? null : entry)),
                      inventory: current.inventory.includes(slot) ? current.inventory : [...current.inventory, slot],
                      message: `${ITEM_LABEL[slot]} wapas haath mein.`,
                    }));
                    setHeld(slot);
                  }
                }}
              >
                {slot ? (
                  <span style={{ display: "inline-block", transform: `rotate(${state.letterRot[slot] ?? 0}deg)` }}>{ITEM_LABEL[slot]}</span>
                ) : (
                  `Jagah ${index + 1}`
                )}
              </button>
            ))}
          </div>
          {held?.startsWith("letter-") && (
            <button className="chip tap mt-2 px-3 text-sm" data-room="rotate" onClick={() => commit(rotateLetter(state, held), "paper")}>
              Tukda ghumao
            </button>
          )}
          {state.flags.letterDone && <p className="mt-3 text-[17px] leading-7">{state.journal.find((line) => line.startsWith("Khat jud"))}</p>}
        </section>
      )}

      {journalOpen && (
        <section className="case-file mt-3">
          <h2 className="font-serif text-2xl">Journal</h2>
          <ul className="mt-2 space-y-2">
            {state.journal.map((line) => (
              <li key={line} className="case-slip px-3 py-2 text-sm leading-6">
                {line}
              </li>
            ))}
          </ul>
        </section>
      )}

      <p className="mt-4 text-sm font-semibold">Inventory</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {state.inventory.length === 0 && <p className="text-sm text-[var(--muted)]">Khaali. Cheez uthao, examine karo, zarurat ho to jodo.</p>}
        {state.inventory.map((item) => (
          <button
            key={item}
            data-item={item}
            className={`case-note tap px-3 text-sm ${held === item ? "case-note-on" : ""}`}
            draggable={item.startsWith("letter-")}
            onDragStart={(event) => {
              setHeld(item);
              event.dataTransfer.setData("text/plain", item);
            }}
            onClick={() => {
              setHeld(held === item ? null : item);
              setState((current) => ({ ...current, message: ITEM_DETAIL[item] }));
            }}
          >
            {ITEM_LABEL[item]}
          </button>
        ))}
      </div>
      {held && (
        <div className="mt-2 flex flex-wrap gap-2">
          <button
            className="chip tap px-3 text-sm"
            data-room="combine"
            onClick={() => {
              const other = state.inventory.find((item) => item !== held && (item === "string" || item === "paperclip"));
              if (!other) {
                setState((current) => ({ ...current, message: "Jodne ke liye doosri cheez inventory mein chahiye." }));
                return;
              }
              if (held !== "string" && held !== "paperclip") {
                setState((current) => ({ ...current, message: "Hook ke liye dhaaga aur paperclip chahiye." }));
                return;
              }
              commit(combineItems(state, held, other), "ok");
              setHeld(null);
            }}
          >
            Jodo
          </button>
          <p className="text-sm leading-6">{ITEM_DETAIL[held]}</p>
        </div>
      )}

      <div className="mt-3 flex flex-wrap gap-2">
        <button className="chip tap px-3 text-sm" data-room="hint" onClick={() => commit(applyHint(state))}>
          Hint, 5 XP
        </button>
        <button
          className="chip tap px-3 text-sm"
          onClick={() => {
            setState(freshRoom());
            setHeld(null);
            setFocus(null);
            setCode("");
            setLatch("");
            setNow(Date.now());
          }}
        >
          Naya khel
        </button>
      </div>

      {state.done && (
        <div id="room-result" className="room-door-open mt-4">
          <p className="stamp">Darwaza khul gaya</p>
          <GameResult title="Room 404" gameId="room-404" seconds={seconds} mistakes={state.mistakes} hints={state.hints} grid={grid} won />
        </div>
      )}
    </div>
  );
}

function focusLabel(id: string) {
  const labels: Record<string, string> = {
    pillow: "Pillow",
    clock: "Clock",
    photo: "Photo",
    lamp: "Lamp",
    rug: "Rug",
    brochure: "Brochure",
    book: "Book",
    radio: "Radio",
    paperclip: "Paperclip",
    drawer: "Drawer",
    safe: "Safe",
    "frame-left": "Tedha frame",
    "frame-mid": "Beech wala portrait",
    switches: "Switches",
    wardrobe: "Almari",
    mirror: "Mirror",
    vent: "Vent",
    door: "Darwaza",
  };
  return labels[id] ?? id;
}

function CodeRow({
  value,
  onChange,
  label,
  action,
  onSubmit,
}: {
  value: string;
  onChange: (value: string) => void;
  label: string;
  action: string;
  onSubmit: () => void;
}) {
  return (
    <div className="mt-3 grid gap-2">
      <input
        className="min-h-11 w-full border px-3"
        inputMode="numeric"
        value={value}
        onChange={(event) => onChange(event.target.value.replace(/\D/g, "").slice(0, 4))}
        placeholder={label}
        aria-label={label}
      />
      <button className="gradient-btn tap px-4" onClick={onSubmit}>
        {action}
      </button>
    </div>
  );
}
