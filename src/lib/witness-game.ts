export type WitnessQuestion = {
  id: string;
  prompt: string;
  answer: string;
  choices: { id: string; label: string }[];
};

export type WitnessScene = {
  id: string;
  title: string;
  image?: string;
  kind: "photo" | "office" | "kitchen";
  hint: string;
  questions: WitnessQuestion[];
};

export const WITNESS_SCENES: WitnessScene[] = [
  {
    id: "waiting",
    title: "Waiting room",
    image: "/khel/30-second-witness.webp",
    kind: "photo",
    hint: "Ghadi, cups, chhata aur suitcase ko ek saath dekho.",
    questions: [
      {
        id: "clock",
        prompt: "Deewar ki ghadi kitne baje dikha rahi thi?",
        answer: "1010",
        choices: [
          { id: "1010", label: "10:10" },
          { id: "0930", label: "9:30" },
          { id: "1200", label: "12:00" },
        ],
      },
      {
        id: "cups",
        prompt: "Mez pe kitne chai cups the?",
        answer: "4",
        choices: [
          { id: "2", label: "2" },
          { id: "3", label: "3" },
          { id: "4", label: "4" },
        ],
      },
      {
        id: "umbrella",
        prompt: "Chhate ka rang kya tha?",
        answer: "laal",
        choices: [
          { id: "laal", label: "Laal" },
          { id: "kala", label: "Kala" },
          { id: "neela", label: "Neela" },
        ],
      },
      {
        id: "case",
        prompt: "Suitcase khula tha ya band?",
        answer: "khula",
        choices: [
          { id: "khula", label: "Khula" },
          { id: "band", label: "Band" },
          { id: "nahi", label: "Suitcase tha hi nahi" },
        ],
      },
      {
        id: "hat",
        prompt: "Topi kahan padi thi?",
        answer: "zameen",
        choices: [
          { id: "mez", label: "Mez pe" },
          { id: "zameen", label: "Zameen pe" },
          { id: "bench", label: "Bench pe" },
        ],
      },
    ],
  },
  {
    id: "office",
    title: "Station office",
    kind: "office",
    hint: "Neeli topi, teen glass, aur ghadi 3:15 yaad rakho.",
    questions: [
      {
        id: "clock",
        prompt: "Office ki ghadi kitne baje thi?",
        answer: "315",
        choices: [
          { id: "315", label: "3:15" },
          { id: "600", label: "6:00" },
          { id: "915", label: "9:15" },
        ],
      },
      {
        id: "glasses",
        prompt: "Mez pe kitne glass the?",
        answer: "3",
        choices: [
          { id: "1", label: "1" },
          { id: "3", label: "3" },
          { id: "5", label: "5" },
        ],
      },
      {
        id: "cap",
        prompt: "Kursi pe rakhi topi ka rang?",
        answer: "neeli",
        choices: [
          { id: "neeli", label: "Neeli" },
          { id: "laal", label: "Laal" },
          { id: "safed", label: "Safed" },
        ],
      },
      {
        id: "paper",
        prompt: "Akhbaar kahan tha?",
        answer: "farsh",
        choices: [
          { id: "farsh", label: "Farsh pe" },
          { id: "mez", label: "Mez pe" },
          { id: "khidki", label: "Khidki pe" },
        ],
      },
      {
        id: "lamp",
        prompt: "Lamp jal raha tha ya bujha?",
        answer: "jal",
        choices: [
          { id: "jal", label: "Jal raha tha" },
          { id: "bujha", label: "Bujha tha" },
          { id: "nahi", label: "Lamp nahi tha" },
        ],
      },
    ],
  },
  {
    id: "kitchen",
    title: "Haveli kitchen",
    kind: "kitchen",
    hint: "Do bartan, ek laal kettle, aur billi darwaze ke paas.",
    questions: [
      {
        id: "kettle",
        prompt: "Kettle ka rang kya tha?",
        answer: "laal",
        choices: [
          { id: "laal", label: "Laal" },
          { id: "peela", label: "Peela" },
          { id: "kala", label: "Kala" },
        ],
      },
      {
        id: "pots",
        prompt: "Chulhe pe kitne bartan the?",
        answer: "2",
        choices: [
          { id: "1", label: "1" },
          { id: "2", label: "2" },
          { id: "4", label: "4" },
        ],
      },
      {
        id: "cat",
        prompt: "Billi kahan baithi thi?",
        answer: "darwaza",
        choices: [
          { id: "darwaza", label: "Darwaze ke paas" },
          { id: "mez", label: "Mez pe" },
          { id: "khidki", label: "Khidki pe" },
        ],
      },
      {
        id: "clock",
        prompt: "Kitchen ghadi kitne baje thi?",
        answer: "745",
        choices: [
          { id: "745", label: "7:45" },
          { id: "200", label: "2:00" },
          { id: "1100", label: "11:00" },
        ],
      },
      {
        id: "spoon",
        prompt: "Chammach kahan pada tha?",
        answer: "farsh",
        choices: [
          { id: "farsh", label: "Farsh pe" },
          { id: "bartan", label: "Bartan ke andar" },
          { id: "tokri", label: "Tokri mein" },
        ],
      },
    ],
  },
];
