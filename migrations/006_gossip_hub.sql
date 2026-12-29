alter table confessions add column if not exists post_type text not null default 'confess';
alter table confessions add column if not exists gossip_topic text;
alter table confessions add column if not exists poll_options text;

create table if not exists poll_votes (
  confession_id uuid not null references confessions(id),
  device_id text not null,
  option_index integer not null,
  created_at timestamptz not null default now(),
  primary key (confession_id, device_id)
);

create index if not exists confessions_type_idx
  on confessions (post_type, created_at desc)
  where deleted = false and hidden = false;

update confessions set post_type = 'confess' where post_type is null or post_type = '';
update confessions set post_type = 'vent' where is_seed = true and category = 'Mental health';
update confessions set post_type = 'unsent' where is_seed = true and category = 'Regret';
update confessions set post_type = 'midnight' where is_seed = true and category = 'Funny';
update confessions set post_type = 'life' where is_seed = true and category = 'Family';

insert into confessions (id, device_id, title, body, intent, category, country_code, created_at, is_seed, reaction_count, comment_count, post_type, gossip_topic, poll_options)
select * from (values
  ('33333333-3333-4333-8333-333333333301'::uuid, 'seed-owl-4821', 'Slide credit', 'Office mein mere boss ne meri slide apne naam se present kar di. Colleague ne notice kiya, par meeting mein koi bola nahi. Kaun galat hai?', 'need_advice', 'Work', 'IN', now() - interval '3 hours', true, 16, 1, 'gossip', 'workplace', '["Poster sahi hai","Doosra galat hai","Dono galat","Kuch keh nahi sakte"]'),
  ('33333333-3333-4333-8333-333333333302'::uuid, 'seed-fox-2190', 'Group chat leak', 'Mere ex ne common group mein meri private baat share kar di. Best friend ne dekha aur chup raha. Ab main decide nahi kar pa rahi kaun galat hai.', 'different_perspectives', 'Love', 'IN', now() - interval '5 hours', true, 21, 2, 'gossip', 'relationship', '["Poster sahi hai","Doosra galat hai","Dono galat","Kuch keh nahi sakte"]'),
  ('33333333-3333-4333-8333-333333333303'::uuid, 'seed-wolf-7742', 'Kitchen score', 'Saas ne guests ke saamne kaha ki maine leftovers chhupa diye. Main kitchen mein thi aur bhabhi ne topic badal diya. Ghar ki gossip abhi garam hai.', 'just_listen', 'Family', 'IN', now() - interval '7 hours', true, 12, 0, 'gossip', 'family', null),
  ('33333333-3333-4333-8333-333333333304'::uuid, 'seed-cat-3308', 'Rishta questions', 'Chachi ne rishta meeting mein meri salary aur shaadi ka plan sabke saamne pooch liya. Main muskurayi, andar se gussa thi.', 'similar_experiences', 'Family', 'IN', now() - interval '9 hours', true, 18, 1, 'gossip', 'relatives', '["Poster sahi hai","Doosra galat hai","Dono galat","Kuch keh nahi sakte"]'),
  ('33333333-3333-4333-8333-333333333305'::uuid, 'seed-deer-5614', 'Assignment group', 'College mein meri best friend ne group assignment se mera naam hata diya aur teacher ko bola main free tha. Ab class mein sab whisper kar rahe hain.', 'need_advice', 'College/School', 'IN', now() - interval '4 hours', true, 14, 1, 'gossip', 'college', null),
  ('33333333-3333-4333-8333-333333333306'::uuid, 'seed-raven-9088', 'Birthday plan', 'Friends ne surprise plan banaya aur mujhe last moment pe drop kar diya. Main cake lekar pahunchi, room khaali tha.', 'just_listen', 'Other', 'IN', now() - interval '6 hours', true, 11, 0, 'gossip', 'friends', null),
  ('33333333-3333-4333-8333-333333333307'::uuid, 'seed-tiger-1420', 'Deadline stack', 'Aaj deadline, traffic, aur family group ke voice notes ek saath aa gaye. Main bas yeh nikaalna chahta hoon, koi solution nahi chahiye.', 'just_listen', 'Mental health', 'IN', now() - interval '2 hours', true, 9, 0, 'vent', null, '["Poster sahi hai","Doosra galat hai","Dono galat","Kuch keh nahi sakte"]'),
  ('33333333-3333-4333-8333-333333333308'::uuid, 'seed-panda-6671', 'Too many tabs', 'My manager keeps adding last-minute work and then asks why I look tired. I smiled in the standup and then sat in the stairwell for five minutes.', 'just_listen', 'Work', 'IN', now() - interval '8 hours', true, 13, 1, 'vent', null, null),
  ('33333333-3333-4333-8333-333333333309'::uuid, 'seed-hawk-2855', 'Shaadi noise', 'Ghar mein shaadi ki planning chal rahi hai aur har relative ka ek naya rule hai. Main apne kamre mein headphones laga ke yeh likh raha hoon.', 'just_listen', 'Family', 'IN', now() - interval '10 hours', true, 8, 0, 'vent', null, null),
  ('33333333-3333-4333-8333-333333333310'::uuid, 'seed-lynx-4193', 'Unread messages', 'I am tired of pretending the unread messages do not bother me. Today I just need to say that out loud.', 'just_listen', 'Mental health', 'US', now() - interval '12 hours', true, 7, 0, 'vent', null, null),
  ('33333333-3333-4333-8333-333333333311'::uuid, 'seed-owl-4821', 'First salary', 'Pehli salary se maa ke liye chappal li. Woh ab bhi unhe sambhal ke rakhti hain, aur main har baar woh dekh ke chup ho jata hoon.', 'just_listen', 'Family', 'IN', now() - interval '1 day', true, 24, 2, 'life', null, null),
  ('33333333-3333-4333-8333-333333333312'::uuid, 'seed-fox-2190', 'Night bus', 'I missed the last local and walked home with a stranger who only talked about the rain. That small kindness still keeps me going on hard weeks.', 'similar_experiences', 'Other', 'IN', now() - interval '1 day 2 hours', true, 15, 0, 'life', null, null),
  ('33333333-3333-4333-8333-333333333313'::uuid, 'seed-wolf-7742', 'Exam result', 'Jab result aaya, papa ne kuch nahi kaha. Unhone bas meri favourite chai bana di. Us din samajh aaya ki support hamesha loud nahi hota.', 'just_listen', 'College/School', 'IN', now() - interval '1 day 4 hours', true, 19, 1, 'life', null, null),
  ('33333333-3333-4333-8333-333333333314'::uuid, 'seed-cat-3308', 'Started again', 'I failed the first interview and still sent the second application the same night. The offer came later, but that night is the part I remember.', 'different_perspectives', 'Work', 'IN', now() - interval '1 day 6 hours', true, 17, 0, 'life', null, null),
  ('33333333-3333-4333-8333-333333333315'::uuid, 'seed-deer-5614', 'Ceiling fan', '2 baje ceiling fan ki awaaz hi company hai. Neend nahi aa rahi, bas yeh soch raha hoon ki kal subah phir normal dikhna padega.', 'just_listen', 'Other', 'IN', now() - interval '1 hour', true, 10, 0, 'midnight', null, null),
  ('33333333-3333-4333-8333-333333333316'::uuid, 'seed-raven-9088', 'Unsent playlist', 'It is late and I keep opening the same chat without typing. Some nights the quiet feels louder than the city.', 'just_listen', 'Love', 'IN', now() - interval '90 minutes', true, 12, 1, 'midnight', null, null),
  ('33333333-3333-4333-8333-333333333317'::uuid, 'seed-tiger-1420', 'Window light', 'The street is empty and my thoughts are not. I am writing this so the night has somewhere to go.', 'just_listen', 'Other', 'GB', now() - interval '3 hours', true, 6, 0, 'midnight', null, null),
  ('33333333-3333-4333-8333-333333333318'::uuid, 'seed-panda-6671', 'Half dream', 'Sapna aadha yaad hai, baaki bas ek feeling hai ki koi door khada tha. Main ab so nahi sakta.', 'just_listen', 'Other', 'IN', now() - interval '40 minutes', true, 5, 0, 'midnight', null, null),
  ('33333333-3333-4333-8333-333333333319'::uuid, 'seed-hawk-2855', 'Train goodbye', 'Dear, maine woh baat kabhi nahi bheji jo train pe kehni thi. Ab station door hai, aur letter mere notes mein pada hai.', 'just_listen', 'Regret', 'IN', now() - interval '11 hours', true, 20, 1, 'unsent', null, null),
  ('33333333-3333-4333-8333-333333333320'::uuid, 'seed-lynx-4193', 'Sorry, late', 'Dear, I wrote the apology three times and deleted it each time. The words are still here, just never delivered.', 'just_listen', 'Regret', 'US', now() - interval '15 hours', true, 14, 0, 'unsent', null, null),
  ('33333333-3333-4333-8333-333333333321'::uuid, 'seed-owl-4821', 'For papa', 'Dear, aapke silent phone ka matlab main samajhta hoon. Yeh line main kabhi send nahi kar paya.', 'just_listen', 'Family', 'IN', now() - interval '18 hours', true, 22, 2, 'unsent', null, null),
  ('33333333-3333-4333-8333-333333333322'::uuid, 'seed-fox-2190', 'Old classroom', 'Dear, the seat beside you is still empty in my head. I never said thank you for sharing notes on the hard days.', 'just_listen', 'College/School', 'IN', now() - interval '20 hours', true, 9, 0, 'unsent', null, null)
) as v(id, device_id, title, body, intent, category, country_code, created_at, is_seed, reaction_count, comment_count, post_type, gossip_topic, poll_options)
where not exists (select 1 from confessions where id = '33333333-3333-4333-8333-333333333301'::uuid);

