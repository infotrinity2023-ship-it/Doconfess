alter table confessions add column title text;
alter table confessions add column intent text not null default 'just_listen';

update confessions
set intent = 'just_listen'
where intent is null or intent = '';

create index if not exists confessions_intent_idx
  on confessions (intent)
  where deleted = false and hidden = false;

update confessions set intent = 'just_listen', title = 'The playlist I kept'
  where id = '11111111-1111-4111-8111-111111111101' and is_seed = true;
update confessions set intent = 'just_listen', title = null
  where id = '11111111-1111-4111-8111-111111111102' and is_seed = true;
update confessions set intent = 'just_listen', title = 'A secret anniversary dinner'
  where id = '11111111-1111-4111-8111-111111111103' and is_seed = true;
update confessions set intent = 'similar_experiences', title = 'The retake nobody saw'
  where id = '11111111-1111-4111-8111-111111111104' and is_seed = true;
update confessions set intent = 'need_advice', title = 'Calm on the outside'
  where id = '11111111-1111-4111-8111-111111111105' and is_seed = true;
update confessions set intent = 'just_listen', title = null
  where id = '11111111-1111-4111-8111-111111111106' and is_seed = true;
update confessions set intent = 'just_listen', title = 'Apology to a houseplant'
  where id = '11111111-1111-4111-8111-111111111107' and is_seed = true;
update confessions set intent = 'just_listen', title = 'Thank you, late'
  where id = '11111111-1111-4111-8111-111111111108' and is_seed = true;
update confessions set intent = 'need_advice', title = 'Loud nights'
  where id = '11111111-1111-4111-8111-111111111109' and is_seed = true;
update confessions set intent = 'just_listen', title = null
  where id = '11111111-1111-4111-8111-111111111110' and is_seed = true;
update confessions set intent = 'just_listen', title = 'Do stop pehle'
  where id = '11111111-1111-4111-8111-111111111111' and is_seed = true;
update confessions set intent = 'just_listen', title = null
  where id = '11111111-1111-4111-8111-111111111112' and is_seed = true;
update confessions set intent = 'similar_experiences', title = 'The quiet group project'
  where id = '11111111-1111-4111-8111-111111111113' and is_seed = true;
update confessions set intent = 'just_listen', title = null
  where id = '11111111-1111-4111-8111-111111111114' and is_seed = true;
update confessions set intent = 'different_perspectives', title = 'I said I hate surprises'
  where id = '11111111-1111-4111-8111-111111111115' and is_seed = true;
update confessions set intent = 'just_listen', title = null
  where id = '11111111-1111-4111-8111-111111111116' and is_seed = true;
update confessions set intent = 'just_listen', title = 'Meeting, melting'
  where id = '11111111-1111-4111-8111-111111111117' and is_seed = true;
update confessions set intent = 'need_advice', title = 'A small lie'
  where id = '11111111-1111-4111-8111-111111111118' and is_seed = true;
update confessions set intent = 'just_listen', title = null
  where id = '11111111-1111-4111-8111-111111111119' and is_seed = true;
update confessions set intent = 'just_listen', title = null
  where id = '11111111-1111-4111-8111-111111111120' and is_seed = true;
update confessions set intent = 'just_listen', title = 'The longer road'
  where id = '11111111-1111-4111-8111-111111111121' and is_seed = true;
update confessions set intent = 'just_listen', title = null
  where id = '11111111-1111-4111-8111-111111111122' and is_seed = true;
update confessions set intent = 'just_listen', title = 'Silent phone, loud love'
  where id = '11111111-1111-4111-8111-111111111123' and is_seed = true;
update confessions set intent = 'similar_experiences', title = null
  where id = '11111111-1111-4111-8111-111111111124' and is_seed = true;
update confessions set intent = 'need_advice', title = 'The call I could not make'
  where id = '11111111-1111-4111-8111-111111111125' and is_seed = true;
update confessions set intent = 'just_listen', title = null
  where id = '11111111-1111-4111-8111-111111111126' and is_seed = true;
update confessions set intent = 'just_listen', title = 'Camera off, towel on'
  where id = '11111111-1111-4111-8111-111111111127' and is_seed = true;
update confessions set intent = 'different_perspectives', title = 'The train I missed'
  where id = '11111111-1111-4111-8111-111111111128' and is_seed = true;
update confessions set intent = 'different_perspectives', title = 'Rest is not a prize'
  where id = '11111111-1111-4111-8111-111111111129' and is_seed = true;
update confessions set intent = 'just_listen', title = 'Notes in used books'
  where id = '11111111-1111-4111-8111-111111111130' and is_seed = true;
