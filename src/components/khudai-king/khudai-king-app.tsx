"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { api } from "@/lib/client";
import {
  BEST_KEY,
  DIG_COLORS,
  GARAGE_KEY,
  MUTE_KEY,
  POWER_LABEL,
  cleanDriverName,
  formatClock,
  type PowerKind,
} from "@/lib/khudai-king/data";
import {
  awards,
  createMatch,
  endMatch,
  ranking,
  stepMatch,
  type ActionInput,
  type DriveInput,
  type Match,
} from "@/lib/khudai-king/sim";
import { KhudaiAudio } from "./audio";
import { KhudaiEngine } from "./engine";
import "./khudai-king.css";

type Screen = "menu" | "garage" | "play" | "result";

type Hud = {
  left: number;
  score: number;
  stress: number;
  power: PowerKind | null;
  bubble: string;
  popup: string;
  cheer: boolean;
  map: { x: number; z: number; color: string; player: boolean }[];
  spots: { x: number; z: number; open: boolean }[];
};

type Garage = { name: string; color: string };

declare global {
  interface Window {
    __khudai?: {
      screen: () => Screen;
      hud: () => Hud | null;
      end: () => void;
      digHere: () => void;
    };
  }
}

function readGarage(): Garage {
  try {
    const raw = localStorage.getItem(GARAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Garage;
      return { name: cleanDriverName(parsed.name), color: parsed.color || DIG_COLORS[0].hex };
    }
  } catch {
    /* ignore */
  }
  return { name: "Raja", color: DIG_COLORS[0].hex };
}

function readBest(): number {
  try {
    return Number(localStorage.getItem(BEST_KEY) || 0) || 0;
  } catch {
    return 0;
  }
}

async function shareResult(match: Match) {
  const player = match.diggers[0];
  const board = ranking(match);
  const prize = awards(match);
  const score = player?.score ?? 0;
  const text = `Khudai King: ${player?.name ?? "Raja"} ne ${score} points banaye. MVP ${prize.mvp.name}. https://doconfess.com/khel/khudai-king`;
  const canvas = document.createElement("canvas");
  canvas.width = 720;
  canvas.height = 960;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#7ec8f5";
    ctx.fillRect(0, 0, 720, 960);
    ctx.fillStyle = "#c6a36a";
    ctx.fillRect(0, 520, 720, 440);
    ctx.fillStyle = "#f0b429";
    ctx.font = "bold 64px Trebuchet MS, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("Khel khatam!", 360, 120);
    ctx.fillStyle = "#1d2430";
    ctx.font = "bold 36px Trebuchet MS, sans-serif";
    ctx.fillText(`${player?.name ?? "Raja"} · ${score}`, 360, 190);
    board.slice(0, 3).forEach((digger, index) => {
      ctx.fillStyle = index === 0 ? "#f0b429" : index === 1 ? "#d0d5dd" : "#d08a4c";
      ctx.fillRect(150 + index * 150, 280, 120, 80);
      ctx.fillStyle = "#1d2430";
      ctx.font = "bold 22px Trebuchet MS, sans-serif";
      ctx.fillText(`${index + 1}. ${digger.name}`, 210 + index * 150, 320);
      ctx.fillText(String(digger.score), 210 + index * 150, 348);
    });
    ctx.font = "bold 26px Trebuchet MS, sans-serif";
    ctx.fillText(`MVP: ${prize.mvp.name}`, 360, 430);
    ctx.fillText(`Kalesh-baaz: ${prize.kalesh.name}`, 360, 470);
    ctx.fillText(`Tod-fod: ${prize.smash.name}`, 360, 510);
    ctx.fillStyle = "#fff8e8";
    ctx.font = "bold 28px Trebuchet MS, sans-serif";
    ctx.fillText("doconfess.com/khel/khudai-king", 360, 620);
  }
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
  const file = blob ? new File([blob], "khudai-king.png", { type: "image/png" }) : null;
  try {
    if (file && navigator.canShare?.({ files: [file] })) {
      await navigator.share({ title: "Khudai King", text, files: [file] });
      return;
    }
    if (navigator.share) {
      await navigator.share({ title: "Khudai King", text });
      return;
    }
  } catch {
    /* user cancelled or share unsupported */
  }
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    /* ignore */
  }
  if (blob) {
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "khudai-king-result.png";
    link.click();
    URL.revokeObjectURL(link.href);
  }
}

