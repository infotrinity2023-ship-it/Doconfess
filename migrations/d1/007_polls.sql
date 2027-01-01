alter table confessions add column poll_question text;
alter table confessions add column poll_ends_at text;

insert into confessions (id, device_id, title, body, intent, category, country_code, created_at, is_seed, reaction_count, comment_count, post_type, poll_question, poll_options, poll_ends_at)
select * from (values
  ('44444444-4444-4444-8444-444444444401', 'seed-owl-4821', 'Office annoying', 'Office mein sabse annoying kya hai?', 'different_perspectives', 'Work', 'IN', strftime('%Y-%m-%dT%H:%M:%fZ','now','-2 hours'), 1, 8, 0, 'polls', 'Office mein sabse annoying kya hai?', '["Last-minute kaam","Credit lena","Meeting jo email ho sakti thi","Sab theek hai"]', strftime('%Y-%m-%dT%H:%M:%fZ','now','+5 days')),
  ('44444444-4444-4444-8444-444444444402', 'seed-fox-2190', 'Ex text', 'Ex ko text karna chahiye?', 'need_advice', 'Love', 'IN', strftime('%Y-%m-%dT%H:%M:%fZ','now','-4 hours'), 1, 11, 1, 'polls', 'Ex ko text karna chahiye?', '["Haan","Nahi","Sirf closure ke liye","Depends"]', strftime('%Y-%m-%dT%H:%M:%fZ','now','+2 days')),
  ('44444444-4444-4444-8444-444444444403', 'seed-wolf-7742', 'Chai coffee', 'Chai ya coffee?', 'just_listen', 'Other', 'IN', strftime('%Y-%m-%dT%H:%M:%fZ','now','-6 hours'), 1, 14, 0, 'polls', 'Chai ya coffee?', '["Chai","Coffee","Dono","Kuch aur"]', null),
  ('44444444-4444-4444-8444-444444444404', 'seed-cat-3308', 'Family group', 'Family group mein reply karna zaroori hai?', 'similar_experiences', 'Family', 'IN', strftime('%Y-%m-%dT%H:%M:%fZ','now','-8 hours'), 1, 6, 0, 'polls', 'Family group mein reply karna zaroori hai?', '["Haan, warna scene","Nahi, mute hi theek","Sirf maa papa ko","Kabhi kabhi"]', strftime('%Y-%m-%dT%H:%M:%fZ','now','+20 hours')),
  ('44444444-4444-4444-8444-444444444405', 'seed-deer-5614', 'Weekend plan', 'Weekend pe ghar rehna better hai ya bahar?', 'different_perspectives', 'Other', 'IN', strftime('%Y-%m-%dT%H:%M:%fZ','now','-10 hours'), 1, 9, 0, 'polls', 'Weekend pe ghar rehna better hai ya bahar?', '["Ghar","Bahar","Dosto ke saath","Neend"]', strftime('%Y-%m-%dT%H:%M:%fZ','now','+6 days')),
  ('44444444-4444-4444-8444-444444444406', 'seed-raven-9088', 'Late reply', 'Late reply is fine, or is it rude?', 'need_advice', 'Love', 'US', strftime('%Y-%m-%dT%H:%M:%fZ','now','-12 hours'), 1, 7, 0, 'polls', 'Late reply is fine, or is it rude?', '["Fine","Rude","Depends on the chat","I reply late too"]', null)
)
where not exists (select 1 from confessions where id = '44444444-4444-4444-8444-444444444401');

insert or ignore into poll_votes (confession_id, device_id, option_index)
select * from (values
  ('44444444-4444-4444-8444-444444444401', 'seed-fox-2190', 0),
  ('44444444-4444-4444-8444-444444444401', 'seed-cat-3308', 2),
  ('44444444-4444-4444-8444-444444444401', 'seed-deer-5614', 0),
  ('44444444-4444-4444-8444-444444444402', 'seed-owl-4821', 1),
  ('44444444-4444-4444-8444-444444444402', 'seed-wolf-7742', 3),
  ('44444444-4444-4444-8444-444444444403', 'seed-panda-6671', 0),
  ('44444444-4444-4444-8444-444444444403', 'seed-hawk-2855', 0),
  ('44444444-4444-4444-8444-444444444403', 'seed-lynx-4193', 1),
  ('44444444-4444-4444-8444-444444444404', 'seed-tiger-1420', 1),
  ('44444444-4444-4444-8444-444444444405', 'seed-raven-9088', 3),
  ('44444444-4444-4444-8444-444444444406', 'seed-owl-4821', 2)
)
where exists (select 1 from confessions where id = '44444444-4444-4444-8444-444444444401');
