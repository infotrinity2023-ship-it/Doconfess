alter table confessions add column if not exists poll_question text;
alter table confessions add column if not exists poll_ends_at timestamptz;

insert into confessions (id, device_id, title, body, intent, category, country_code, created_at, is_seed, reaction_count, comment_count, post_type, poll_question, poll_options, poll_ends_at)
select * from (values
  ('44444444-4444-4444-8444-444444444401'::uuid, 'seed-owl-4821', 'Office annoying', 'Office mein sabse annoying kya hai?', 'different_perspectives', 'Work', 'IN', now() - interval '2 hours', true, 8, 0, 'polls', 'Office mein sabse annoying kya hai?', '["Last-minute kaam","Credit lena","Meeting jo email ho sakti thi","Sab theek hai"]', now() + interval '5 days'),
  ('44444444-4444-4444-8444-444444444402'::uuid, 'seed-fox-2190', 'Ex text', 'Ex ko text karna chahiye?', 'need_advice', 'Love', 'IN', now() - interval '4 hours', true, 11, 1, 'polls', 'Ex ko text karna chahiye?', '["Haan","Nahi","Sirf closure ke liye","Depends"]', now() + interval '2 days'),
  ('44444444-4444-4444-8444-444444444403'::uuid, 'seed-wolf-7742', 'Chai coffee', 'Chai ya coffee?', 'just_listen', 'Other', 'IN', now() - interval '6 hours', true, 14, 0, 'polls', 'Chai ya coffee?', '["Chai","Coffee","Dono","Kuch aur"]', null),
  ('44444444-4444-4444-8444-444444444404'::uuid, 'seed-cat-3308', 'Family group', 'Family group mein reply karna zaroori hai?', 'similar_experiences', 'Family', 'IN', now() - interval '8 hours', true, 6, 0, 'polls', 'Family group mein reply karna zaroori hai?', '["Haan, warna scene","Nahi, mute hi theek","Sirf maa papa ko","Kabhi kabhi"]', now() + interval '20 hours'),
  ('44444444-4444-4444-8444-444444444405'::uuid, 'seed-deer-5614', 'Weekend plan', 'Weekend pe ghar rehna better hai ya bahar?', 'different_perspectives', 'Other', 'IN', now() - interval '10 hours', true, 9, 0, 'polls', 'Weekend pe ghar rehna better hai ya bahar?', '["Ghar","Bahar","Dosto ke saath","Neend"]', now() + interval '6 days'),
  ('44444444-4444-4444-8444-444444444406'::uuid, 'seed-raven-9088', 'Late reply', 'Late reply is fine, or is it rude?', 'need_advice', 'Love', 'US', now() - interval '12 hours', true, 7, 0, 'polls', 'Late reply is fine, or is it rude?', '["Fine","Rude","Depends on the chat","I reply late too"]', null)
) as v(id, device_id, title, body, intent, category, country_code, created_at, is_seed, reaction_count, comment_count, post_type, poll_question, poll_options, poll_ends_at)
where not exists (select 1 from confessions where id = '44444444-4444-4444-8444-444444444401'::uuid);

insert into poll_votes (confession_id, device_id, option_index)
select * from (values
  ('44444444-4444-4444-8444-444444444401'::uuid, 'seed-fox-2190', 0),
  ('44444444-4444-4444-8444-444444444401'::uuid, 'seed-cat-3308', 2),
  ('44444444-4444-4444-8444-444444444401'::uuid, 'seed-deer-5614', 0),
  ('44444444-4444-4444-8444-444444444402'::uuid, 'seed-owl-4821', 1),
  ('44444444-4444-4444-8444-444444444402'::uuid, 'seed-wolf-7742', 3),
  ('44444444-4444-4444-8444-444444444403'::uuid, 'seed-panda-6671', 0),
  ('44444444-4444-4444-8444-444444444403'::uuid, 'seed-hawk-2855', 0),
  ('44444444-4444-4444-8444-444444444403'::uuid, 'seed-lynx-4193', 1),
  ('44444444-4444-4444-8444-444444444404'::uuid, 'seed-tiger-1420', 1),
  ('44444444-4444-4444-8444-444444444405'::uuid, 'seed-raven-9088', 3),
  ('44444444-4444-4444-8444-444444444406'::uuid, 'seed-owl-4821', 2)
) as v(confession_id, device_id, option_index)
where exists (select 1 from confessions where id = '44444444-4444-4444-8444-444444444401'::uuid)
on conflict do nothing;
