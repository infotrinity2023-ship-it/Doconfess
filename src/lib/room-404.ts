export const ROOM_CODE = "7392";
export const LATCH_CODE = "3405";
export const RADIO_STATION = 88;

export type WallId = "bed" | "desk" | "door";

export type RoomItem =
  | "letter-a"
  | "letter-b"
  | "letter-c"
  | "letter-d"
  | "small-key"
  | "string"
  | "paperclip"
  | "hook"
  | "battery"
  | "uv-torch"
  | "coin"
  | "drawer-note"
  | "brochure"
  | "brass-key"
  | "latch-pin";

export type PuzzleId = "letter" | "drawer" | "order" | "radio" | "frames" | "uv" | "vent" | "door";

export type RoomState = {
  version: 2;
  startedAt: number;
  hints: number;
  mistakes: number;
  inventory: RoomItem[];
  flags: Record<string, boolean>;
  journal: string[];
  letterSlots: Array<RoomItem | null>;
  letterRot: Record<string, number>;
  switches: [boolean, boolean, boolean];
  radio: number;
  message: string;
  done: boolean;
  wall: WallId;
};

export const WALLS: Array<{ id: WallId; label: string }> = [
  { id: "bed", label: "Palang wali deewar" },
  { id: "desk", label: "Desk aur khidki" },
  { id: "door", label: "Darwaza aur almari" },
];

export const ITEM_LABEL: Record<RoomItem, string> = {
  "letter-a": "Khat ka tukda 1",
  "letter-b": "Khat ka tukda 2",
  "letter-c": "Khat ka tukda 3",
  "letter-d": "Khat ka tukda 4",
  "small-key": "Chhoti key",
  string: "Dhaaga",
  paperclip: "Paperclip",
  hook: "Dhaage ka hook",
  battery: "Battery",
  "uv-torch": "Violet torch",
  coin: "Sikka",
  "drawer-note": "Drawer note",
  brochure: "Hotel brochure",
  "brass-key": "Peetal ki key",
  "latch-pin": "Latch pin",
};

export const ITEM_DETAIL: Record<RoomItem, string> = {
  "letter-a": "Tukda: “I never posted this confession.” Kinara tedha hai. Seedha karke jodo.",
  "letter-b": "Tukda: “The room remembers in order: clock, photograph, drawer, book.”",
  "letter-c": "Tukda: “The spare key sleeps in the safe. Light the lamp, then read the photograph.”",
  "letter-d": "Tukda: “The mirror keeps a second writing. Only the violet torch can show it.”",
  "small-key": "Chhoti pitayi hui key. Desk ke drawer jaisi lagti hai.",
  string: "Majboot dhaaga. Seedha vent tak nahi pahunchta.",
  paperclip: "Desk pe pada paperclip. Seedha karke hook ban sakta hai.",
  hook: "Paperclip aur dhaaga. Vent ke andar kuch kheench sakta hai.",
  battery: "Lamp ke size ki battery.",
  "uv-torch": "Chhoti violet torch. Aam roshni mein kuch naya nahi dikhta.",
  coin: "Purana sikka. Screw ke khaanche mein baith sakta hai.",
  "drawer-note": "Note: THIRD = 9.",
  brochure: "Confess Hotel. Night radio 88. Portrait switches ka gaana usi station pe hai.",
  "brass-key": "Room 404 ki peetal ki key. Safe se mili.",
  "latch-pin": "Vent se nikla latch pin. Darwaze ki plate mein lagta hai.",
};

export const LETTER_TEXT = [
  "I never posted this confession.",
  "The room remembers in order: clock, photograph, drawer, book.",
  "The spare key sleeps in the safe. Light the lamp, then read the photograph.",
  "The mirror keeps a second writing. Only the violet torch can show it.",
  "— a guest who never left Room 404",
].join(" ");

const LETTER_ORDER: RoomItem[] = ["letter-a", "letter-b", "letter-c", "letter-d"];

