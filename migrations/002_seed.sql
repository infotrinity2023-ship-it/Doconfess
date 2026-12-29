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
  ('11111111-1111-4111-8111-111111111101'::uuid, 'seed-owl-4821', 'I still keep the playlist they made me in 2019. I tell everyone I deleted it.', 'Love', 'IN', now() - interval '2 hours', true, 18, 2),
  ('11111111-1111-4111-8111-111111111102'::uuid, 'seed-fox-2190', 'There is someone in my morning lecture whose laugh I could pick out in a crowded station.', 'Crush', 'US', now() - interval '5 hours', true, 22, 1),
  ('11111111-1111-4111-8111-111111111103'::uuid, 'seed-wolf-7742', 'I told my parents I was studying late. I was actually learning to cook their anniversary dinner in secret.', 'Family', 'GB', now() - interval '8 hours', true, 14, 1),
  ('11111111-1111-4111-8111-111111111104'::uuid, 'seed-cat-3308', 'I failed a quiz and then helped three classmates pass the retake. Nobody knows I needed the retake too.', 'College/School', 'CA', now() - interval '11 hours', true, 9, 0),
  ('11111111-1111-4111-8111-111111111105'::uuid, 'seed-deer-5614', 'My manager thinks I am calm in meetings. I write the hard sentences in my notes app first.', 'Work', 'SG', now() - interval '14 hours', true, 11, 1),
  ('11111111-1111-4111-8111-111111111106'::uuid, 'seed-raven-9088', 'I have a second email just for the drafts I never send. It is kinder than my sent folder.', 'Secrets', 'AU', now() - interval '18 hours', true, 16, 0),
  ('11111111-1111-4111-8111-111111111107'::uuid, 'seed-tiger-1420', 'I practiced a serious apology in the mirror and then apologized to the houseplant for bumping into it.', 'Funny', 'BR', now() - interval '20 hours', true, 27, 2),
  ('11111111-1111-4111-8111-111111111108'::uuid, 'seed-panda-6671', 'I wish I had said thank you the last time my grandmother packed food for the train.', 'Regret', 'IN', now() - interval '1 day', true, 31, 3),
  ('11111111-1111-4111-8111-111111111109'::uuid, 'seed-hawk-2855', 'Some nights my chest feels loud. I am learning that asking a friend to stay on the phone is allowed.', 'Mental health', 'DE', now() - interval '1 day 3 hours', true, 19, 2),
  ('11111111-1111-4111-8111-111111111110'::uuid, 'seed-lynx-4193', 'I collect ticket stubs from ordinary Tuesdays because they prove I left the house.', 'Other', 'JP', now() - interval '1 day 6 hours', true, 8, 0),
  ('11111111-1111-4111-8111-111111111111'::uuid, 'seed-owl-4821', 'Hum dono ek hi bus stop pe utarte hain. Main roz do stop pehle utar jata hoon, bas unhe dekhne ke liye.', 'Crush', 'IN', now() - interval '3 hours', true, 24, 2),
  ('11111111-1111-4111-8111-111111111112'::uuid, 'seed-fox-2190', 'I moved countries and still set a second alarm for my mother''s morning chai time.', 'Family', 'AE', now() - interval '7 hours', true, 13, 1),
  ('11111111-1111-4111-8111-111111111113'::uuid, 'seed-wolf-7742', 'The group project only worked because I stayed up. I let the loudest person present it.', 'College/School', 'PK', now() - interval '9 hours', true, 12, 0),
  ('11111111-1111-4111-8111-111111111114'::uuid, 'seed-cat-3308', 'I keep a plant at my desk so the office feels less like a waiting room.', 'Work', 'NL', now() - interval '12 hours', true, 7, 0),
  ('11111111-1111-4111-8111-111111111115'::uuid, 'seed-deer-5614', 'I told my friends I hate surprises. I still hope someone remembers my birthday without a reminder.', 'Love', 'FR', now() - interval '16 hours', true, 15, 1),
  ('11111111-1111-4111-8111-111111111116'::uuid, 'seed-raven-9088', 'I return library books late on purpose so I have a reason to walk past the same quiet street.', 'Secrets', 'KR', now() - interval '22 hours', true, 10, 0),
  ('11111111-1111-4111-8111-111111111117'::uuid, 'seed-tiger-1420', 'My autocorrect changed "meeting" to "melting" and I sent it. The client replied with a fan emoji.', 'Funny', 'MX', now() - interval '1 day 1 hour', true, 21, 1),
  ('11111111-1111-4111-8111-111111111118'::uuid, 'seed-panda-6671', 'I said I was fine when my sibling needed the room. I still think about that small lie.', 'Regret', 'BD', now() - interval '1 day 8 hours', true, 17, 1),
  ('11111111-1111-4111-8111-111111111119'::uuid, 'seed-hawk-2855', 'I started walking after dinner instead of scrolling. The streetlights feel like company.', 'Mental health', 'ZA', now() - interval '1 day 10 hours', true, 14, 0),
  ('11111111-1111-4111-8111-111111111120'::uuid, 'seed-lynx-4193', 'I wave at the night security guard even when he is looking at his phone. He waved back yesterday.', 'Other', 'NG', now() - interval '1 day 12 hours', true, 9, 0),
  ('11111111-1111-4111-8111-111111111121'::uuid, 'seed-owl-4821', 'We broke up kindly. I still take the longer road so I do not pass the cafe.', 'Love', 'IT', now() - interval '2 days', true, 20, 1),
  ('11111111-1111-4111-8111-111111111122'::uuid, 'seed-fox-2190', 'I have a crush on the person who always leaves the lab cleaner than they found it.', 'Crush', 'ES', now() - interval '2 days 2 hours', true, 11, 0),
  ('11111111-1111-4111-8111-111111111123'::uuid, 'seed-wolf-7742', 'Papa kehte hain unhe meri naukri ki tension nahi. Unka phone hamesha meri interview wali subah silent rehta hai.', 'Family', 'IN', now() - interval '2 days 4 hours', true, 26, 2),
  ('11111111-1111-4111-8111-111111111124'::uuid, 'seed-cat-3308', 'I sit in the back of class and know more answers than I raise my hand for.', 'College/School', 'PH', now() - interval '2 days 6 hours', true, 8, 0),
  ('11111111-1111-4111-8111-111111111125'::uuid, 'seed-deer-5614', 'I got the promotion and cried in the stairwell because the first person I wanted to call has moved on.', 'Work', 'IE', now() - interval '2 days 9 hours', true, 18, 1),
  ('11111111-1111-4111-8111-111111111126'::uuid, 'seed-raven-9088', 'I write letters I never post. The drawer is heavier than my suitcase.', 'Secrets', 'TR', now() - interval '2 days 12 hours', true, 12, 0),
  ('11111111-1111-4111-8111-111111111127'::uuid, 'seed-tiger-1420', 'I joined a video call with my camera off and a towel on my head like a spa day. Nobody asked.', 'Funny', 'NZ', now() - interval '3 days', true, 23, 1),
  ('11111111-1111-4111-8111-111111111128'::uuid, 'seed-panda-6671', 'I should have gone to the station to say goodbye. The train left, and so did the easier version of that day.', 'Regret', 'PL', now() - interval '3 days 3 hours', true, 15, 0),
  ('11111111-1111-4111-8111-111111111129'::uuid, 'seed-hawk-2855', 'Therapy taught me that rest is not a prize I have to earn after burning out.', 'Mental health', 'SE', now() - interval '3 days 6 hours', true, 16, 1),
  ('11111111-1111-4111-8111-111111111130'::uuid, 'seed-lynx-4193', 'I leave sticky notes in used books at the station shelf. Someone wrote back last week: keep going.', 'Other', 'MY', now() - interval '4 hours', true, 29, 2)
) as v(id, device_id, body, category, country_code, created_at, is_seed, reaction_count, comment_count)
where not exists (select 1 from confessions where is_seed = true);

