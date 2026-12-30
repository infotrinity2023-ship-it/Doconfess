import { writeFileSync } from "node:fs";

const cases = [
  ["Relationship", "Anniversary pe silent treatment", "Party A ne anniversary dinner cancel kiya kyunki Party B ne subah gift nahi diya.", "Party B kehta hai gift courier late tha, dinner cancel karna zyada bada reaction tha."],
  ["Relationship", "Read receipt ka jhagda", "Party A gussa hai kyunki Party B ne message padhkar do ghante reply nahi kiya.", "Party B kehta hai meeting mein phone silent tha, ignore karna intention nahi tha."],
  ["Relationship", "Movie night spoil", "Party A ne climax pehle bata diya, Party B ka plan toot gaya.", "Party B kehta hai trailer mein climax pehle se tha, spoil kehna unfair hai."],
  ["Relationship", "Shared playlist delete", "Party A ne unka pehla gaana playlist se hata diya.", "Party B kehta hai woh gaana ab awkward lagta tha, pehle poochna chahiye tha."],
  ["Relationship", "Late night location pin", "Party A ne raat ko location maangi, Party B ne pin nahi bheja.", "Party B kehta hai battery low thi aur sawal control jaisa laga."],
  ["Relationship", "Birthday post skip", "Party A ne birthday pe public post nahi kiya.", "Party B kehta hai unhe public display pasand nahi, private wish kaafi thi."],
  ["Relationship", "Ex ki story like", "Party A ne purane dost ki story like ki, Party B hurt hua.", "Party A kehta hai woh sirf purani photo thi, koi hidden baat nahi."],
  ["Relationship", "Trip plan last minute", "Party A ne trip ke din plan badal diya.", "Party B kehta hai weather warning aayi thi, safety pehle thi."],
  ["Relationship", "Phone unlock maanga", "Party A ne phone unlock karne ko kaha.", "Party B kehta hai privacy toot-ti hai, trust ka matlab lock nahi."],
  ["Relationship", "Family dinner skip", "Party A Party B ke ghar dinner pe nahi gaya.", "Party A kehta hai office deadline thi, Party B kehta hai pehle se date pakki thi."],
  ["Relationship", "Jealousy on group photo", "Party A ne group photo mein kisi aur ke paas khade hone pe sawal kiya.", "Party B kehta hai photo random thi, sawal public chat mein nahi hona chahiye tha."],
  ["Relationship", "Gift receipt wapas", "Party A ne gift ke saath receipt rakh di.", "Party B kehta hai receipt practical thi, insult nahi."],
  ["Relationship", "Call cut mid fight", "Party A ne beech call kaat di.", "Party A kehta hai awaaz unchi ho rahi thi, break chahiye tha. Party B kehta hai baat adhoori reh gayi."],
  ["Friendship", "Secret birthday leak", "Party A ne surprise party ki baat pehle bata di.", "Party A kehta hai Party B ko anxiety hoti hai surprises se. Party B kehta hai surprise unka tha."],
  ["Friendship", "Borrowed hoodie stain", "Party A ne hoodie wapas ki, uspe chai ka daag tha.", "Party A kehta hai daag pehle se halka tha. Party B kehta hai hoodie saaf gayi thi."],
  ["Friendship", "Group trip payment", "Party A ne trip ka advance late bhara.", "Party A kehta hai salary late aayi. Party B kehta hai booking unke naam pe hold thi."],
  ["Friendship", "Inside joke public", "Party A ne private joke class group mein likh diya.", "Party B kehta hai woh joke unki kamzori pe tha."],
  ["Friendship", "Ride cancel rain", "Party A ne baarish mein ride cancel ki.", "Party A kehta hai bike slip ho rahi thi. Party B kehta hai pehle message karna chahiye tha."],
  ["Friendship", "Notes photo refuse", "Party A ne exam notes ki photo nahi bheji.", "Party A kehta hai notes unki mehnat the. Party B kehta hai pichhli baar unhone notes share kiye the."],
  ["Friendship", "Cafe bill split", "Party A ne bill equal split maanga.", "Party B kehta hai unhone sirf chai pi thi, dessert Party A ne order kiya."],
  ["Friendship", "Voice note forwarded", "Party A ne private voice note dusre dost ko forward kiya.", "Party A kehta hai woh funny tha. Party B kehta hai usme personal baat thi."],
  ["Friendship", "Seat saved cinema", "Party A ne cinema seat kisi aur ko de di.", "Party A kehta hai Party B late tha. Party B kehta hai traffic message pehle aa chuka tha."],
  ["Friendship", "Game night quit", "Party A beech game chhodkar chala gaya.", "Party A kehta hai team ne unhe blame kiya. Party B kehta hai quit karna match todna tha."],
  ["Friendship", "Borrowed charger lost", "Party A ne charger wapas nahi kiya.", "Party A kehta hai charger bag mein reh gaya aur baad mein mila. Party B kehta hai do din phone band raha."],
  ["Friendship", "Plan without invite", "Party A ne weekend plan banaya aur Party B ko last mein bataya.", "Party B kehta hai woh plan pehle se unke saath socha gaya tha."],
  ["Friendship", "Screenshot of chat", "Party A ne chat ka screenshot group mein daala.", "Party A kehta hai context clear karna tha. Party B kehta hai private chat public nahi honi chahiye."],
  ["Office", "Slide pe naam", "Party A ka idea slide pe Party B ke naam se gaya.", "Party B kehta hai idea common notes se aaya, credit team ka hai."],
  ["Office", "Chai round skip", "Party A ne office chai round skip kiya.", "Party B kehta hai pichhli baar Party A ne hi round miss kiya tha."],
  ["Office", "Meeting late join", "Party A meeting mein 12 minute late aaya.", "Party A kehta hai pichhli call overshoot hui. Party B kehta hai client wait kar raha tha."],
  ["Office", "Leave cover refuse", "Party A ne Party B ki leave cover nahi ki.", "Party A kehta hai unka apna deadline tha. Party B kehta hai pehle haan bola gaya tha."],
  ["Office", "Printer jam blame", "Party A ne printer jam ka blame Party B pe daala.", "Party B kehta hai paper tray pehle se galat set thi."],
  ["Office", "Credit on group mail", "Party A ne group mail mein sirf apna naam likha.", "Party A kehta hai mail unhone draft ki. Party B kehta hai numbers unhone nikale the."],
  ["Office", "Desk plant move", "Party A ne shared desk ka plant hata diya.", "Party A kehta hai plant unki keyboard dhak raha tha. Party B kehta hai plant office ka tha."],
  ["Office", "Lunch order change", "Party A ne group lunch order badal diya.", "Party A kehta hai ek colleague allergic tha. Party B kehta hai pehle confirm karna chahiye tha."],
  ["Office", "File late upload", "Party A ne project file late upload ki.", "Party B kehta hai deadline Party A ne aakhri waqt badli thi."],
  ["Office", "Headset without ask", "Party A ne Party B ka headset use kiya.", "Party A kehta hai call urgent thi. Party B kehta hai headset personal hai."],
  ["Office", "Feedback in public", "Party A ne Party B ki galti standup mein boli.", "Party A kehta hai process clear karna tha. Party B kehta hai pehle private baat honi chahiye thi."],
  ["Office", "Cab share drop", "Party A ne cab share cancel kiya.", "Party A kehta hai route badal gaya. Party B kehta hai unhe office late pahunchna pada."],
  ["Office", "Sticky note idea", "Party A ne Party B ke sticky note wale idea ko apna bola.", "Party B kehta hai note unke desk pe pada tha, copy nahi honi chahiye thi."],
  ["Family", "Festival dish skip", "Party A ne festival pe dish nahi banayi.", "Party A kehta hai unhe recipe nahi aati. Party B kehta hai pehle se zimmedari unki thi."],
  ["Family", "Photo in family group", "Party A ne family group mein photo bheji jisme Party B ready nahi tha.", "Party B kehta hai permission nahi li gayi."],
  ["Family", "Remote control war", "Party A ne match ke beech channel badla.", "Party A kehta hai news urgent thi. Party B kehta hai match ka last over tha."],
  ["Family", "Guest room occupy", "Party A ne guest room apne kaam ke liye le liya.", "Party B kehta hai mehmaan aa rahe the."],
  ["Family", "Shared scooter scratch", "Party A ne scooter wapas kiya, scratch ke saath.", "Party A kehta hai scratch pehle se tha. Party B kehta hai photo pehle nahi thi."],
  ["Family", "Dinner opinion loud", "Party A ne dinner pe Party B ke career pe comment kiya.", "Party A kehta hai advice thi. Party B kehta hai mehmaanon ke saamne nahi bolna chahiye tha."],
  ["Family", "Medicine reminder miss", "Party A ne dawai yaad nahi dilayi.", "Party A kehta hai reminder Party B ka tha. Party B kehta hai ghar mein ek hi person available tha."],
  ["Family", "TV volume night", "Party A ne raat ko TV tez chalaya.", "Party B kehta hai subah jaldi uthna tha."],
  ["Family", "Leftover dabba", "Party A ne Party B ka leftover kha liya.", "Party A kehta hai dabbe pe naam nahi tha. Party B kehta hai fridge mein jagah unki thi."],
  ["Family", "Cousin gift compare", "Party A ne gift compare karke comment kiya.", "Party B kehta hai budget alag tha, compare karna theek nahi."],
  ["Family", "Keys misplaced", "Party A ne ghar ki duplicate key kho di.", "Party A kehta hai key ring toot gayi thi. Party B kehta hai lock badalna pada."],
  ["Family", "Call during prayer quiet", "Party A ne shaant waqt mein call speaker pe chala di.", "Party B kehta hai ghar ke rules pehle se the."],
  ["Family", "Weekend chore chart", "Party A ne chore chart follow nahi kiya.", "Party A kehta hai chart unse pooche bina bana. Party B kehta hai chart sabne maana tha."],
  ["Roommate", "Fridge shelf war", "Party A ne Party B ka dabba shelf se hata diya.", "Party B kehta hai dabbe pe naam nahi tha aur shelf full thi."],
  ["Roommate", "Night music", "Party A ne raat ko music band karne ko kaha.", "Party B kehta hai headphones pehle se lage the."],
  ["Roommate", "Guest overnight", "Party A ne bina bataye dost ko raat rok liya.", "Party A kehta hai last bus nikal chuki thi. Party B kehta hai pehle message zaroori tha."],
  ["Roommate", "Bathroom queue", "Party A ne bathroom 25 minute occupy kiya.", "Party A kehta hai geyser late garam hua. Party B kehta hai office nikalna tha."],
  ["Roommate", "WiFi password change", "Party A ne WiFi password badal diya.", "Party A kehta hai bill Party B ne late bhara. Party B kehta hai password change se unka kaam ruka."],
  ["Roommate", "Dishes overnight", "Party A ne bartan raat bhar sink mein chhode.", "Party A kehta hai subah dhone ka plan tha. Party B kehta hai smell aa rahi thi."],
  ["Roommate", "AC temperature", "Party A ne AC 18 pe set kiya.", "Party B kehta hai bill shared hai aur 24 kaafi tha."],
  ["Roommate", "Parcel opened", "Party A ne Party B ka parcel khol diya.", "Party A kehta hai delivery boy ne unka naam bola. Party B kehta hai naam clear likha tha."],
  ["Roommate", "Balcony clothes", "Party A ne Party B ke kapde balcony se hata diye.", "Party A kehta hai baarish aa rahi thi. Party B kehta hai kapde unke the, poochna chahiye tha."],
  ["Roommate", "Shared milk", "Party A ne last doodh use kar liya.", "Party A kehta hai doodh common tha. Party B kehta hai unhone subah kharida tha."],
  ["Roommate", "Door lock late", "Party A late aaya aur bell bajayi.", "Party B kehta hai spare key pehle se di gayi thi."],
  ["Roommate", "Trash day miss", "Party A ne trash day miss kiya.", "Party A kehta hai calendar unke phone mein nahi tha. Party B kehta hai chart fridge pe tha."],
  ["Roommate", "Study lamp", "Party A ne shared lamp apne kamre mein le liya.", "Party B kehta hai lamp hall ke liye tha."],
  ["College", "Group project vanish", "Party A presentation se ek din pehle gayab ho gaya.", "Party A kehta hai fever tha. Party B kehta hai draft unke paas tha aur share nahi hua."],
  ["College", "Notes close group", "Party A ne exam notes sirf close group ko diye.", "Party B kehta hai notes class ke the."],
  ["College", "Lab partner swap", "Party A ne lab partner badal liya.", "Party A kehta hai timing match nahi ho rahi thi. Party B kehta hai pair pehle lock ho chuka tha."],
  ["College", "Attendance proxy hint", "Party A ne Party B se attendance ke liye kaha.", "Party B ne mana kiya. Party A kehta hai ek baar help maangi thi, lecture nahi."],
  ["College", "Fest stall credit", "Party A ne fest stall ka credit le liya.", "Party B kehta hai stall unhone set kiya tha."],
  ["College", "Library book late", "Party A ne shared library book late return ki.", "Party B kehta hai fine unke card pe aaya."],
  ["College", "Canteen seat hold", "Party A ne canteen seat bag se rok rakhi.", "Party B kehta hai seat public thi aur line lagi thi."],
  ["College", "Assignment format", "Party A ne assignment format last night badla.", "Party B kehta hai unka draft purane format mein tha."],
  ["College", "Club election poster", "Party A ne Party B ka poster hata diya.", "Party A kehta hai poster notice board ke rule ke bahar tha."],
  ["College", "Practical file copy", "Party A ne practical file dekhne se mana kiya.", "Party B kehta hai pichhli file unhone share ki thi."],
  ["College", "Bus pass borrow", "Party A ne bus pass wapas late kiya.", "Party B kehta hai unhe conductor ke saamne problem hui."],
  ["College", "Seminar question steal", "Party A ne seminar mein wahi sawal poocha jo Party B soch raha tha.", "Party A kehta hai sawal obvious tha. Party B kehta hai unhone pehle discuss kiya tha."],
  ["College", "Hostel gate sign", "Party A ne Party B ka naam gate register mein galat likha.", "Party A kehta hai handwriting jaldi mein thi. Party B kehta hai warden ne unhe bulaya."],
  ["Petty Kalesh", "Last samosa", "Party A ne plate ka last samosa utha liya.", "Party B kehta hai samosa unhone pehle side mein rakha tha."],
  ["Petty Kalesh", "Elevator close", "Party A ne lift band kar di jab Party B aa raha tha.", "Party A kehta hai unhone Party B ko dekha nahi."],
  ["Petty Kalesh", "Pen borrowed forever", "Party A ne pen wapas nahi kiya.", "Party A kehta hai pen ordinary tha. Party B kehta hai woh exam wala pen tha."],
  ["Petty Kalesh", "Queue cut chai", "Party A chai line mein beech mein aa gaya.", "Party A kehta hai woh sirf token poochne aaya tha."],
  ["Petty Kalesh", "Umbrella drip", "Party A ne geeli chhatri seat pe rakh di.", "Party B kehta hai unki file bheeg gayi."],
  ["Petty Kalesh", "Playlist skip", "Party A ne Party B ka gaana skip kar diya.", "Party A kehta hai gaana teen baar chal chuka tha."],
  ["Petty Kalesh", "Window seat fight", "Party A ne train window seat pe pehle baithkar claim kiya.", "Party B kehta hai ticket pe window unki thi."],
  ["Petty Kalesh", "Reply with full stop", "Party A ko laga Party B ka full stop gussa hai.", "Party B kehta hai woh bas sentence khatam kar rahe the."],
  ["Petty Kalesh", "Shared snack hide", "Party A ne biscuits cupboard ke peeche rakh diye.", "Party A kehta hai woh baad ke liye the. Party B kehta hai snack shared tha."],
  ["Petty Kalesh", "Photo crop", "Party A ne group photo se Party B ko crop kar diya.", "Party A kehta hai frame mein sirf do log fit ho rahe the."],
  ["Petty Kalesh", "Doorbell spam", "Party A ne do baar bell bajayi.", "Party B kehta hai woh ek call pe the."],
  ["Petty Kalesh", "Parking cone", "Party A ne parking mein cone hata diya.", "Party A kehta hai cone bina permission ka tha. Party B kehta hai jagah unhone subah roki thi."],
  ["Petty Kalesh", "Charging point", "Party A ne charging point se Party B ka phone hata diya.", "Party A kehta hai phone 100 percent tha. Party B kehta hai unhone abhi lagaya tha."],
  ["Moral Dilemma", "Found wallet", "Party A ko wallet mila, unhone turant reception nahi diya.", "Party A kehta hai pehle andar cash check karna safe laga. Party B kehta hai der se dena shak paida karta hai."],
  ["Moral Dilemma", "Friend's lie cover", "Party A ne dost ki chhoti jhooth cover ki.", "Party B kehta hai sach chhupana galat tha. Party A kehta hai dost ki naukri risk mein thi, aur baat private thi."],
  ["Moral Dilemma", "Extra change", "Party A ko dukaan se zyada change mila, unhone turant wapas nahi kiya.", "Party A kehta hai ghar jaakar count kiya. Party B kehta hai counter pe hi bolna chahiye tha."],
  ["Moral Dilemma", "Group blame silence", "Party A chup raha jab group mein galat blame kisi aur pe gaya.", "Party A kehta hai unke paas poora saboot nahi tha. Party B kehta hai chup rehna galat ko support karna hai."],
  ["Moral Dilemma", "Office supply home", "Party A ne office ke extra pens ghar le gaye.", "Party A kehta hai pens waste ho rahe the. Party B kehta hai woh office property the."],
  ["Moral Dilemma", "Spoil surprise kindness", "Party A ne surprise party isliye bata di kyunki Party B ko anxiety hoti hai.", "Party B kehta hai surprise unke dost ka tha, Party A ko batane ka haq nahi tha."],
  ["Moral Dilemma", "Late night advice", "Party A ne raat ko Party B ki private baat ek senior ko bata di, madad ke liye.", "Party B kehta hai permission nahi li gayi. Party A kehta hai situation urgent lagi."],
  ["Moral Dilemma", "Found earphones", "Party A ko metro mein earphones mile, unhone do din rakhe.", "Party A kehta hai lost-found band tha. Party B kehta hai announcement pehle din ho sakti thi."],
  ["Moral Dilemma", "Team snack fund", "Party A ne snack fund se apna alag biscuit kharida.", "Party A kehta hai unhone fund mein zyada daala tha. Party B kehta hai fund shared rule se chalta hai."],
  ["Moral Dilemma", "Missed credit", "Party A ne galti se junior ka kaam apne naam se forward kar diya.", "Party A kehta hai mail jaldi mein gaya, baad mein credit diya. Party B kehta hai pehla mail hi matter karta hai."],
  ["Moral Dilemma", "Quiet warning", "Party A ne Party B ko chupke se bata diya ki unki seat kisi aur ko mil sakti hai.", "Party B kehta hai warning se panic hua. Party A kehta hai dost ko andhere mein nahi rakhna chahiye."],
  ["Moral Dilemma", "Shared umbrella", "Party A ne baarish mein shared umbrella le liya aur Party B bheeg gaya.", "Party A kehta hai unke paas laptop tha. Party B kehta hai dono bheeg sakte the, umbrella beech mein."],
  ["Moral Dilemma", "Honest feedback", "Party A ne Party B ki presentation ko seedha kamzor bola.", "Party A kehta hai jhoothi tareef se nuksaan hota. Party B kehta hai tareeka public nahi hona chahiye tha."],
];