export const PUZZLE_HINTS: Record<PuzzleId, [string, string, string]> = {
  letter: [
    "Khat chaar tukdon mein phata hai. Pillow, rug, almari, aur tedhe frame ke peeche dekho.",
    "Chaaron tukde mil jayein to unhe order mein rakho aur har tukda seedha ghumao.",
    "Order: never posted, clock-photograph-drawer-book, spare key in the safe, mirror and violet torch.",
  ],
  drawer: [
    "Rug ke neeche chhoti key hai. Desk ka drawer usi se khulta hai.",
    "Key uthao, inventory se chuno, phir drawer pe use karo.",
    "Drawer mein battery, violet torch, sikka, aur note THIRD = 9 hai.",
  ],
  order: [
    "Safe ka code chaar jagah se aata hai: clock, photograph, drawer, book.",
    "Lamp mein battery daalo, tab photo ka peecha padha jayega. Book desk pe hai.",
    "FIRST 7, SECOND 3, THIRD 9, FOURTH 2. Code 7392.",
  ],
  radio: [
    "Desk pe hotel brochure hai. Night radio ka number usme likha hai.",
    "Radio ko brochure wale station pe lao.",
    "Dial 88 pe rakho. Aawaz switches ka order batayegi: up, down, up.",
  ],
  frames: [
    "Darwaze wali deewar pe teen switches aur teen portraits hain.",
    "Radio ne order bataya: pehla up, doosra down, teesra up.",
    "Sahi order pe beech wala frame khulega. Door plate ke screws sikke se ghumenge.",
  ],
  uv: [
    "Khat kehta hai mirror pe doosri likhai hai. Drawer ki violet torch chahiye.",
    "Torch chuno aur mirror pe use karo. Likhai ulti dikhegi.",
    "Mirror view palatne pe latch code 3405 dikhta hai.",
  ],
  vent: [
    "Darwaze ke paas vent mein pin chamakti hai. Haath nahi pahunchta.",
    "Desk ka paperclip aur rug ka dhaaga jodkar hook banao.",
    "Hook vent pe use karo. Latch pin nikal aayegi.",
  ],
  door: [
    "Darwaza teen cheezon se khulega: plate, latch code, aur safe ki key.",
    "Pehle sikka plate pe, phir pin, phir mirror wala code, phir peetal ki key.",
    "Plate kholo, pin lagao, code 3405, phir brass key.",
  ],
};

const JOURNAL: Record<string, string> = {
  letterA: "Pillow pe khat ka pehla tukda mila.",
  rugLifted: "Rug ke neeche key, dhaaga, aur khat ka tukda mila.",
  letterC: "Almari ke coat mein khat ka tukda mila.",
  letterD: "Tedhe frame ke peeche khat ka tukda mila.",
  letterDone: "Khat jud gaya: order clock, photograph, drawer, book. Mirror aur violet torch.",
  clock: "Clock 7:00. Label: FIRST.",
  drawerOpen: "Drawer khula. Note: THIRD = 9. Battery, violet torch, sikka.",
  lampOn: "Lamp jal gaya.",
  photo: "Photo ke peeche: SECOND = 3.",
  book: "Book ke andar slip: FOURTH = 2.",
  safeOpen: "Safe 7392 se khula. Andar peetal ki key.",
  brochure: "Brochure: night radio 88.",
  radioHeard: "Radio 88: switches up, down, up. Beech wala frame door plate ki baat karta hai.",
  framesOpen: "Beech wala frame khula. Door plate ke screws sikke se ghumenge.",
  plateOpen: "Sikke se door plate dheeli hui.",
  uvSeen: "Mirror pe ulti likhai dikhi.",
  mirrorRead: "Seedhi likhai: LATCH 3405.",
  hookMade: "Paperclip aur dhaaga judkar hook ban gaye.",
  pinTaken: "Vent se latch pin nikli.",
  pinIn: "Latch pin darwaze mein lag gayi.",
  latchOpen: "Latch code 3405 sahi tha.",
  doorOpen: "Peetal ki key ghumi. Room 404 khul gaya.",
};

export function freshRoom(now = Date.now()): RoomState {
  return {
    version: 2,
    startedAt: now,
    hints: 0,
    mistakes: 0,
    inventory: [],
    flags: {},
    journal: ["Check-in ke baad darwaza peeche se lock ho gaya. Pillow pe ek adhoora confession pada hai."],
    letterSlots: [null, null, null, null],
    letterRot: { "letter-a": 90, "letter-b": 180, "letter-c": 270, "letter-d": 90 },
    switches: [false, false, false],
    radio: 80,
    message: "Room 404. Darwaza locked hai. Deewar badlo, cheez ko paas se dekho.",
    done: false,
    wall: "bed",
  };
}

export function isRoomState(value: unknown): value is RoomState {
  if (!value || typeof value !== "object") return false;
  const state = value as RoomState;
  return state.version === 2 && Array.isArray(state.inventory) && Array.isArray(state.letterSlots);
}

function has(state: RoomState, item: RoomItem) {
  return state.inventory.includes(item);
}

function take(state: RoomState, item: RoomItem): RoomItem[] {
  return state.inventory.includes(item) ? state.inventory : [...state.inventory, item];
}

