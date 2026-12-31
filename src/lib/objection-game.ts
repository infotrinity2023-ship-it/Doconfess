export type ObjectionRound = {
  id: string;
  lawyer: string;
  line: string;
  hint: string;
  flawId: string;
  evidenceId: string;
  flaws: { id: string; label: string }[];
  evidence: { id: string; label: string }[];
};

export const OBJECTION_CASE = {
  id: "objection",
  title: "Objection!",
  scene: "Fictional haveli diary case. Vakil Kabir Rizvi ki line pakdo. Koi asli kanoon dhara nahi, koi asli adalat nahi.",
  rounds: [
    {
      id: "r1",
      lawyer: "Kabir Rizvi",
      line: "Diary gayab hui, isliye Farhan doshi hai. Aur koi saboot nahi chahiye.",
      hint: "Gayab hona aur Farhan ka naam, beech mein koi kadam nahi.",
      flawId: "jump",
      evidenceId: "bag",
      flaws: [
        { id: "jump", label: "Seedha natija, beech ka saboot gayab" },
        { id: "time", label: "Time galat padha gaya" },
        { id: "name", label: "Naam ki spelling galat" },
      ],
      evidence: [
        { id: "bag", label: "Diary Farhan ke bag mein nahi, Naina ke locker mein mili" },
        { id: "chai", label: "Us shaam chai thandi thi" },
        { id: "rain", label: "Bahar halki barish thi" },
      ],
    },
    {
      id: "r2",
      lawyer: "Kabir Rizvi",
      line: "Naina chup rahi, isliye woh sach bol rahi hai.",
      hint: "Chup rehna saboot nahi hota.",
      flawId: "silence",
      evidenceId: "gate",
      flaws: [
        { id: "silence", label: "Chuppi ko sach maan liya" },
        { id: "loud", label: "Awaaz bahut tez thi" },
        { id: "seat", label: "Kursi galat jagah thi" },
      ],
      evidence: [
        { id: "gate", label: "Gate log kehta hai Naina 9 baje library mein sign-in thi" },
        { id: "menu", label: "Dinner mein soup tha" },
        { id: "lamp", label: "Corridor ka lamp jal raha tha" },
      ],
    },
    {
      id: "r3",
      lawyer: "Kabir Rizvi",
      line: "Farhan aksar late aata hai, isliye diary usi ne li.",
      hint: "Aadat aur is raat ka kaam, dono alag baatein hain.",
      flawId: "habit",
      evidenceId: "library",
      flaws: [
        { id: "habit", label: "Purani aadat ko is raat ka saboot bana diya" },
        { id: "ink", label: "Ink ka rang bhool gaye" },
        { id: "seat", label: "Baithne ki jagah galat" },
      ],
      evidence: [
        { id: "library", label: "Us raat Farhan library register mein 8 se 10 sign-in tha" },
        { id: "spoon", label: "Mez pe ek chammach kam tha" },
        { id: "window", label: "Khidki khuli thi" },
      ],
    },
  ] satisfies ObjectionRound[],
};