export function KhudaiKingApp() {
  const [screen, setScreen] = useState<Screen>("menu");
  const [garage, setGarage] = useState<Garage>({ name: "Raja", color: DIG_COLORS[0].hex });
  const [best, setBest] = useState(0);
  const [soon, setSoon] = useState(false);
  const [muted, setMuted] = useState(false);
  const [portrait, setPortrait] = useState(false);
  const [hud, setHud] = useState<Hud | null>(null);
  const [result, setResult] = useState<Match | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const matchRef = useRef<Match | null>(null);
  const screenRef = useRef<Screen>("menu");
  const hudRef = useRef<Hud | null>(null);
  const portraitRef = useRef(false);
  screenRef.current = screen;
  portraitRef.current = portrait;

  useEffect(() => {
    setGarage(readGarage());
    setBest(readBest());
    try {
      setMuted(localStorage.getItem(MUTE_KEY) === "1");
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    const check = () => {
      const phone = window.matchMedia("(pointer: coarse)").matches || window.innerWidth < 920;
      setPortrait(phone && window.innerHeight > window.innerWidth);
    };
    check();
    window.addEventListener("resize", check);
    window.addEventListener("orientationchange", check);
    return () => {
      window.removeEventListener("resize", check);
      window.removeEventListener("orientationchange", check);
    };
  }, []);

  useEffect(() => {
    window.__khudai = {
      screen: () => screenRef.current,
      hud: () => hudRef.current,
      end: () => {
        if (matchRef.current) endMatch(matchRef.current);
      },
      digHere: () => {
        const match = matchRef.current;
        const player = match?.diggers[0];
        const spot = match?.spots.find((item) => item.dug < 1);
        if (!match || !player || !spot) return;
        player.x = spot.x;
        player.z = spot.z + 1.2;
      },
    };
    return () => {
      delete window.__khudai;
    };
  }, []);

  useEffect(() => {
    if (screen !== "play") return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const audio = new KhudaiAudio();
    audio.setMuted(muted);
    audio.unlock();
    const match = createMatch(garage.name, garage.color, Date.now() % 100000);
    matchRef.current = match;
    const engine = new KhudaiEngine(canvas);
    engine.ensureLayout(match);
    const keys = new Set<string>();
    const drive: DriveInput = { throttle: 0, steer: 0 };
    const stick = { x: 0, y: 0, active: false };
    let pending: ActionInput = {};
    let raf = 0;
    let last = performance.now();
    let hudAt = 0;
    let popup = "";
    let popupUntil = 0;
    let alive = true;

    const resize = () => {
      const parent = canvas.parentElement;
      engine.resize(parent?.clientWidth || window.innerWidth, parent?.clientHeight || window.innerHeight);
    };
    resize();

    const onKey = (event: KeyboardEvent, down: boolean) => {
      const key = event.key.toLowerCase();
      if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(key)) event.preventDefault();
      if (down) keys.add(key);
      else keys.delete(key);
      if (!down || event.repeat) return;
      if (key === " " || key === "j") pending.khodo = true;
      if (key === "e" || key === "u") pending.uthao = true;
      if (key === "q" || key === "i") pending.patko = true;
      if (key === "f" || key === "k") pending.kalesh = true;
      if (key === "r" || key === "shift") pending.power = true;
    };
    const keyDown = (event: KeyboardEvent) => onKey(event, true);
    const keyUp = (event: KeyboardEvent) => onKey(event, false);
    window.addEventListener("keydown", keyDown);
    window.addEventListener("keyup", keyUp);
    window.addEventListener("resize", resize);

    const buttons = canvas.parentElement?.querySelectorAll<HTMLButtonElement>("[data-act]");
    const press = (event: Event) => {
      const act = (event.currentTarget as HTMLButtonElement).dataset.act as keyof ActionInput | undefined;
      if (act) pending[act] = true;
    };
    buttons?.forEach((button) => button.addEventListener("pointerdown", press));

    const stickEl = canvas.parentElement?.querySelector<HTMLElement>("[data-stick]");
    const knob = stickEl?.querySelector<HTMLElement>("[data-knob]");
    const moveStick = (event: PointerEvent) => {
      if (!stickEl || !stick.active) return;
      const rect = stickEl.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      let dx = event.clientX - cx;
      let dy = event.clientY - cy;
      const max = rect.width * 0.32;
      const len = Math.hypot(dx, dy) || 1;
      if (len > max) {
        dx = (dx / len) * max;
        dy = (dy / len) * max;
      }
      stick.x = dx / max;
      stick.y = dy / max;
      if (knob) knob.style.transform = `translate(${dx}px, ${dy}px)`;
    };
    const stickDown = (event: PointerEvent) => {
      stick.active = true;
      stickEl?.setPointerCapture(event.pointerId);
      moveStick(event);
    };
    const stickUp = () => {
      stick.active = false;
      stick.x = 0;
      stick.y = 0;
      if (knob) knob.style.transform = "translate(0px, 0px)";
    };
    stickEl?.addEventListener("pointerdown", stickDown);
    stickEl?.addEventListener("pointermove", moveStick);
    stickEl?.addEventListener("pointerup", stickUp);
    stickEl?.addEventListener("pointercancel", stickUp);

    const powerBtn = canvas.parentElement?.querySelector<HTMLButtonElement>("[data-power]");
    const usePower = () => {
      pending.power = true;
    };
    powerBtn?.addEventListener("pointerdown", usePower);

    const loop = (now: number) => {
      if (!alive) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const keyThrottle = (keys.has("w") || keys.has("arrowup") ? 1 : 0) + (keys.has("s") || keys.has("arrowdown") ? -1 : 0);
      const keySteer = (keys.has("d") || keys.has("arrowright") ? 1 : 0) + (keys.has("a") || keys.has("arrowleft") ? -1 : 0);
      drive.throttle = stick.active ? -stick.y : keyThrottle;
      drive.steer = stick.active ? stick.x : keySteer;
      const paused = portraitRef.current;
      if (!paused) stepMatch(match, dt, drive, pending);
      pending = {};
      for (const event of match.events) {
        if (event.type === "dig") audio.play("dig");
        if (event.type === "find") {
          audio.play("find");
          if (event.id === "player") {
            popup = event.popup;
            popupUntil = match.time + 2.2;
          }
        }
        if (event.type === "pickup" && event.id === "player") audio.play("pickup");
        if (event.type === "smash") audio.play("smash");
        if (event.type === "taunt") audio.play("taunt");
        if (event.type === "cheer") audio.play("cheer");
        if (event.type === "power") audio.play("power");
        if (event.type === "mud" || event.type === "bump" || event.type === "snatch") audio.play("mud");
      }
      engine.sync(match, dt);
      if (now - hudAt > 90) {
        hudAt = now;
        const player = match.diggers[0];
        const speaker = match.diggers.find((item) => item.taunt && item.tauntUntil > match.time);
        const next: Hud = {
          left: match.left,
          score: player?.score ?? 0,
          stress: match.stress,
          power: player?.power ?? null,
          bubble: speaker?.taunt ? `${speaker.name}: ${speaker.taunt}` : "",
          popup: match.time < popupUntil ? popup : "",
          cheer: match.cheerUntil > match.time,
          map: match.diggers.map((item) => ({ x: item.x, z: item.z, color: item.color, player: item.isPlayer })),
          spots: match.spots.map((spot) => ({ x: spot.x, z: spot.z, open: spot.dug < 1 })),
        };
        hudRef.current = next;
        setHud(next);
      }
      if (match.over) {
        const player = match.diggers[0];
        const score = player?.score ?? 0;
        const previous = readBest();
        if (score > previous) {
          try {
            localStorage.setItem(BEST_KEY, String(score));
          } catch {
            /* ignore */
          }
          setBest(score);
        }
        setResult(match);
        setScreen("result");
        api("/api/khel", {
          method: "POST",
          body: JSON.stringify({ gameId: "khudai-king", seconds: 180, mistakes: 0, hints: 0, grid: `score:${score}` }),
        }).catch(() => undefined);
        return;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      window.removeEventListener("keydown", keyDown);
      window.removeEventListener("keyup", keyUp);
      window.removeEventListener("resize", resize);
      buttons?.forEach((button) => button.removeEventListener("pointerdown", press));
      stickEl?.removeEventListener("pointerdown", stickDown);
      stickEl?.removeEventListener("pointermove", moveStick);
      stickEl?.removeEventListener("pointerup", stickUp);
      stickEl?.removeEventListener("pointercancel", stickUp);
      powerBtn?.removeEventListener("pointerdown", usePower);
      engine.dispose();
    };
  }, [screen, garage, muted]);

  function saveGarage(next: Garage) {
    const clean = { name: cleanDriverName(next.name), color: next.color };
    setGarage(clean);
    try {
      localStorage.setItem(GARAGE_KEY, JSON.stringify(clean));
    } catch {
      /* ignore */
    }
  }

  function toggleMute() {
    const next = !muted;
    setMuted(next);
    try {
      localStorage.setItem(MUTE_KEY, next ? "1" : "0");
    } catch {
      /* ignore */
    }
  }

  const board = result ? ranking(result) : [];
  const prize = result ? awards(result) : null;

  return (
    <div className="khudai-root">
      <Link href="/khel" className="khudai-back">
        Khel
      </Link>
      {portrait && (
        <div className="khudai-rotate">
          <strong>Phone ghumao</strong>
          <p>Khudai King landscape mein khelo. Phone ko tedha karo.</p>
        </div>
      )}

      {screen === "menu" && (
        <div className="khudai-menu">
          <h1>KHUDAI KING</h1>
          <p>Gaon ki khudai. Best score: {best}</p>
          <button className="khudai-btn play" onClick={() => setScreen("play")}>
            Play vs Bots
          </button>
          <button className="khudai-btn friends" onClick={() => setSoon(true)}>
            Dosto ke saath khelo
          </button>
          {soon && <p className="khudai-note">Jald aa raha hai</p>}
          <button className="khudai-btn garage" onClick={() => setScreen("garage")}>
            Garage
          </button>
        </div>
      )}

      {screen === "garage" && (
        <div className="khudai-menu">
          <div className="khudai-garage">
            <strong>Garage</strong>
            <label className="mt-2 block text-sm">
              Driver name
              <input
                className="mt-1 w-full rounded-lg border border-black/20 px-2 py-2"
                value={garage.name}
                maxLength={16}
                onChange={(event) => saveGarage({ ...garage, name: event.target.value })}
              />
            </label>
            <div className="khudai-swatches">
              {DIG_COLORS.map((color) => (
                <button
                  key={color.id}
                  className={garage.color === color.hex ? "on" : ""}
                  style={{ background: color.hex }}
                  aria-label={color.label}
                  onClick={() => saveGarage({ ...garage, color: color.hex })}
                />
              ))}
            </div>
            <button className="khudai-btn play" onClick={() => setScreen("menu")}>
              Menu
            </button>
          </div>
        </div>
      )}

      {screen === "play" && (
        <>
          <canvas ref={canvasRef} />
          <div className="khudai-hud">
            <div className="khudai-top">
              <div className="khudai-pill">● {hud?.score ?? 0}</div>
              <div>
                <div className="khudai-pill">{formatClock(hud?.left ?? 180)}</div>
                <div className="khudai-stress">
                  Stress Meter
                  <i>
                    <b style={{ width: `${100 - (hud?.stress ?? 62)}%` }} />
                  </i>
                </div>
              </div>
              <MiniMap hud={hud} />
            </div>
            <button className="khudai-mute" onClick={toggleMute}>
              {muted ? "Unmute" : "Mute"}
            </button>
            <div className="khudai-stick" data-stick>
              <div className="khudai-knob" data-knob />
            </div>
            <div className="khudai-actions">
              <button className="khodo" data-act="khodo">
                Khodo
              </button>
              <button className="uthao" data-act="uthao">
                Uthao
              </button>
              <button className="patko" data-act="patko">
                Patko
              </button>
              <button className="kalesh" data-act="kalesh">
                Kalesh
              </button>
            </div>
            <button className="khudai-power" data-power>
              {hud?.power ? POWER_LABEL[hud.power] : "Power"}
            </button>
            {hud?.bubble && <div className="khudai-bubble">{hud.bubble}</div>}
            {hud?.popup && <div className="khudai-popup">{hud.popup}</div>}
            {hud?.cheer && <div className="khudai-cheer">Waah!</div>}
            <div className="khudai-keys">WASD / arrows · Space Khodo · E Uthao · Q Patko · F Kalesh · R Power</div>
          </div>
        </>
      )}

      {screen === "result" && result && prize && (
        <div className="khudai-result">
          <h2>Khel khatam!</h2>
          <div className="khudai-podium">
            {[board[1], board[0], board[2]].map((digger, index) =>
              digger ? (
                <div key={digger.id} style={{ minHeight: index === 1 ? 110 : 84 }}>
                  <div>{index === 1 ? "1" : index === 0 ? "2" : "3"}</div>
                  <div>{digger.name}</div>
                  <div>{digger.score}</div>
                </div>
              ) : null,
            )}
          </div>
          <div className="khudai-award">
            <span>MVP</span>
            <span>{prize.mvp.name}</span>
          </div>
          <div className="khudai-award">
            <span>Sabse bada Kalesh-baaz</span>
            <span>{prize.kalesh.name}</span>
          </div>
          <div className="khudai-award">
            <span>Sabse zyada tod-fod</span>
            <span>{prize.smash.name}</span>
          </div>
          <p className="khudai-note" style={{ textAlign: "center" }}>
            Best score: {Math.max(best, result.diggers[0]?.score ?? 0)}
          </p>
          <div className="khudai-result-actions">
            <button className="khudai-btn share" onClick={() => void shareResult(result)}>
              Share karo
            </button>
            <button
              className="khudai-btn again"
              onClick={() => {
                setResult(null);
                setHud(null);
                setScreen("play");
              }}
            >
              Dobara khelo
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function MiniMap({ hud }: { hud: Hud | null }) {
  const ref = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx || !hud) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#e7d3a4";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    const plot = (x: number, z: number) => ({
      x: ((x + 42) / 84) * canvas.width,
      y: ((z + 42) / 84) * canvas.height,
    });
    for (const spot of hud.spots) {
      if (!spot.open) continue;
      const point = plot(spot.x, spot.z);
      ctx.fillStyle = "#d4a017";
      ctx.beginPath();
      ctx.arc(point.x, point.y, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
    for (const digger of hud.map) {
      const point = plot(digger.x, digger.z);
      ctx.fillStyle = digger.color;
      ctx.beginPath();
      ctx.arc(point.x, point.y, digger.player ? 4 : 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }, [hud]);
  return <canvas ref={ref} className="khudai-map" width={84} height={84} aria-label="Mini map" />;
}