insert into comments (id, confession_id, device_id, parent_id, body, created_at)
select * from (values
  ('22222222-2222-4222-8222-222222222201'::uuid, '11111111-1111-4111-8111-111111111101'::uuid, 'seed-fox-2190', null::uuid, 'Playlists keep people longer than we admit. You are not alone in that.', now() - interval '90 minutes'),
  ('22222222-2222-4222-8222-222222222202'::uuid, '11111111-1111-4111-8111-111111111101'::uuid, 'seed-owl-4821', '22222222-2222-4222-8222-222222222201'::uuid, 'Thank you. I needed to hear that without anyone knowing my name.', now() - interval '70 minutes'),
  ('22222222-2222-4222-8222-222222222203'::uuid, '11111111-1111-4111-8111-111111111107'::uuid, 'seed-cat-3308', null::uuid, 'The houseplant deserved the apology. Iconic.', now() - interval '18 hours'),
  ('22222222-2222-4222-8222-222222222204'::uuid, '11111111-1111-4111-8111-111111111107'::uuid, 'seed-deer-5614', null::uuid, 'I laughed on the metro and then pretended I was coughing.', now() - interval '17 hours'),
  ('22222222-2222-4222-8222-222222222205'::uuid, '11111111-1111-4111-8111-111111111108'::uuid, 'seed-panda-6671', null::uuid, 'Call her if you can. Gratitude still counts when it arrives late.', now() - interval '20 hours'),
  ('22222222-2222-4222-8222-222222222206'::uuid, '11111111-1111-4111-8111-111111111108'::uuid, 'seed-hawk-2855', null::uuid, 'This one sat with me. Sending warmth.', now() - interval '19 hours'),
  ('22222222-2222-4222-8222-222222222207'::uuid, '11111111-1111-4111-8111-111111111108'::uuid, 'seed-lynx-4193', null::uuid, 'Food packed for a train is a whole love language.', now() - interval '18 hours'),
  ('22222222-2222-4222-8222-222222222208'::uuid, '11111111-1111-4111-8111-111111111109'::uuid, 'seed-owl-4821', null::uuid, 'Staying on the phone is a brave kind of ordinary. Proud of you.', now() - interval '22 hours'),
  ('22222222-2222-4222-8222-222222222209'::uuid, '11111111-1111-4111-8111-111111111109'::uuid, 'seed-fox-2190', null::uuid, 'You do not have to carry the loud nights alone.', now() - interval '21 hours'),
  ('22222222-2222-4222-8222-222222222210'::uuid, '11111111-1111-4111-8111-111111111111'::uuid, 'seed-wolf-7742', null::uuid, 'Do stop pehle utarna bhi ek confession hai. Cute.', now() - interval '2 hours'),
  ('22222222-2222-4222-8222-222222222211'::uuid, '11111111-1111-4111-8111-111111111111'::uuid, 'seed-cat-3308', null::uuid, 'Maybe one day sit on the same stop. Softly.', now() - interval '1 hour'),
  ('22222222-2222-4222-8222-222222222212'::uuid, '11111111-1111-4111-8111-111111111130'::uuid, 'seed-raven-9088', null::uuid, 'I found a note like that once. It kept me going through exams.', now() - interval '3 hours'),
  ('22222222-2222-4222-8222-222222222213'::uuid, '11111111-1111-4111-8111-111111111130'::uuid, 'seed-tiger-1420', null::uuid, 'Please keep leaving them.', now() - interval '2 hours'),
  ('22222222-2222-4222-8222-222222222214'::uuid, '11111111-1111-4111-8111-111111111123'::uuid, 'seed-deer-5614', null::uuid, 'Silent phone, loud love. Parents are like that.', now() - interval '2 days'),
  ('22222222-2222-4222-8222-222222222215'::uuid, '11111111-1111-4111-8111-111111111123'::uuid, 'seed-wolf-7742', '22222222-2222-4222-8222-222222222214'::uuid, 'Haan. Unka silent mode hi unki dua hai.', now() - interval '47 hours')
) as v(id, confession_id, device_id, parent_id, body, created_at)
where exists (select 1 from confessions where is_seed = true)
  and not exists (select 1 from comments where id = '22222222-2222-4222-8222-222222222201'::uuid);

insert into reactions (confession_id, device_id, emoji)
select * from (values
  ('11111111-1111-4111-8111-111111111101'::uuid, 'seed-fox-2190', '❤️'),
  ('11111111-1111-4111-8111-111111111101'::uuid, 'seed-cat-3308', '😢'),
  ('11111111-1111-4111-8111-111111111107'::uuid, 'seed-owl-4821', '😂'),
  ('11111111-1111-4111-8111-111111111107'::uuid, 'seed-panda-6671', '😂'),
  ('11111111-1111-4111-8111-111111111108'::uuid, 'seed-deer-5614', '🤗'),
  ('11111111-1111-4111-8111-111111111130'::uuid, 'seed-hawk-2855', '🔥')
) as v(confession_id, device_id, emoji)
where exists (select 1 from confessions where is_seed = true)
on conflict do nothing;

update confessions c set
  reaction_count = (select count(*) from reactions r where r.confession_id = c.id),
  comment_count = (select count(*) from comments m where m.confession_id = c.id and m.deleted = false and m.hidden = false)
where c.is_seed = true;
