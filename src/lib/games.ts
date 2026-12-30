export type GameFile = {
  id: "room-404" | "doshi-kaun";
  href: string;
  kind: "Escape Room" | "Detective";
  title: string;
  blurb: string;
  difficulty: string;
  minutes: string;
};

export const GAME_FILES: GameFile[] = [
  {
    id: "room-404",
    href: "/khel/room-404",
    kind: "Escape Room",
    title: "Room 404",
    blurb: "Purana hotel, Room 404. Adhoora confession, teen deewarein, aur night manager ke lautne se pehle nikalna.",
    difficulty: "Medium",
    minutes: "15-20 min",
  },
  {
    id: "doshi-kaun",
    href: "/khel/doshi-kaun",
    kind: "Detective",
    title: "Doshi Kaun: Office ka gayab laptop",
    blurb: "Clues uthao, bayaan suno, contradiction pakdo, phir ilzaam lagao.",
    difficulty: "Medium",
    minutes: "10-15 min",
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
