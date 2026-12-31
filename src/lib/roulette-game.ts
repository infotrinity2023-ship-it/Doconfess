export type RouletteRound = {
  id: string;
  note: string;
  clues: string[];
  answer: "sach" | "jhooth" | "adhoora";
  why: string;
  hint: string;
};

export const ROULETTE_ROUNDS: RouletteRound[] = [
  {
    id: "c1",
    note: "Maine office ki aakhri chai khatam kar di.",
    clues: ["Desk pe sirf ek khaali cup mila.", "Us shaam office mein aur koi cup nahi tha."],
    answer: "sach",
    why: "Clue note se milte hain. Cup khaali tha, aur doosra cup nahi tha.",
    hint: "Dono clue note ko support karte hain.",
  },
  {
    id: "c2",
    note: "Main kal ki party mein gaya hi nahi.",
    clues: ["Photo mein woh darwaze pe khada hai.", "Uske jooton pe party hall ki mitti hai."],
    answer: "jhooth",
    why: "Photo aur mitti kehte hain ki woh party mein tha.",
    hint: "Note aur photo ek doosre ko kaat-te hain.",
  },
  {
    id: "c3",
    note: "Maine dost ko message bheja.",
    clues: ["Message pahunch gaya.", "Note mein yeh nahi likha ki message mein maafi thi, jo dost dhoondh raha tha."],
    answer: "adhoora",
    why: "Message gaya, lekin maafi wali baat note mein chhoot gayi.",
    hint: "Kuch sach hai, lekin poori baat nahi.",
  },
  {
    id: "c4",
    note: "Maine kisi ka credit nahi liya.",
    clues: ["Team sheet pe uska naam akela lead hai.", "Asli kaam Rhea ne kiya tha."],
    answer: "jhooth",
    why: "Sheet pe uska naam hai, jabki kaam Rhea ka tha.",
    hint: "Credit wali line saboot se ulti hai.",
  },
  {
    id: "c5",
    note: "Main aaj jaldi so gaya.",
    clues: ["Phone 11:10 pe lock hua.", "Subah 6 baje alarm khud band mila."],
    answer: "sach",
    why: "Phone jaldi lock hua, aur subah alarm chala. Note tikta hai.",
    hint: "Dono clue neend ke saath baithte hain.",
  },
  {
    id: "c6",
    note: "Maine ghar pe sab bata diya.",
    clues: ["Ghar pe sirf itna kaha: der ho gayi.", "Asli wajah, ticket cancel, chhupa li."],
    answer: "adhoora",
    why: "Kuch bataya, lekin ticket wali baat chhupa li.",
    hint: "Note poora sach nahi kehta.",
  },
  {
    id: "c7",
    note: "Maine dost ko ignore nahi kiya.",
    clues: ["Chat mein teen message unread pade hain.", "Usne jaan-boojh kar reply nahi kiya."],
    answer: "jhooth",
    why: "Unread message kehte hain ki ignore kiya gaya.",
    hint: "Note aur chat ulti hain.",
  },
  {
    id: "c8",
    note: "Maine ek secret rakha, kisi ko nahi bataya.",
    clues: ["Secret ab bhi diary mein band hai.", "Diary ki chabi sirf usi ke paas hai."],
    answer: "sach",
    why: "Diary band hai, chabi usi ke paas. Note tikta hai.",
    hint: "Clue secret ko kholte nahi.",
  },
];
