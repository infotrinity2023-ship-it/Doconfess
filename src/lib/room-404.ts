export const ROOM_CODE = "7392";

export type RoomItem = "small-key" | "battery" | "drawer-note" | "brass-key";

export type RoomState = {
  startedAt: number;
  hints: number;
  mistakes: number;
  inventory: RoomItem[];
  flags: Record<string, boolean>;
  message: string;
  done: boolean;
};

export const ROOM_HINTS = [
  "Rug ke neeche kuch chamak raha hai.",
  "Drawer chhoti key se khulegi. Andar note aur battery hai.",
  "Photo ka peecha andhere mein padha nahi jaata. Lamp mein battery daalo.",
  "Code ka order: clock FIRST, photo SECOND, drawer THIRD, book FOURTH.",
];

export function freshRoom(now = Date.now()): RoomState {
  return {
    startedAt: now,
    hints: 0,
    mistakes: 0,
    inventory: [],
    flags: {},
    message: "Room 404. Darwaza locked hai. Cheezon ko tap karke dekho.",
    done: false,
  };
}

function has(state: RoomState, item: RoomItem) {
  return state.inventory.includes(item);
}

function withFlag(state: RoomState, flag: string, message: string): RoomState {
  return { ...state, flags: { ...state.flags, [flag]: true }, message };
}

export function tapRoom(state: RoomState, target: string, using?: RoomItem | null): RoomState {
  if (state.done) return state;
  if (using === "small-key" && target === "drawer") {
    if (!has(state, "small-key")) return state;
    const inventory = state.inventory.filter((item) => item !== "small-key");
    if (!inventory.includes("drawer-note")) inventory.push("drawer-note");
    if (!inventory.includes("battery")) inventory.push("battery");
    return withFlag(
      { ...state, inventory },
      "drawerOpen",
      "Drawer khul gaya. Note: THIRD = 9. Battery inventory mein aa gayi.",
    );
  }
  if (using === "battery" && target === "lamp") {
    if (!has(state, "battery")) return state;
    return withFlag(
      { ...state, inventory: state.inventory.filter((item) => item !== "battery") },
      "lampOn",
      "Lamp jal gaya. Ab photo ka peecha padha ja sakta hai.",
    );
  }
  if (using === "brass-key" && target === "door") {
    if (!has(state, "brass-key")) return state;
    return { ...state, done: true, flags: { ...state.flags, doorOpen: true }, message: "Darwaza khul gaya. Room 404 se nikal aaye." };
  }
  if (using) {
    return { ...state, mistakes: state.mistakes + 1, message: "Yeh cheez yahan kaam nahi karti." };
  }

  if (target === "clock") return withFlag(state, "clock", "Clock 7:00 dikha rahi hai. Label: FIRST.");
  if (target === "rug") return withFlag(state, "rugLifted", "Rug ke neeche ek chhoti key padi hai.");
  if (target === "key" && state.flags.rugLifted) {
    if (has(state, "small-key") || state.flags.drawerOpen) {
      return { ...state, message: "Chhoti key pehle se inventory mein hai, ya drawer mein use ho chuki hai." };
    }
    return { ...state, inventory: [...state.inventory, "small-key"], message: "Chhoti key inventory mein aa gayi." };
  }
  if (target === "drawer") {
    if (!state.flags.drawerOpen) return { ...state, message: "Drawer locked hai." };
    const inventory = [...state.inventory];
    if (!inventory.includes("drawer-note")) inventory.push("drawer-note");
    if (!inventory.includes("battery") && !state.flags.lampOn) inventory.push("battery");
    return { ...state, inventory, flags: { ...state.flags, drawerSeen: true }, message: "Note: THIRD = 9." };
  }
  if (target === "lamp") return { ...state, message: state.flags.lampOn ? "Lamp jal raha hai." : "Lamp mein battery nahi hai." };
  if (target === "photo") {
    if (!state.flags.lampOn) return { ...state, message: "Photo ka peecha andhera hai. Pehle lamp jalao." };
    return withFlag(state, "photo", "Photo ke peeche likha hai: SECOND = 3.");
  }
  if (target === "book") return withFlag(state, "book", "Book ke andar slip hai: FOURTH = 2.");
  if (target === "wardrobe") return withFlag(state, "wardrobe", "Coat ki pocket mein note: safe ka code clock, photo, drawer, book ke order mein.");
  if (target === "safe") {
    if (state.flags.safeOpen) return { ...state, message: "Safe khula hai." };
    return { ...state, message: "Safe pe 4 digit lock hai." };
  }
  if (target === "door") return { ...state, message: "Darwaza locked hai. Brass key chahiye." };
  return state;
}

export function enterSafeCode(state: RoomState, code: string): RoomState {
  if (state.done || state.flags.safeOpen) return state;
  if (code === ROOM_CODE) {
    return {
      ...state,
      flags: { ...state.flags, safeOpen: true },
      inventory: state.inventory.includes("brass-key") ? state.inventory : [...state.inventory, "brass-key"],
      message: "Safe khul gaya. Andar brass key hai.",
    };
  }
  return { ...state, mistakes: state.mistakes + 1, message: "Galat code. Lock nahi khula." };
}

export function nextHint(state: RoomState): string {
  if (!state.flags.rugLifted) return ROOM_HINTS[0] ?? "";
  if (!state.flags.drawerOpen) return ROOM_HINTS[1] ?? "";
  if (!state.flags.lampOn || !state.flags.photo) return ROOM_HINTS[2] ?? "";
  return ROOM_HINTS[3] ?? "";
}

export function applyHint(state: RoomState): RoomState {
  if (state.done || state.hints >= ROOM_HINTS.length) return state;
  return { ...state, hints: state.hints + 1, message: nextHint(state) };
}

export function roomSolved(state: RoomState): boolean {
  return state.done && state.flags.clock === true && state.flags.photo === true && state.flags.book === true;
}
