export type CrimeKind = "gears" | "lock" | "foot" | "safe" | "fuse" | "mirror" | "shadow" | "pattern";

export type CrimeChoice = { id: string; label: string };

export type CrimeLevel = {
  id: string;
  kind: CrimeKind;
  prompt: string;
  hint: string;
  answer: string;
  choices: CrimeChoice[];
  driver?: "cw" | "ccw";
  gears?: number;
  ask?: number;
  teeth?: number[];
  keys?: { id: string; teeth: number[] }[];
  path?: string[];
  wires?: { id: string; closed: boolean }[];
  mark?: string;
  lamp?: "left" | "right";
  seq?: string[];
};

export function gearAnswer(driver: "cw" | "ccw", ask: number): "cw" | "ccw" {
  if (ask % 2 === 0) return driver;
  return driver === "cw" ? "ccw" : "cw";
}

export const CRIME_LEVELS: CrimeLevel[] = [
  {
    id: "g1",
    kind: "gears",
    prompt: "Pehla gear seedha, clockwise ghoom raha hai. Gear 3 kis taraf ghoomega?",
    hint: "Har mesh direction palat deta hai. Driver se gear 3 tak teen mesh hain.",
    driver: "cw",
    gears: 4,
    ask: 3,
    answer: "ccw",
    choices: [
      { id: "cw", label: "Clockwise" },
      { id: "ccw", label: "Anti-clockwise" },
      { id: "none", label: "Ghoomega hi nahi" },
    ],
  },
  {
    id: "g2",
    kind: "gears",
    prompt: "Driver anti-clockwise hai. Gear 2 kis taraf jayega?",
    hint: "Do mesh ke baad direction wapas driver jaisi ho jati hai.",
    driver: "ccw",
    gears: 3,
    ask: 2,
    answer: "ccw",
    choices: [
      { id: "cw", label: "Clockwise" },
      { id: "ccw", label: "Anti-clockwise" },
      { id: "none", label: "Ruk jayega" },
    ],
  },
  {
    id: "g3",
    kind: "gears",
    prompt: "Driver clockwise. Uske bagal wala gear 1 kis taraf ghoomega?",
    hint: "Bagal wala gear hamesha ulta ghoomta hai.",
    driver: "cw",
    gears: 2,
    ask: 1,
    answer: "ccw",
    choices: [
      { id: "cw", label: "Clockwise" },
      { id: "ccw", label: "Anti-clockwise" },
      { id: "none", label: "Dono ek taraf" },
    ],
  },
  {
    id: "lock1",
    kind: "lock",
    prompt: "Tala ke daant 2, 1, 3 hain. Kaunsi chaabi lagegi?",
    hint: "Chaabi ke daant tala ke khaanche se match hone chahiye.",
    teeth: [2, 1, 3],
    keys: [
      { id: "a", teeth: [1, 2, 3] },
      { id: "b", teeth: [2, 1, 3] },
      { id: "c", teeth: [3, 1, 2] },
    ],
    answer: "b",
    choices: [
      { id: "a", label: "Chaabi A" },
      { id: "b", label: "Chaabi B" },
      { id: "c", label: "Chaabi C" },
    ],
  },
  {
    id: "lock2",
    kind: "lock",
    prompt: "Naya tala: daant 3, 3, 1. Sahi chaabi kaunsi?",
    hint: "Pehle do daant barabar unche hain, teesra sabse chhota.",
    teeth: [3, 3, 1],
    keys: [
      { id: "a", teeth: [3, 1, 3] },
      { id: "b", teeth: [1, 3, 3] },
      { id: "c", teeth: [3, 3, 1] },
    ],
    answer: "c",
    choices: [
      { id: "a", label: "Chaabi A" },
      { id: "b", label: "Chaabi B" },
      { id: "c", label: "Chaabi C" },
    ],
  },
  {
    id: "foot1",
    kind: "foot",
    prompt: "Pair seedha, phir daaye, phir seedha. Agla nishaan kis taraf?",
    hint: "Raasta do baar seedha chala, beech mein ek mod daaye.",
    path: ["seedha", "daaye", "seedha"],
    answer: "seedha",
    choices: [
      { id: "baaye", label: "Baaye" },
      { id: "seedha", label: "Seedha" },
      { id: "daaye", label: "Daaye" },
    ],
  },
  {
    id: "foot2",
    kind: "foot",
    prompt: "Nishaan: daaye, daaye, baaye. Agla kadam kya hona chahiye agar chor wapas seedha nikal raha hai?",
    hint: "Aakhri nishaan ke baad raasta seedha ho gaya.",
    path: ["daaye", "daaye", "baaye"],
    answer: "seedha",
    choices: [
      { id: "baaye", label: "Baaye mudna" },
      { id: "seedha", label: "Seedha nikalna" },
      { id: "daaye", label: "Daaye mudna" },
    ],
  },
  {
    id: "safe1",
    kind: "safe",
    prompt: "Safe note: pehle 4, phir 1, phir 7. Code kya hai?",
    hint: "Note seedha padho, ulta mat karo.",
    answer: "417",
    choices: [
      { id: "714", label: "7-1-4" },
      { id: "417", label: "4-1-7" },
      { id: "471", label: "4-7-1" },
    ],
  },
  {
    id: "safe2",
    kind: "safe",
    prompt: "Dial: daaye 2, baaye 8, daaye 5. Sahi sequence?",
    hint: "Teen ghumav, usi order mein.",
    answer: "285",
    choices: [
      { id: "258", label: "2-5-8" },
      { id: "825", label: "8-2-5" },
      { id: "285", label: "2-8-5" },
    ],
  },
  {
    id: "fuse1",
    kind: "fuse",
    prompt: "Lamp tab jalega jab circuit poora ho. Kaunsa taar band hai?",
    hint: "Beech mein khaalipan wala taar lamp nahi jalayega.",
    wires: [
      { id: "a", closed: false },
      { id: "b", closed: true },
      { id: "c", closed: false },
    ],
    answer: "b",
    choices: [
      { id: "a", label: "Taar A" },
      { id: "b", label: "Taar B" },
      { id: "c", label: "Taar C" },
    ],
  },
  {
    id: "fuse2",
    kind: "fuse",
    prompt: "Kaunsa fuse toota hai, jisse light band hai?",
    hint: "Toota fuse woh hai jisme line beech se kati hai.",
    wires: [
      { id: "a", closed: true },
      { id: "b", closed: true },
      { id: "c", closed: false },
    ],
    answer: "c",
    choices: [
      { id: "a", label: "Fuse A" },
      { id: "b", label: "Fuse B" },
      { id: "c", label: "Fuse C" },
    ],
  },
  {
    id: "mirror1",
    kind: "mirror",
    prompt: "Teer daaye dekh raha hai. Seedhe aaine mein woh kaisa dikhega?",
    hint: "Aaina left-right palat deta hai.",
    mark: "right",
    answer: "left",
    choices: [
      { id: "right", label: "Daaye" },
      { id: "left", label: "Baaye" },
      { id: "up", label: "Upar" },
    ],
  },
  {
    id: "mirror2",
    kind: "mirror",
    prompt: "Kagaz pe akshar b likha hai. Aaine mein kaunsa akshar dikhega?",
    hint: "b ka ulta d jaisa dikhta hai.",
    mark: "b",
    answer: "d",
    choices: [
      { id: "b", label: "b" },
      { id: "d", label: "d" },
      { id: "p", label: "p" },
    ],
  },
  {
    id: "shadow1",
    kind: "shadow",
    prompt: "Lamp baaye taraf hai. Mez ka saaya kis taraf padega?",
    hint: "Saaya light ke ulti taraf padta hai.",
    lamp: "left",
    answer: "right",
    choices: [
      { id: "left", label: "Lamp ki taraf" },
      { id: "right", label: "Lamp se door, daaye" },
      { id: "none", label: "Saaya nahi padega" },
    ],
  },
  {
    id: "pattern1",
    kind: "pattern",
    prompt: "Vault pattern: 2, 3, 5, 8, ?",
    hint: "Har agla number pichhle do ka jod hai.",
    seq: ["2", "3", "5", "8", "?"],
    answer: "13",
    choices: [
      { id: "11", label: "11" },
      { id: "12", label: "12" },
      { id: "13", label: "13" },
    ],
  },
  {
    id: "g4",
    kind: "gears",
    prompt: "Aakhri tala. Driver clockwise, uske baad teen gear. Gear 3 kis taraf?",
    hint: "Gear 3 tak teen mesh. Teen baar palatne ke baad direction ulti hoti hai.",
    driver: "cw",
    gears: 4,
    ask: 3,
    answer: "ccw",
    choices: [
      { id: "cw", label: "Clockwise" },
      { id: "ccw", label: "Anti-clockwise" },
      { id: "none", label: "Vault khulega nahi" },
    ],
  },
];

export function crimeGrid(solved: number, mistakes: number) {
  return `${"🟩".repeat(Math.min(solved, 8))}${"🟥".repeat(Math.min(mistakes, 4))}`;
}
