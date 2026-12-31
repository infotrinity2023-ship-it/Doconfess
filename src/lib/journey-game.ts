export type JourneyCase = {
  id: string;
  title: string;
  scene: string;
  hint: string;
  table: { station: string; time: string }[];
  clock: string;
  statements: { id: string; name: string; text: string }[];
  impossibleId: string;
  why: string;
};

export const JOURNEY_CASES: JourneyCase[] = [
  {
    id: "howrah",
    title: "Howrah mail",
    scene: "Fictional raat. Train Howrah se 6:30 shaam chali. Cuttack 2:10 raat pahunchti hai.",
    hint: "Cuttack ka time 2:10 hai. Raat 11 baje wahan platform nahi ho sakta.",
    clock: "Platform clock, Cuttack: 2:10",
    table: [
      { station: "Howrah", time: "18:30" },
      { station: "Kharagpur", time: "21:15" },
      { station: "Cuttack", time: "02:10" },
    ],
    statements: [
      { id: "asha", name: "Asha Sen", text: "Main Kharagpur pe 9:15 raat utri. Train tabhi aayi thi." },
      { id: "imran", name: "Imran Qureshi", text: "Cuttack platform pe raat 11 baje maine chai pi. Train wahin khadi thi." },
      { id: "leela", name: "Leela Das", text: "Main Howrah se 6:30 shaam chadhi, seat 14." },
    ],
    impossibleId: "imran",
    why: "Time-table ke mutabik train Cuttack 2:10 pe aati hai. Raat 11 baje Imran wahan nahi ho sakta.",
  },
  {
    id: "pune",
    title: "Pune passenger",
    scene: "Fictional subah. Train Pune 7:05, Lonavala 8:10, Karjat 9:00.",
    hint: "Lonavala 8:10 pe aati hai. 7:40 ka bayaan jaldi hai.",
    clock: "Station clock, Lonavala: 8:10",
    table: [
      { station: "Pune", time: "07:05" },
      { station: "Lonavala", time: "08:10" },
      { station: "Karjat", time: "09:00" },
    ],
    statements: [
      { id: "neel", name: "Neel Joshi", text: "Pune se 7:05 pe chadha, ticket mere paas hai." },
      { id: "rhea", name: "Rhea Kulkarni", text: "Lonavala pe 7:40 pe train pakdi. Platform pe bheed thi." },
      { id: "omar", name: "Omar Sheikh", text: "Karjat 9:00 pe utra, phir chai li." },
    ],
    impossibleId: "rhea",
    why: "Train Lonavala 8:10 pe aati hai. 7:40 pe Rhea use pakad nahi sakti.",
  },
  {
    id: "jaipur",
    title: "Jaipur night",
    scene: "Fictional raat. Jaipur 10:20, Ajmer 12:05, Abu Road 3:40.",
    hint: "Ajmer 12:05. Usse pehle wahan platform pe milna namumkin hai.",
    clock: "Platform clock, Ajmer: 12:05",
    table: [
      { station: "Jaipur", time: "22:20" },
      { station: "Ajmer", time: "00:05" },
      { station: "Abu Road", time: "03:40" },
    ],
    statements: [
      { id: "mira", name: "Mira Rathore", text: "Jaipur 10:20 pe chadhi, coach B." },
      { id: "dev", name: "Dev Malhotra", text: "Ajmer platform pe raat 11:10 pe dost se mila. Train khadi thi." },
      { id: "sana", name: "Sana Ali", text: "Abu Road 3:40 pe utri, andhera tha." },
    ],
    impossibleId: "dev",
    why: "Train Ajmer 12:05 pe pahunchti hai. 11:10 pe Dev wahan train ke saath nahi ho sakta.",
  },
];
