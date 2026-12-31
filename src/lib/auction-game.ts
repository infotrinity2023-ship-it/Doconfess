export type AuctionClue = {
  id: string;
  lot: string;
  title: string;
  detail: string;
  useful: boolean;
};

export const AUCTION_CASE = {
  id: "evidence-auction",
  title: "Haveli ki gayab diary",
  scene: "Fictional case. Das clue, chaar credit. Har clue 1 credit. Phir doshi ka naam.",
  hint: "Gate log, neeli ink, aur bag ki talashi sabse kaam ki hain. Afwaah sasti lagti hai, kaam ki nahi.",
  culpritId: "farhan",
  credits: 4,
  suspects: [
    { id: "rohan", name: "Rohan Iyer", role: "Mehmaan" },
    { id: "naina", name: "Naina Bose", role: "Librarian" },
    { id: "farhan", name: "Farhan Ali", role: "Munshi" },
    { id: "saba", name: "Saba Khan", role: "Cook" },
  ],
  clues: [
    { id: "gate", lot: "1", title: "Gate log", detail: "Raat 9:10 pe sirf Farhan Ali andar aaya. Baaki teen 8 baje ke baad bahar the.", useful: true },
    { id: "ink", lot: "2", title: "Neeli ink", detail: "Diary ke cover pe neeli ink. Farhan hi neeli ink use karta hai.", useful: true },
    { id: "bag", lot: "3", title: "Bag ki talashi", detail: "Farhan ke bag mein diary ka phata kona mila.", useful: true },
    { id: "key", lot: "4", title: "Library chabi", detail: "Chabi Naina ke paas thi, lekin lock toota nahi. Chori lock se nahi hui.", useful: false },
    { id: "gossip", lot: "5", title: "Bazaar ki afwaah", detail: "Kisi ne kaha Rohan udaas tha. Yeh saboot nahi.", useful: false },
    { id: "recipe", lot: "6", title: "Rasoi slip", detail: "Saba 9 baje rasoi mein thi, diary wahan nahi gayi.", useful: false },
    { id: "shoe", lot: "7", title: "Joota nishaan", detail: "Nishaan barish mein mit gaya. Kisi ek ka size nahi batata.", useful: false },
    { id: "receipt", lot: "8", title: "Chai receipt", detail: "Rohan 9:20 pe station chai pe tha, haveli se door.", useful: true },
    { id: "glove", lot: "9", title: "Dastana", detail: "Dastana sabke size ka lagta hai. Kuch sabit nahi.", useful: false },
    { id: "watch", lot: "10", title: "Ghadi", detail: "Naina ki ghadi 9 pe ruk gayi, lekin woh us waqt library mein sign-in thi.", useful: false },
  ] satisfies AuctionClue[],
};

export function auctionScore(bought: string[], accused: string) {
  const useful = AUCTION_CASE.clues.filter((clue) => clue.useful && bought.includes(clue.id)).length;
  const won = accused === AUCTION_CASE.culpritId;
  return { useful, won, smart: useful >= 3 };
}
