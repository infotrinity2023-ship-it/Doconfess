"use client";

import type { RoomState, WallId } from "@/lib/room-404";

type Spot = { id: string; label: string; x: string; y: string };

const SPOTS: Record<WallId, Spot[]> = {
  bed: [
    { id: "clock", label: "Clock", x: "8%", y: "10%" },
    { id: "photo", label: "Photo", x: "58%", y: "12%" },
    { id: "pillow", label: "Pillow", x: "18%", y: "46%" },
    { id: "lamp", label: "Lamp", x: "68%", y: "42%" },
    { id: "rug", label: "Rug", x: "36%", y: "74%" },
  ],
  desk: [
    { id: "brochure", label: "Brochure", x: "6%", y: "58%" },
    { id: "book", label: "Book", x: "28%", y: "56%" },
    { id: "radio", label: "Radio", x: "52%", y: "54%" },
    { id: "paperclip", label: "Clip", x: "8%", y: "78%" },
    { id: "drawer", label: "Drawer", x: "32%", y: "76%" },
    { id: "safe", label: "Safe", x: "68%", y: "74%" },
  ],
  door: [
    { id: "frame-left", label: "Frame", x: "6%", y: "8%" },
    { id: "frame-mid", label: "Portrait", x: "36%", y: "8%" },
    { id: "switches", label: "Switches", x: "68%", y: "10%" },
    { id: "wardrobe", label: "Almari", x: "6%", y: "42%" },
    { id: "mirror", label: "Mirror", x: "38%", y: "40%" },
    { id: "vent", label: "Vent", x: "8%", y: "74%" },
    { id: "door", label: "Door", x: "62%", y: "48%" },
  ],
};

export function RoomScene({
  state,
  onInspect,
}: {
  state: RoomState;
  onInspect: (id: string) => void;
}) {
  const uv = Boolean(state.flags.uvSeen) && state.wall === "door";
  return (
    <div className={`room-scene ${state.flags.lampOn ? "room-lit" : ""} ${uv ? "room-uv" : ""} ${state.done ? "room-escaped" : ""}`}>
      <svg viewBox="0 0 360 420" className="room-art" aria-hidden>
        {state.wall === "bed" && <BedWall lit={Boolean(state.flags.lampOn)} rug={Boolean(state.flags.rugLifted)} />}
        {state.wall === "desk" && <DeskWall drawer={Boolean(state.flags.drawerOpen)} safe={Boolean(state.flags.safeOpen)} radio={state.radio} />}
        {state.wall === "door" && (
          <DoorWall
            openFrame={Boolean(state.flags.framesOpen)}
            plate={Boolean(state.flags.plateOpen)}
            escaped={state.done}
            switches={state.switches}
            uv={Boolean(state.flags.uvSeen)}
          />
        )}
      </svg>
      <div className="room-lampglow" />
      {SPOTS[state.wall].map((spot) => (
        <button
          key={spot.id}
          type="button"
          data-room={spot.id}
          className="room-hotspot tap"
          style={{ left: spot.x, top: spot.y }}
          onClick={() => onInspect(spot.id)}
        >
          {spot.label}
        </button>
      ))}
    </div>
  );
}

function BedWall({ lit, rug }: { lit: boolean; rug: boolean }) {
  return (
    <g>
      <rect width="360" height="250" fill="#c4a36a" />
      <rect y="250" width="360" height="170" fill="#8d6238" />
      <rect x="18" y="18" width="324" height="150" fill="#b08958" opacity="0.35" />
      <rect x="0" y="236" width="360" height="18" fill="#6d4a2c" />
      <circle cx="54" cy="62" r="30" fill="#f3e2b8" stroke="#2b2118" strokeWidth="2" />
      <circle cx="54" cy="62" r="2.5" fill="#2b2118" />
      <line x1="54" y1="62" x2="54" y2="42" stroke="#2b2118" strokeWidth="2" />
      <line x1="54" y1="62" x2="72" y2="62" stroke="#2b2118" strokeWidth="2" />
      <text x="38" y="104" fontSize="9" fill="#2b2118">FIRST</text>
      <rect x="208" y="34" width="86" height="70" fill="#efe0b8" stroke="#2b2118" strokeWidth="2" />
      <rect x="218" y="44" width="66" height="36" fill="#8b2e1f" opacity="0.7" />
      <circle cx="236" cy="58" r="6" fill="#f3e2b8" />
      <rect x="24" y="168" width="168" height="78" rx="6" fill="#efe6cc" stroke="#2b2118" />
      <rect x="36" y="214" width="144" height="22" fill="#e7d3a8" />
      <rect x="42" y="182" width="78" height="30" rx="12" fill="#f7edd4" stroke="#2b2118" />
      <rect x="248" y="168" width="54" height="16" fill="#6d4a2c" />
      <rect x="268" y="150" width="14" height="70" fill="#5c3b24" />
      <path d="M246 150c0-18 44-18 44 0" fill={lit ? "#f6d889" : "#d9c08a"} stroke="#2b2118" />
      <ellipse cx="180" cy="338" rx="86" ry="30" fill={rug ? "#6e4a2c" : "#8b2e1f"} />
      <ellipse cx="180" cy="338" rx="58" ry="16" fill="none" stroke="#f3e2b8" opacity="0.45" />
      {rug && <circle cx="164" cy="336" r="7" fill="#d7c08a" stroke="#2b2118" />}
    </g>
  );
}

