insert into devices (id, alias) values
  ('seed-owl-4821', 'Anonymous Owl #4821'),
  ('seed-fox-2190', 'Anonymous Fox #2190'),
  ('seed-wolf-7742', 'Anonymous Wolf #7742'),
  ('seed-cat-3308', 'Anonymous Cat #3308'),
  ('seed-deer-5614', 'Anonymous Deer #5614'),
  ('seed-raven-9088', 'Anonymous Raven #9088'),
  ('seed-tiger-1420', 'Anonymous Tiger #1420'),
  ('seed-panda-6671', 'Anonymous Panda #6671'),
  ('seed-hawk-2855', 'Anonymous Hawk #2855'),
  ('seed-lynx-4193', 'Anonymous Lynx #4193')
on conflict (id) do nothing;

insert into confessions (id, device_id, body, category, country_code, created_at, is_seed, reaction_count, comment_count)
select * from (values
  ('11111111-1111-4111-8111-111111111101', 'seed-owl-4821', 'I still keep the playlist they made me in 2019. I tell everyone I deleted it.', 'Love', 'IN', strftime('%Y-%m-%dT%H:%M:%fZ','now','-2 hours'), 1, 18, 2),
  ('11111111-1111-4111-8111-111111111102', 'seed-fox-2190', 'There is someone in my morning lecture whose laugh I could pick out in a crowded station.', 'Crush', 'US', strftime('%Y-%m-%dT%H:%M:%fZ','now','-5 hours'), 1, 22, 1),
  ('11111111-1111-4111-8111-111111111103', 'seed-wolf-7742', 'I told my parents I was studying late. I was actually learning to cook their anniversary dinner in secret.', 'Family', 'GB', strftime('%Y-%m-%dT%H:%M:%fZ','now','-8 hours'), 1, 14, 1),
  ('11111111-1111-4111-8111-111111111104', 'seed-cat-3308', 'I failed a quiz and then helped three classmates pass the retake. Nobody knows I needed the retake too.', 'College/School', 'CA', strftime('%Y-%m-%dT%H:%M:%fZ','now','-11 hours'), 1, 9, 0),
  ('11111111-1111-4111-8111-111111111105', 'seed-deer-5614', 'My manager thinks I am calm in meetings. I write the hard sentences in my notes app first.', 'Work', 'SG', strftime('%Y-%m-%dT%H:%M:%fZ','now','-14 hours'), 1, 11, 1),
  ('11111111-1111-4111-8111-111111111106', 'seed-raven-9088', 'I have a second email just for the drafts I never send. It is kinder than my sent folder.', 'Secrets', 'AU', strftime('%Y-%m-%dT%H:%M:%fZ','now','-18 hours'), 1, 16, 0),
  ('11111111-1111-4111-8111-111111111107', 'seed-tiger-1420', 'I practiced a serious apology in the mirror and then apologized to the houseplant for bumping into it.', 'Funny', 'BR', strftime('%Y-%m-%dT%H:%M:%fZ','now','-20 hours'), 1, 27, 2),
  ('11111111-1111-4111-8111-111111111108', 'seed-panda-6671', 'I wish I had said thank you the last time my grandmother packed food for the train.', 'Regret', 'IN', strftime('%Y-%m-%dT%H:%M:%fZ','now','-1 day'), 1, 31, 3),
  ('11111111-1111-4111-8111-111111111109', 'seed-hawk-2855', 'Some nights my chest feels loud. I am learning that asking a friend to stay on the phone is allowed.', 'Mental health', 'DE', strftime('%Y-%m-%dT%H:%M:%fZ','now','-1 day','-3 hours'), 1, 19, 2),
  ('11111111-1111-4111-8111-111111111110', 'seed-lynx-4193', 'I collect ticket stubs from ordinary Tuesdays because they prove I left the house.', 'Other', 'JP', strftime('%Y-%m-%dT%H:%M:%fZ','now','-1 day','-6 hours'), 1, 8, 0),
  ('11111111-1111-4111-8111-111111111111', 'seed-owl-4821', 'Hum dono ek hi bus stop pe utarte hain. Main roz do stop pehle utar jata hoon, bas unhe dekhne ke liye.', 'Crush', 'IN', strftime('%Y-%m-%dT%H:%M:%fZ','now','-3 hours'), 1, 24, 2),
  ('11111111-1111-4111-8111-111111111112', 'seed-fox-2190', 'I moved countries and still set a second alarm for my mother''s morning chai time.', 'Family', 'AE', strftime('%Y-%m-%dT%H:%M:%fZ','now','-7 hours'), 1, 13, 1),
  ('11111111-1111-4111-8111-111111111113', 'seed-wolf-7742', 'The group project only worked because I stayed up. I let the loudest person present it.', 'College/School', 'PK', strftime('%Y-%m-%dT%H:%M:%fZ','now','-9 hours'), 1, 12, 0),
  ('11111111-1111-4111-8111-111111111114', 'seed-cat-3308', 'I keep a plant at my desk so the office feels less like a waiting room.', 'Work', 'NL', strftime('%Y-%m-%dT%H:%M:%fZ','now','-12 hours'), 1, 7, 0),
  ('11111111-1111-4111-8111-111111111115', 'seed-deer-5614', 'I told my friends I hate surprises. I still hope someone remembers my birthday without a reminder.', 'Love', 'FR', strftime('%Y-%m-%dT%H:%M:%fZ','now','-16 hours'), 1, 15, 1),
  ('11111111-1111-4111-8111-111111111116', 'seed-raven-9088', 'I return library books late on purpose so I have a reason to walk past the same quiet street.', 'Secrets', 'KR', strftime('%Y-%m-%dT%H:%M:%fZ','now','-22 hours'), 1, 10, 0),
  ('11111111-1111-4111-8111-111111111117', 'seed-tiger-1420', 'My autocorrect changed "meeting" to "melting" and I sent it. The client replied with a fan emoji.', 'Funny', 'MX', strftime('%Y-%m-%dT%H:%M:%fZ','now','-1 day','-1 hour'), 1, 21, 1),
  ('11111111-1111-4111-8111-111111111118', 'seed-panda-6671', 'I said I was fine when my sibling needed the room. I still think about that small lie.', 'Regret', 'BD', strftime('%Y-%m-%dT%H:%M:%fZ','now','-1 day','-8 hours'), 1, 17, 1),
  ('11111111-1111-4111-8111-111111111119', 'seed-hawk-2855', 'I started walking after dinner instead of scrolling. The streetlights feel like company.', 'Mental health', 'ZA', strftime('%Y-%m-%dT%H:%M:%fZ','now','-1 day','-10 hours'), 1, 14, 0),
  ('11111111-1111-4111-8111-111111111120', 'seed-lynx-4193', 'I wave at the night security guard even when he is looking at his phone. He waved back yesterday.', 'Other', 'NG', strftime('%Y-%m-%dT%H:%M:%fZ','now','-1 day','-12 hours'), 1, 9, 0),
  ('11111111-1111-4111-8111-111111111121', 'seed-owl-4821', 'We broke up kindly. I still take the longer road so I do not pass the cafe.', 'Love', 'IT', strftime('%Y-%m-%dT%H:%M:%fZ','now','-2 days'), 1, 20, 1),
  ('11111111-1111-4111-8111-111111111122', 'seed-fox-2190', 'I have a crush on the person who always leaves the lab cleaner than they found it.', 'Crush', 'ES', strftime('%Y-%m-%dT%H:%M:%fZ','now','-2 days','-2 hours'), 1, 11, 0),
  ('11111111-1111-4111-8111-111111111123', 'seed-wolf-7742', 'Papa kehte hain unhe meri naukri ki tension nahi. Unka phone hamesha meri interview wali subah silent rehta hai.', 'Family', 'IN', strftime('%Y-%m-%dT%H:%M:%fZ','now','-2 days','-4 hours'), 1, 26, 2),
  ('11111111-1111-4111-8111-111111111124', 'seed-cat-3308', 'I sit in the back of class and know more answers than I raise my hand for.', 'College/School', 'PH', strftime('%Y-%m-%dT%H:%M:%fZ','now','-2 days','-6 hours'), 1, 8, 0),
  ('11111111-1111-4111-8111-111111111125', 'seed-deer-5614', 'I got the promotion and cried in the stairwell because the first person I wanted to call has moved on.', 'Work', 'IE', strftime('%Y-%m-%dT%H:%M:%fZ','now','-2 days','-9 hours'), 1, 18, 1),
  ('11111111-1111-4111-8111-111111111126', 'seed-raven-9088', 'I write letters I never post. The drawer is heavier than my suitcase.', 'Secrets', 'TR', strftime('%Y-%m-%dT%H:%M:%fZ','now','-2 days','-12 hours'), 1, 12, 0),
  ('11111111-1111-4111-8111-111111111127', 'seed-tiger-1420', 'I joined a video call with my camera off and a towel on my head like a spa day. Nobody asked.', 'Funny', 'NZ', strftime('%Y-%m-%dT%H:%M:%fZ','now','-3 days'), 1, 23, 1),
  ('11111111-1111-4111-8111-111111111128', 'seed-panda-6671', 'I should have gone to the station to say goodbye. The train left, and so did the easier version of that day.', 'Regret', 'PL', strftime('%Y-%m-%dT%H:%M:%fZ','now','-3 days','-3 hours'), 1, 15, 0),
  ('11111111-1111-4111-8111-111111111129', 'seed-hawk-2855', 'Therapy taught me that rest is not a prize I have to earn after burning out.', 'Mental health', 'SE', strftime('%Y-%m-%dT%H:%M:%fZ','now','-3 days','-6 hours'), 1, 16, 1),
  ('11111111-1111-4111-8111-111111111130', 'seed-lynx-4193', 'I leave sticky notes in used books at the station shelf. Someone wrote back last week: keep going.', 'Other', 'MY', strftime('%Y-%m-%dT%H:%M:%fZ','now','-4 hours'), 1, 29, 2)
)
where not exists (select 1 from confessions where is_seed = 1);