insert into poll_votes (confession_id, device_id, option_index)
select * from (values
  ('33333333-3333-4333-8333-333333333301'::uuid, 'seed-fox-2190', 0),
  ('33333333-3333-4333-8333-333333333301'::uuid, 'seed-cat-3308', 1),
  ('33333333-3333-4333-8333-333333333301'::uuid, 'seed-deer-5614', 0),
  ('33333333-3333-4333-8333-333333333302'::uuid, 'seed-owl-4821', 2),
  ('33333333-3333-4333-8333-333333333302'::uuid, 'seed-wolf-7742', 3),
  ('33333333-3333-4333-8333-333333333304'::uuid, 'seed-panda-6671', 0),
  ('33333333-3333-4333-8333-333333333307'::uuid, 'seed-hawk-2855', 3)
) as v(confession_id, device_id, option_index)
where exists (select 1 from confessions where id = '33333333-3333-4333-8333-333333333301'::uuid)
on conflict do nothing;

insert into reactions (confession_id, device_id, emoji)
select * from (values
  ('33333333-3333-4333-8333-333333333301'::uuid, 'seed-tiger-1420', '☕'),
  ('33333333-3333-4333-8333-333333333302'::uuid, 'seed-lynx-4193', '☕'),
  ('33333333-3333-4333-8333-333333333301'::uuid, 'seed-panda-6671', '❤️')
) as v(confession_id, device_id, emoji)
where exists (select 1 from confessions where id = '33333333-3333-4333-8333-333333333301'::uuid)
on conflict do nothing;
