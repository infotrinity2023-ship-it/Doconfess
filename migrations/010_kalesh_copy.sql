update kalesh_cases
set party_a = replace(party_a, ' Party A kehta hai unhone pehle seedhi baat ki thi.', ''),
    evidence = replace(replace(evidence, 'Saboot: ', ''), 'Saboot 1: ', '')
where is_seed = true;