insert into comments (id, confession_id, device_id, parent_id, body, created_at)
select * from (values
  ('22222222-2222-4222-8222-222222222201', '11111111-1111-4111-8111-111111111101', 'seed-fox-2190', null, 'Playlists keep people longer than we admit. You are not alone in that.', strftime('%Y-%m-%dT%H:%M:%fZ','now','-90 minutes')),
  ('22222222-2222-4222-8222-222222222202', '11111111-1111-4111-8111-111111111101', 'seed-owl-4821', '22222222-2222-4222-8222-222222222201', 'Thank you. I needed to hear that without anyone knowing my name.', strftime('%Y-%m-%dT%H:%M:%fZ','now','-70 minutes')),
  ('22222222-2222-4222-8222-222222222203', '11111111-1111-4111-8111-111111111107', 'seed-cat-3308', null, 'The houseplant deserved the apology. Iconic.', strftime('%Y-%m-%dT%H:%M:%fZ','now','-18 hours')),
  ('22222222-2222-4222-8222-222222222204', '11111111-1111-4111-8111-111111111107', 'seed-deer-5614', null, 'I laughed on the metro and then pretended I was coughing.', strftime('%Y-%m-%dT%H:%M:%fZ','now','-17 hours')),
  ('22222222-2222-4222-8222-222222222205', '11111111-1111-4111-8111-111111111108', 'seed-panda-6671', null, 'Call her if you can. Gratitude still counts when it arrives late.', strftime('%Y-%m-%dT%H:%M:%fZ','now','-20 hours')),
  ('22222222-2222-4222-8222-222222222206', '11111111-1111-4111-8111-111111111108', 'seed-hawk-2855', null, 'This one sat with me. Sending warmth.', strftime('%Y-%m-%dT%H:%M:%fZ','now','-19 hours')),
  ('22222222-2222-4222-8222-222222222207', '11111111-1111-4111-8111-111111111108', 'seed-lynx-4193', null, 'Food packed for a train is a whole love language.', strftime('%Y-%m-%dT%H:%M:%fZ','now','-18 hours')),
  ('22222222-2222-4222-8222-222222222208', '11111111-1111-4111-8111-111111111109', 'seed-owl-4821', null, 'Staying on the phone is a brave kind of ordinary. Proud of you.', strftime('%Y-%m-%dT%H:%M:%fZ','now','-22 hours')),
  ('22222222-2222-4222-8222-222222222209', '11111111-1111-4111-8111-111111111109', 'seed-fox-2190', null, 'You do not have to carry the loud nights alone.', strftime('%Y-%m-%dT%H:%M:%fZ','now','-21 hours')),
  ('22222222-2222-4222-8222-222222222210', '11111111-1111-4111-8111-111111111111', 'seed-wolf-7742', null, 'Do stop pehle utarna bhi ek confession hai. Cute.', strftime('%Y-%m-%dT%H:%M:%fZ','now','-2 hours')),
  ('22222222-2222-4222-8222-222222222211', '11111111-1111-4111-8111-111111111111', 'seed-cat-3308', null, 'Maybe one day sit on the same stop. Softly.', strftime('%Y-%m-%dT%H:%M:%fZ','now','-1 hour')),
  ('22222222-2222-4222-8222-222222222212', '11111111-1111-4111-8111-111111111130', 'seed-raven-9088', null, 'I found a note like that once. It kept me going through exams.', strftime('%Y-%m-%dT%H:%M:%fZ','now','-3 hours')),
  ('22222222-2222-4222-8222-222222222213', '11111111-1111-4111-8111-111111111130', 'seed-tiger-1420', null, 'Please keep leaving them.', strftime('%Y-%m-%dT%H:%M:%fZ','now','-2 hours')),
  ('22222222-2222-4222-8222-222222222214', '11111111-1111-4111-8111-111111111123', 'seed-deer-5614', null, 'Silent phone, loud love. Parents are like that.', strftime('%Y-%m-%dT%H:%M:%fZ','now','-2 days')),
  ('22222222-2222-4222-8222-222222222215', '11111111-1111-4111-8111-111111111123', 'seed-wolf-7742', '22222222-2222-4222-8222-222222222214', 'Haan. Unka silent mode hi unki dua hai.', strftime('%Y-%m-%dT%H:%M:%fZ','now','-47 hours'))
)
where exists (select 1 from confessions where is_seed = 1)
  and not exists (select 1 from comments where id = '22222222-2222-4222-8222-222222222201');

insert or ignore into reactions (confession_id, device_id, emoji)
select * from (values
  ('11111111-1111-4111-8111-111111111101', 'seed-fox-2190', '❤️'),
  ('11111111-1111-4111-8111-111111111101', 'seed-cat-3308', '😢'),
  ('11111111-1111-4111-8111-111111111107', 'seed-owl-4821', '😂'),
  ('11111111-1111-4111-8111-111111111107', 'seed-panda-6671', '😂'),
  ('11111111-1111-4111-8111-111111111108', 'seed-deer-5614', '🤗'),
  ('11111111-1111-4111-8111-111111111130', 'seed-hawk-2855', '🔥')
)
where exists (select 1 from confessions where is_seed = 1);

update confessions set
  reaction_count = (select count(*) from reactions r where r.confession_id = confessions.id),
  comment_count = (select count(*) from comments m where m.confession_id = confessions.id and m.deleted = 0 and m.hidden = 0)
where is_seed = 1;
