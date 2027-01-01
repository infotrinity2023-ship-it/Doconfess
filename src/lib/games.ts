export const GAME_IDS = [
  "khudai-king",
  "room-404",
  "doshi-kaun",
  "crime-iq",
  "30-second-witness",
  "something-isnt-right",
  "impossible-journey",
  "evidence-auction",
  "last-dinner",
  "false-confession",
  "objection",
  "confession-roulette",
] as const;

export type GameId = (typeof GAME_IDS)[number];

export function isGameId(value: string): value is GameId {
  return (GAME_IDS as readonly string[]).includes(value);
}

export type GameFile = {
  id: GameId;
  href: string;
  kind: string;
  title: string;
  blurb: string;
  difficulty: string;
  minutes: string;
  cover: string;
  isNew: boolean;
};

export const GAME_FILES: GameFile[] = [
  {
    id: "khudai-king",
    href: "/khel/khudai-king",
    kind: "3D Khel",
    title: "Khudai King",
    blurb: "Gaon ki khudai. Khazana dhoondo, kalesh karo, smash zone mein stress utaro.",
    difficulty: "Medium",
    minutes: "3 min",
    cover: "/khel/khudai-king.webp",
    isNew: true,
  },
  {
    id: "room-404",
    href: "/khel/room-404",
    kind: "Escape Room",
    title: "Room 404",
    blurb: "Purana hotel, Room 404. Adhoora confession, teen deewarein, aur night manager ke lautne se pehle nikalna.",
    difficulty: "Medium",
    minutes: "15-20 min",
    cover: "/khel/room-404.svg",
    isNew: false,
  },
  {
    id: "doshi-kaun",
    href: "/khel/doshi-kaun",
    kind: "Detective",
    title: "Doshi Kaun: Office ka gayab laptop",
    blurb: "Clues uthao, bayaan suno, contradiction pakdo, phir ilzaam lagao.",
    difficulty: "Medium",
    minutes: "10-15 min",
    cover: "/khel/doshi-kaun.svg",
    isNew: false,
  },
  {
    id: "crime-iq",
    href: "/khel/crime-iq",
    kind: "Puzzle",
    title: "Crime IQ",
    blurb: "Gear, tala, nishaan aur aaina. Sahi jawab pe gears ghoomte hain.",
    difficulty: "Easy-Hard",
    minutes: "8-12 min",
    cover: "/khel/crime-iq.webp",
    isNew: true,
  },
  {
    id: "30-second-witness",
    href: "/khel/30-second-witness",
    kind: "Memory",
    title: "30-Second Witness",
    blurb: "Scene 30 second dikhegi, phir gayab. Paanch sawaal, yaad se.",
    difficulty: "Medium",
    minutes: "5-7 min",
    cover: "/khel/30-second-witness.webp",
    isNew: true,
  },
  {
    id: "something-isnt-right",
    href: "/khel/something-isnt-right",
    kind: "Spot",
    title: "Something Isn't Right",
    blurb: "Scene mein paanch cheezein galat hain. Ungli se pakdo.",
    difficulty: "Medium",
    minutes: "6-8 min",
    cover: "/khel/something-isnt-right.webp",
    isNew: true,
  },
  {
    id: "impossible-journey",
    href: "/khel/impossible-journey",
    kind: "Alibi",
    title: "The Impossible Journey",
    blurb: "Ticket, time-table aur bayaan. Kaunsa safar ho hi nahi sakta?",
    difficulty: "Medium",
    minutes: "7-10 min",
    cover: "/khel/impossible-journey.webp",
    isNew: true,
  },
  {
    id: "evidence-auction",
    href: "/khel/evidence-auction",
    kind: "Auction",
    title: "The Evidence Auction",
    blurb: "Das clue, sirf chaar kharid sakte ho. Phir doshi ka naam.",
    difficulty: "Hard",
    minutes: "6-8 min",
    cover: "/khel/evidence-auction.webp",
    isNew: true,
  },
  {
    id: "last-dinner",
    href: "/khel/last-dinner",
    kind: "Logic",
    title: "The Last Dinner",
    blurb: "Baithak, rishte aur bayaan. Soup ke neeche letter kisne rakha?",
    difficulty: "Hard",
    minutes: "8-10 min",
    cover: "/khel/last-dinner.webp",
    isNew: true,
  },
  {
    id: "false-confession",
    href: "/khel/false-confession",
    kind: "Mystery",
    title: "The False Confession",
    blurb: "Ek ne maan liya. Saboot kehte hain, yeh iqbaal jhootha hai.",
    difficulty: "Medium",
    minutes: "6-8 min",
    cover: "/khel/false-confession.webp",
    isNew: true,
  },
  {
    id: "objection",
    href: "/khel/objection",
    kind: "Court",
    title: "Objection!",
    blurb: "Saamne wale vakil ki line pakdo, galti batao, saboot pesh karo.",
    difficulty: "Medium",
    minutes: "6-8 min",
    cover: "/khel/objection.webp",
    isNew: true,
  },
  {
    id: "confession-roulette",
    href: "/khel/confession-roulette",
    kind: "Judgment",
    title: "Confession Roulette",
    blurb: "Gumnaam note. Clue padho, phir bolo: sach, jhooth, ya adhoora.",
    difficulty: "Easy",
    minutes: "4-6 min",
    cover: "/khel/confession-roulette.webp",
    isNew: true,
  },
];