function drop(state: RoomState, item: RoomItem): RoomItem[] {
  return state.inventory.filter((entry) => entry !== item);
}

function remember(state: RoomState, flag: string, message: string, extra?: Partial<RoomState>): RoomState {
  const line = JOURNAL[flag];
  const journal = line && !state.journal.includes(line) ? [...state.journal, line] : state.journal;
  return {
    ...state,
    ...extra,
    flags: { ...state.flags, [flag]: true },
    journal,
    message,
  };
}

function fail(state: RoomState, message: string): RoomState {
  return { ...state, mistakes: state.mistakes + 1, message };
}

export function currentPuzzle(state: RoomState): PuzzleId {
  if (!state.flags.letterDone) return "letter";
  if (!state.flags.drawerOpen) return "drawer";
  if (!state.flags.safeOpen) return "order";
  if (!state.flags.radioHeard) return "radio";
  if (!state.flags.framesOpen) return "frames";
  if (!state.flags.mirrorRead) return "uv";
  if (!state.flags.pinTaken) return "vent";
  return "door";
}

export function nextHint(state: RoomState): string {
  const puzzle = currentPuzzle(state);
  const used = state.flags[`hint-${puzzle}-2`] ? 2 : state.flags[`hint-${puzzle}-1`] ? 1 : 0;
  return PUZZLE_HINTS[puzzle][used] ?? PUZZLE_HINTS[puzzle][2];
}

export function applyHint(state: RoomState): RoomState {
  if (state.done) return state;
  const puzzle = currentPuzzle(state);
  const level = state.flags[`hint-${puzzle}-2`] ? 3 : state.flags[`hint-${puzzle}-1`] ? 2 : 1;
  if (level > 3) return state;
  const flag = `hint-${puzzle}-${level}`;
  if (state.flags[flag]) return { ...state, message: nextHint(state) };
  return {
    ...state,
    hints: state.hints + 1,
    flags: { ...state.flags, [flag]: true },
    message: PUZZLE_HINTS[puzzle][level - 1] ?? "",
  };
}

export function managerNote(seconds: number): string | null {
  if (seconds >= 20 * 60) return "Night manager ne darwaza knock kiya. Escape abhi bhi ho sakta hai.";
  if (seconds >= 12 * 60) return "Corridor mein kadam. Night manager abhi door hai.";
  return null;
}

export function rotateLetter(state: RoomState, item: RoomItem): RoomState {
  if (!item.startsWith("letter-") || state.flags.letterDone) return state;
  const next = ((state.letterRot[item] ?? 0) + 90) % 360;
  return { ...state, letterRot: { ...state.letterRot, [item]: next }, message: `${ITEM_LABEL[item]} ghumaya.` };
}

export function placeLetter(state: RoomState, item: RoomItem, slot: number): RoomState {
  if (!has(state, item) || !item.startsWith("letter-") || slot < 0 || slot > 3 || state.flags.letterDone) return state;
  const letterSlots = state.letterSlots.map((entry) => (entry === item ? null : entry));
  const displaced = letterSlots[slot];
  letterSlots[slot] = item;
  let inventory = state.inventory.filter((entry) => entry !== item);
  if (displaced && displaced !== item && !inventory.includes(displaced)) inventory = [...inventory, displaced];
  const placed = LETTER_ORDER.every((piece, index) => letterSlots[index] === piece && (state.letterRot[piece] ?? 0) === 0);
  const next = { ...state, letterSlots, inventory, message: "Tukda rakh diya." };
  if (!placed) return next;
  return remember(next, "letterDone", LETTER_TEXT);
}

export function setSwitch(state: RoomState, index: number): RoomState {
  if (state.done || index < 0 || index > 2) return state;
  const switches = [...state.switches] as [boolean, boolean, boolean];
  switches[index] = !switches[index];
  const next = { ...state, switches, message: "Switch click." };
  if (switches[0] && !switches[1] && switches[2]) {
    return remember(next, "framesOpen", "Beech wala portrait khul gaya. Andar likha hai: door plate ke screws sikke se ghumenge.");
  }
  return next;
}

export function tuneRadio(state: RoomState, station: number): RoomState {
  const radio = Math.max(80, Math.min(99, Math.round(station)));
  const next = { ...state, radio, message: radio === RADIO_STATION ? "Station saaf hai." : "Sirf shor hai." };
  if (radio !== RADIO_STATION) return next;
  return remember(next, "radioHeard", "Radio: “Portrait switches, up, down, up. The middle frame keeps the door plate.”");
}