if (cases.length < 100) {
  throw new Error(`need 100+ cases, got ${cases.length}`);
}

function esc(value) {
  return value.replace(/'/g, "''");
}

const rows = cases.map((item, i) => {
  const [category, title, a, b] = item;
  const n = String(i + 1).padStart(4, "0");
  const id = `55555555-5555-4555-8555-55555555${n}`;
  const partyA = `Yeh kahani poori tarah fictional hai. Koi asli naam nahi hai. ${a}`;
  const partyB = `Party B ka paksh bhi fictional hai. ${b} Dono taraf koi asli pehchaan nahi hai.`;
  const evidence = JSON.stringify([
    { speaker: "A", text: a },
    { speaker: "B", text: b },
    { speaker: "A", text: "Dono ne maana ki yeh entertainment case hai, faisla jury pe hai." },
  ]);
  const hours = (i % 36) + 1;
  return `('${id}'::uuid, '${esc(title)}', '${esc(category)}', '${esc(partyA)}', '${esc(partyB)}', '${esc(evidence)}', 'published', true, false, now() - interval '${hours} hours', now() - interval '${hours} hours')`;
});

const sql = `insert into kalesh_cases (id, title, category, party_a, party_b, evidence, status, is_seed, hidden, created_at, published_at)
values
${rows.join(",\n")}
on conflict (id) do nothing;
`;

writeFileSync(new URL("../migrations/009_kalesh_seed.sql", import.meta.url), sql);
console.log(`wrote ${rows.length} cases`);