export type DetectiveClue = { id: string; label: string; detail: string };
export type DetectiveStatement = { id: string; text: string; contradictedBy: string | null };
export type DetectiveSuspect = { id: string; name: string; role: string; statements: DetectiveStatement[] };

export const DETECTIVE_CASE = {
  id: "doshi-kaun",
  title: "Office ka gayab laptop",
  scene: "Fictional night shift. Cabin 4 ka laptop 8:30 ke baad gayab mila. Yeh kahani asli nahi hai.",
  culpritId: "kabir",
  clues: [
    { id: "log", label: "Access log", detail: "Badge 17 raat 8:12 pe cabin floor pe enter hua." },
    { id: "badge", label: "Badge list", detail: "Badge 17 manager Kabir ka hai." },
    { id: "cafe", label: "Cafeteria slip", detail: "Cafeteria 7:00 baje band ho chuki thi." },
    { id: "usb", label: "USB drive", detail: "Plant ke neeche USB mila, uspe initials R.K. hain." },
    { id: "roster", label: "Roster", detail: "Initials R.K. colleague Rehan ke hain." },
    { id: "cup", label: "Chai cup", detail: "Desk pe cup abhi garam tha. Koi 8:30 ke aas-paas yahan tha." },
  ] satisfies DetectiveClue[],
  suspects: [
    {
      id: "meera",
      name: "Meera",
      role: "Intern",
      statements: [
        { id: "meera-1", text: "Main 7:30 se cafeteria mein thi.", contradictedBy: "cafe" },
        { id: "meera-2", text: "Laptop maine subah last dekha tha.", contradictedBy: null },
      ],
    },
    {
      id: "kabir",
      name: "Kabir",
      role: "Manager",
      statements: [
        { id: "kabir-1", text: "Main 7 baje office se nikal gaya.", contradictedBy: "log" },
        { id: "kabir-2", text: "Badge 17 mera nahi hai.", contradictedBy: "badge" },
      ],
    },
    {
      id: "rehan",
      name: "Rehan",
      role: "Colleague",
      statements: [
        { id: "rehan-1", text: "Maine Kabir ke desk ko haath nahi lagaya.", contradictedBy: "usb" },
        { id: "rehan-2", text: "USB pe R.K. mera nahi hai.", contradictedBy: "roster" },
      ],
    },
    {
      id: "sita",
      name: "Sita",
      role: "Cleaner",
      statements: [
        { id: "sita-1", text: "Main sirf bins khaali karti hoon, cabin lock rehta hai.", contradictedBy: null },
        { id: "sita-2", text: "Maine laptop nahi uthaya.", contradictedBy: null },
      ],
    },
  ] satisfies DetectiveSuspect[],
};

export function objectionWorks(statementId: string, clueId: string): boolean {
  for (const suspect of DETECTIVE_CASE.suspects) {
    const statement = suspect.statements.find((item) => item.id === statementId);
    if (statement) return statement.contradictedBy === clueId;
  }
  return false;
}
