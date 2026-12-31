export type AnomalySpot = {
  id: string;
  label: string;
  x: number;
  y: number;
};

export type AnomalyScene = {
  id: string;
  title: string;
  kind: "study" | "platform" | "kitchen";
  hint: string;
  spots: AnomalySpot[];
};

export const ANOMALY_SCENES: AnomalyScene[] = [
  {
    id: "study",
    title: "Padhai ka kamra",
    kind: "study",
    hint: "Ghadi, calendar, saaya, aaina aur khidki ko alag-alag dekho.",
    spots: [
      { id: "clock", label: "Ghadi ke dono kaante ek hi taraf", x: 62, y: 26 },
      { id: "calendar", label: "February mein 30 tareekh", x: 85, y: 42 },
      { id: "shadow", label: "Lamp ka saaya lamp ki taraf", x: 55, y: 70 },
      { id: "mirror", label: "Aaine mein khidki ki jagah ped", x: 43, y: 28 },
      { id: "window", label: "Raat ki khidki mein dopahar ka suraj", x: 17, y: 27 },
    ],
  },
  {
    id: "platform",
    title: "Raat ka platform",
    kind: "platform",
    hint: "Ghadi, patri, parchhai aur board padho.",
    spots: [
      { id: "clock", label: "Platform ghadi 12:70 dikha rahi hai", x: 73, y: 17 },
      { id: "shadow", label: "Aadmi ka saaya do taraf", x: 30, y: 86 },
      { id: "train", label: "Train patri ke bagal hawa mein", x: 58, y: 52 },
      { id: "board", label: "Board pe kal ki tareekh aaj likhi", x: 18, y: 16 },
      { id: "lamp", label: "Lamp jal raha, neeche andhera nahi, saaya gayab", x: 85, y: 32 },
    ],
  },
  {
    id: "kitchen",
    title: "Haveli rasoi",
    kind: "kitchen",
    hint: "Aag, paani, ghadi aur bartan ka hisaab lagao.",
    spots: [
      { id: "fire", label: "Chulha jal raha, bartan ke neeche barf", x: 31, y: 56 },
      { id: "pour", label: "Lota ulta, paani upar ja raha", x: 64, y: 40 },
      { id: "clock", label: "Ghadi ke kaante ek hi number pe nahi, 4:60", x: 79, y: 19 },
      { id: "mirror", label: "Aaine mein kettle gayab", x: 14, y: 36 },
      { id: "calendar", label: "Calendar pe 32 tareekh", x: 47, y: 18 },
    ],
  },
];
