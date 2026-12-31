export const FALSE_CASE = {
  id: "false-confession",
  title: "The False Confession",
  scene: "Fictional case. Kabir Mehra ne likha ki usne akela diary uthayi. Teen line saboot se takrati hain.",
  hint: "Train ticket, ink, aur Naina ka bayaan teen alag jhooth pakadte hain.",
  letter: [
    { id: "alone", text: "Maine akela, bina kisi madad ke, haveli ki diary uthayi." },
    { id: "night", text: "Yeh 28 April ki raat hua, jab main haveli mein hi tha." },
    { id: "ink", text: "Maine cover pe apni kaali ink se nishaan lagaya." },
    { id: "sorry", text: "Mujhe afsos hai. Yeh meri galti hai." },
  ],
  contradictions: ["alone", "night", "ink"],
  evidence: [
    { id: "ticket", title: "Train ticket", detail: "Kabir 28 April raat 8:40 ki train pe shehar se bahar tha." },
    { id: "inkpot", title: "Ink ki shishi", detail: "Diary pe neeli ink hai. Kabir ki mez pe sirf kaali ink mili." },
    { id: "naina", title: "Naina ka bayaan", detail: "Naina ne diary Farhan Ali ke bag mein dekhi, Kabir ke kamre mein nahi." },
  ],
  answers: [
    { id: "farhan", label: "Farhan ne diary uthayi. Kabir ka iqbaal jhootha hai." },
    { id: "kabir", label: "Kabir sach bol raha hai. Ticket nakli hai." },
    { id: "naina", label: "Naina ne diary chhupayi, Kabir ne madad ki." },
  ],
  truthId: "farhan",
  why: "Kabir us raat train pe tha, ink neeli thi, aur diary Farhan ke bag mein thi. Isliye iqbaal jhootha hai.",
};