export function combineItems(state: RoomState, a: RoomItem, b: RoomItem): RoomState {
  const pair = [a, b].sort().join("+");
  if (pair !== "paperclip+string") return fail(state, "Yeh do cheezein saath kaam nahi karti.");
  if (!has(state, "paperclip") || !has(state, "string")) return state;
  const inventory = drop({ ...state, inventory: drop(state, "paperclip") }, "string");
  return remember({ ...state, inventory: take({ ...state, inventory }, "hook") }, "hookMade", "Paperclip seedha hua, dhaaga bandha. Hook inventory mein hai.");
}

export function tapRoom(state: RoomState, target: string, using?: RoomItem | null): RoomState {
  if (state.done) return state;

  if (using) return applyItem(state, using, target);

  if (target === "pillow") {
    if (state.flags.letterA) return { ...state, message: ITEM_DETAIL["letter-a"] };
    return remember({ ...state, inventory: take(state, "letter-a") }, "letterA", "Pillow pe khat ka tukda mila. “I never posted this confession.”");
  }
  if (target === "clock") return remember(state, "clock", "Clock 7:00 dikha rahi hai. Neeche label: FIRST.");
  if (target === "rug") {
    if (state.flags.rugLifted) return { ...state, message: "Rug utha hua hai." };
    return remember(
      { ...state, inventory: take({ ...state, inventory: take({ ...state, inventory: take(state, "small-key") }, "string") }, "letter-b") },
      "rugLifted",
      "Rug ke neeche chhoti key, dhaaga, aur khat ka tukda mila.",
    );
  }
  if (target === "letter-b" && state.flags.rugLifted) {
    if (has(state, "letter-b") || state.letterSlots.includes("letter-b")) return { ...state, message: "Yeh tukda pehle se paas hai." };
    return { ...state, inventory: take(state, "letter-b"), message: "Rug wala khat ka tukda utha liya." };
  }
  if (target === "lamp") return { ...state, message: state.flags.lampOn ? "Lamp garam roshni de raha hai." : "Lamp mein battery nahi hai." };
  if (target === "photo") {
    if (!state.flags.lampOn) return { ...state, message: "Photo ka peecha andhera hai. Pehle lamp jalao." };
    return remember(state, "photo", "Photo ke peeche likha hai: SECOND = 3.");
  }
  if (target === "book") return remember(state, "book", "Book ke andar slip hai: FOURTH = 2.");
  if (target === "brochure") {
    if (state.flags.brochure) return { ...state, message: ITEM_DETAIL.brochure };
    return remember({ ...state, inventory: take(state, "brochure") }, "brochure", ITEM_DETAIL.brochure);
  }
  if (target === "paperclip") {
    if (has(state, "paperclip") || has(state, "hook") || state.flags.hookMade) return { ...state, message: "Desk pe ab paperclip nahi hai." };
    return { ...state, inventory: take(state, "paperclip"), message: "Paperclip inventory mein aa gaya." };
  }
  if (target === "drawer") {
    if (!state.flags.drawerOpen) return { ...state, message: "Drawer locked hai. Chhoti key chahiye." };
    const inventory = [...state.inventory];
    for (const item of ["drawer-note", "battery", "uv-torch", "coin"] as RoomItem[]) {
      if (item === "battery" && state.flags.lampOn) continue;
      if (!inventory.includes(item)) inventory.push(item);
    }
    return { ...state, inventory, flags: { ...state.flags, drawerSeen: true }, message: "Drawer mein note: THIRD = 9." };
  }
  if (target === "safe") return { ...state, message: state.flags.safeOpen ? "Safe khula hai." : "Safe pe 4 digit lock hai. Code clock, photo, drawer, book ke order mein." };
  if (target === "radio") return { ...state, message: state.flags.radioHeard ? "Radio 88 pe chal raha hai." : "Radio pe shor hai. Dial ghumaao." };
  if (target === "wardrobe") {
    if (state.flags.letterC) return { ...state, message: "Coat ki pocket khaali hai." };
    return remember({ ...state, inventory: take(state, "letter-c") }, "letterC", "Coat ki pocket se khat ka tukda mila.");
  }
  if (target === "frame-left") {
    if (state.flags.letterD) return { ...state, message: "Frame ke peeche ab kuch nahi." };
    return remember({ ...state, inventory: take(state, "letter-d") }, "letterD", "Tedha frame hila. Peeche khat ka aakhri tukda tha.");
  }
  if (target === "frame-mid") {
    return { ...state, message: state.flags.framesOpen ? "Frame khula hai. Door plate sikke se khulegi." : "Portrait seedha nahi. Switches ka order chahiye." };
  }
  if (target === "mirror") {
    if (!state.flags.uvSeen) return { ...state, message: "Mirror saaf hai. Aam roshni mein koi likhai nahi." };
    return remember(state, "mirrorRead", "Ulti likhai seedhi padhi: LATCH 3405.");
  }
  if (target === "vent") return { ...state, message: state.flags.pinTaken ? "Vent khaali hai." : "Vent ke andar pin chamakti hai. Haath nahi pahunchta." };
  if (target === "door") return { ...state, message: doorMessage(state) };
  if (target === "switches") return { ...state, message: "Teen switches. Order kahin likha hona chahiye." };
  return state;
}

