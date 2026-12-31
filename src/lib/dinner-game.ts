export const DINNER_CASE = {
  id: "last-dinner",
  title: "The Last Dinner",
  scene: "Fictional haveli dinner. Soup ke bowl ke neeche ek chhupa letter mila. Kisi ne zehar nahi diya. Sawal: letter kisne rakha?",
  hint: "Letter rakhne wala Ananya ke bagal baitha tha, aur Farida ke saamne nahi.",
  culpritId: "vikram",
  seats: [
    { id: "meera", name: "Meera Singh", side: "Baaye", place: "Upar", opposite: "Vikram Singh", next: "Arjun Kapoor" },
    { id: "arjun", name: "Arjun Kapoor", side: "Baaye", place: "Beech", opposite: "Ananya Deshpande", next: "Meera aur Farida" },
    { id: "farida", name: "Farida Sultan", side: "Baaye", place: "Neeche", opposite: "Zafar Ali", next: "Arjun Kapoor" },
    { id: "vikram", name: "Vikram Singh", side: "Daaye", place: "Upar", opposite: "Meera Singh", next: "Ananya Deshpande" },
    { id: "ananya", name: "Ananya Deshpande", side: "Daaye", place: "Beech", opposite: "Arjun Kapoor", next: "Vikram aur Zafar" },
    { id: "zafar", name: "Zafar Ali", side: "Daaye", place: "Neeche", opposite: "Farida Sultan", next: "Ananya Deshpande" },
  ],
  relations: [
    "Meera, Vikram ki behen hai.",
    "Ananya, Arjun ki purani colleague hai.",
    "Farida aur Zafar ek hi shehar se hain.",
  ],
  statements: [
    { id: "meera", name: "Meera Singh", text: "Letter maine nahi rakha. Main Arjun ke bagal baithi thi." },
    { id: "arjun", name: "Arjun Kapoor", text: "Letter rakhne wala Farida ke saamne nahi baitha tha." },
    { id: "farida", name: "Farida Sultan", text: "Main Zafar ke saamne baithi thi, bagal mein nahi." },
    { id: "vikram", name: "Vikram Singh", text: "Ananya mere bagal mein thi. Maine letter nahi dekha." },
    { id: "ananya", name: "Ananya Deshpande", text: "Letter mere bowl ke neeche mila. Rakhne wala mere bagal baitha tha." },
    { id: "zafar", name: "Zafar Ali", text: "Main Farida ke saamne tha. Ananya mere bagal thi." },
  ],
  why: "Ananya ke bagal Vikram aur Zafar baithe the. Farida ke saamne Zafar hai, isliye Zafar nahi. Letter Vikram ne rakha.",
};