function DeskWall({ drawer, safe, radio }: { drawer: boolean; safe: boolean; radio: number }) {
  return (
    <g>
      <rect width="360" height="230" fill="#cbb07a" />
      <rect x="214" y="22" width="118" height="128" fill="#8aa0b0" stroke="#2b2118" strokeWidth="3" />
      <rect x="224" y="32" width="98" height="108" fill="#d5e4ee" />
      <path d="M224 96h98" stroke="#8aa0b0" />
      <circle cx="292" cy="58" r="14" fill="#f6e2a8" />
      <rect y="230" width="360" height="190" fill="#7a5434" />
      <rect x="18" y="248" width="324" height="22" fill="#5c3b24" />
      <rect x="28" y="214" width="62" height="40" fill="#f4e6c4" stroke="#2b2118" />
      <path d="M36 224h46M36 234h34" stroke="#8b2e1f" />
      <rect x="108" y="206" width="52" height="62" fill="#8b2e1f" stroke="#2b2118" />
      <rect x="176" y="214" width="78" height="48" rx="4" fill="#3f3428" stroke="#2b2118" />
      <circle cx="232" cy="238" r="11" fill="#d7c08a" />
      <rect x="184" y="224" width="28" height="8" fill="#c4a36a" />
      <text x="186" y="256" fontSize="9" fill="#f3e2b8">{radio}</text>
      <rect x="36" y="292" width="34" height="8" rx="2" fill="#d0d0d0" stroke="#2b2118" />
      <rect x="108" y="286" width="100" height={drawer ? 22 : 52} fill="#6d4a2c" stroke="#2b2118" />
      <circle cx="158" cy="304" r="3" fill="#d7c08a" />
      <rect x="246" y="292" width="78" height="86" fill={safe ? "#2f2c28" : "#4d4a45"} stroke="#2b2118" />
      <circle cx="285" cy="334" r="10" fill="#d7c08a" />
      {safe && <rect x="258" y="304" width="54" height="28" fill="#1c1814" />}
    </g>
  );
}

function DoorWall({
  openFrame,
  plate,
  escaped,
  switches,
  uv,
}: {
  openFrame: boolean;
  plate: boolean;
  escaped: boolean;
  switches: [boolean, boolean, boolean];
  uv: boolean;
}) {
  return (
    <g>
      <rect width="360" height="260" fill="#b89562" />
      <rect y="260" width="360" height="160" fill="#7a5434" />
      <rect x="22" y="28" width="52" height="64" fill="#efe0b8" stroke="#2b2118" transform="rotate(-8 48 60)" />
      <rect x="128" y="24" width="58" height="70" fill={openFrame ? "#f7edd4" : "#efe0b8"} stroke="#2b2118" />
      <rect x="268" y="36" width="18" height="28" fill={switches[0] ? "#f3e2b8" : "#5c4632"} stroke="#2b2118" />
      <rect x="292" y="36" width="18" height="28" fill={switches[1] ? "#f3e2b8" : "#5c4632"} stroke="#2b2118" />
      <rect x="316" y="36" width="18" height="28" fill={switches[2] ? "#f3e2b8" : "#5c4632"} stroke="#2b2118" />
      <rect x="18" y="150" width="78" height="150" fill="#6d4a2c" stroke="#2b2118" />
      <rect x="150" y="128" width="54" height="78" rx="26" fill={uv ? "#d9c8ff" : "#d5e2ea"} stroke="#2b2118" strokeWidth="3" />
      {uv && <text x="158" y="172" fontSize="8" fill="#3b2a6d" transform="scale(-1 1) translate(-330 0)">5043</text>}
      <rect x="28" y="330" width="70" height="28" fill="#3f3428" stroke="#2b2118" />
      {escaped && <rect x="236" y="118" width="92" height="250" fill="#1c140c" />}
      <g transform={escaped ? "translate(78 8) rotate(8 236 368)" : undefined}>
        <rect x="236" y="118" width="92" height="250" fill="#5c3b24" stroke="#2b2118" strokeWidth="3" />
        <circle cx="312" cy="240" r="5" fill="#d7c08a" />
        <rect x="252" y="300" width="36" height="18" fill={plate ? "#c4a36a" : "#3f3428"} stroke="#2b2118" />
        <text x="262" y="150" fontSize="12" fill="#f3e2b8">404</text>
      </g>
    </g>
  );
}