function doorMessage(state: RoomState) {
  if (!state.flags.plateOpen) return "Darwaza locked hai. Neeche ek purani plate hai.";
  if (!state.flags.pinIn) return "Plate khuli hai. Latch ke liye pin chahiye.";
  if (!state.flags.latchOpen) return "Pin lag gayi. Latch ka 4 digit code chahiye.";
  return "Latch khul gaya. Ab peetal ki key chahiye.";
}

function applyItem(state: RoomState, item: RoomItem, target: string): RoomState {
  if (!has(state, item)) return state;
  if (item === "small-key" && target === "drawer") {
    const inventory = drop(state, "small-key");
    for (const found of ["drawer-note", "battery", "uv-torch", "coin"] as RoomItem[]) {
      if (!inventory.includes(found)) inventory.push(found);
    }
    return remember({ ...state, inventory }, "drawerOpen", "Drawer khul gaya. Note: THIRD = 9. Battery, violet torch, aur sikka mile.");
  }
  if (item === "battery" && target === "lamp") {
    return remember({ ...state, inventory: drop(state, "battery") }, "lampOn", "Lamp jal gaya. Ab photo ka peecha padha ja sakta hai.");
  }
  if (item === "coin" && target === "door") {
    if (!state.flags.framesOpen) return fail(state, "Plate ke screws abhi tight hain.");
    return remember(state, "plateOpen", "Sikka screw mein ghooma. Door plate khul gayi.");
  }
  if (item === "hook" && target === "vent") {
    if (state.flags.pinTaken) return { ...state, message: "Vent khaali hai." };
    return remember({ ...state, inventory: take(state, "latch-pin") }, "pinTaken", "Hook ne latch pin kheench li.");
  }
  if (item === "latch-pin" && target === "door") {
    if (!state.flags.plateOpen) return fail(state, "Pehle door plate kholo.");
    return remember({ ...state, inventory: drop(state, "latch-pin") }, "pinIn", "Latch pin apni jagah baith gayi.");
  }
  if (item === "uv-torch" && target === "mirror") {
    return remember(state, "uvSeen", "Violet roshni mein mirror pe ulti likhai ubhar aayi. Use palatkar padho.");
  }
  if (item === "brass-key" && target === "door") {
    if (!state.flags.latchOpen) return fail(state, "Key ghumti hai, lekin latch abhi band hai.");
    return remember({ ...state, done: true }, "doorOpen", "Darwaza khul gaya. Room 404 se nikal aaye.");
  }
  if (item.startsWith("letter-")) return { ...state, message: "Khat ke tukde letter desk pe jodo." };
  return fail(state, "Yeh cheez yahan kaam nahi karti.");
}

export function enterSafeCode(state: RoomState, code: string): RoomState {
  if (state.done || state.flags.safeOpen) return state;
  if (code === ROOM_CODE) {
    return remember(
      { ...state, inventory: take(state, "brass-key") },
      "safeOpen",
      "Safe khul gaya. Andar peetal ki key hai.",
    );
  }
  return fail(state, "Galat code. Safe nahi khula.");
}

export function enterLatchCode(state: RoomState, code: string): RoomState {
  if (state.done || state.flags.latchOpen) return state;
  if (!state.flags.pinIn) return fail(state, "Pehle latch pin lagao.");
  if (code === LATCH_CODE) return remember(state, "latchOpen", "Latch click karke khul gaya.");
  return fail(state, "Galat latch code.");
}

export function roomSolved(state: RoomState): boolean {
  return state.done && state.flags.safeOpen === true && state.flags.letterDone === true;
}

export function resultGrid(state: RoomState): string {
  const flags = ["letterDone", "drawerOpen", "safeOpen", "radioHeard", "framesOpen", "mirrorRead", "pinTaken", "doorOpen"];
  return flags.map((flag) => (state.flags[flag] ? "🟩" : state.mistakes > 0 ? "🟨" : "⬛")).join("");
}
