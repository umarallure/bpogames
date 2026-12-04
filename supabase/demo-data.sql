-- DEMO DATA ONLY: invented BPOs, agents and results. Clear it before the real league:
--   delete from public.match_days;
--   update public.matches set a_id = null, b_id = null;
--   delete from public.bpos;

insert into public.bpos (id, name, city, plan, agent_count, status, color, joined) values
  ('andes-contact', 'Andes Contact', 'Bogotá', 'elite', 140, 'approved', '#FCD116', '2027-01-05'),
  ('caribe-connect', 'Caribe Connect', 'Barranquilla', 'pro', 85, 'approved', '#003893', '2027-01-06'),
  ('medellin-vox', 'Medellín Vox', 'Medellín', 'elite', 160, 'approved', '#CE1126', '2027-01-07'),
  ('bogota-prime-calls', 'Bogotá Prime Calls', 'Bogotá', 'pro', 70, 'approved', '#14A15B', '2027-01-08'),
  ('cali-sales-force', 'Cali Sales Force', 'Cali', 'pro', 95, 'approved', '#7A3FD1', '2027-01-09'),
  ('barranquilla-voice', 'Barranquilla Voice', 'Barranquilla', 'academy', 22, 'approved', '#F2740F', '2027-01-10'),
  ('cartagena-direct', 'Cartagena Direct', 'Cartagena', 'pro', 60, 'approved', '#0E9AA7', '2027-01-11'),
  ('bucaramanga-bpo', 'Bucaramanga BPO', 'Bucaramanga', 'academy', 24, 'approved', '#E5427C', '2027-01-12'),
  ('pereira-contact-hub', 'Pereira Contact Hub', 'Pereira', 'pro', 48, 'approved', '#FCD116', '2027-01-13'),
  ('manizales-link', 'Manizales Link', 'Manizales', 'academy', 18, 'approved', '#003893', '2027-01-14'),
  ('cucuta-call', 'Cúcuta Call', 'Cúcuta', 'academy', 25, 'approved', '#CE1126', '2027-01-15'),
  ('santa-marta-sales', 'Santa Marta Sales', 'Santa Marta', 'pro', 52, 'approved', '#14A15B', '2027-01-16'),
  ('armenia-talk', 'Armenia Talk', 'Armenia', 'academy', 20, 'approved', '#7A3FD1', '2027-01-17'),
  ('ibague-connect', 'Ibagué Connect', 'Ibagué', 'academy', 23, 'approved', '#F2740F', '2027-01-18'),
  ('pasto-pulse', 'Pasto Pulse', 'Pasto', 'academy', 15, 'approved', '#0E9AA7', '2027-01-19'),
  ('villavicencio-voice', 'Villavicencio Voice', 'Villavicencio', 'pro', 44, 'approved', '#E5427C', '2027-01-20'),
  ('tunja-telesales', 'Tunja Telesales', 'Tunja', 'academy', 12, 'pending', '#14A15B', '2027-01-08'),
  ('neiva-network', 'Neiva Network', 'Neiva', 'pro', 38, 'pending', '#7A3FD1', '2027-01-09'),
  ('popayan-contact', 'Popayán Contact', 'Popayán', 'academy', 16, 'pending', '#F2740F', '2027-01-10');

insert into public.bpo_contacts (bpo_id, contact, email)
select id, 'Gerencia ' || name, 'contacto@' || id || '.example' from public.bpos;

insert into public.agents (bpo_id, name, sales, flow, shift)
select b.id,
       (array['Camila','Santiago','Valentina','Mateo','Daniela','Sebastián','Laura','Andrés','Paula','Felipe','Juliana','Camilo','Natalia','Esteban','Carolina','Julián','Mariana','Nicolás'])[1 + abs(hashtext(b.id || 'f' || i)::bigint) % 18]
       || ' ' ||
       (array['Gómez','Rodríguez','Martínez','López','Hernández','Díaz','Ramírez','Torres','Vargas','Castro','Rojas','Moreno','Ortiz','Silva','Peña'])[1 + abs(hashtext(b.id || 'l' || i)::bigint) % 15],
       18 + abs(hashtext(b.id || 's' || i)::bigint) % 70,
       55 + abs(hashtext(b.id || 'w' || i)::bigint) % 40,
       case when abs(hashtext(b.id || 't' || i)::bigint) % 5 < 3 then 'day' else 'night' end
from public.bpos b
cross join lateral generate_series(0, least(10, greatest(5, round(b.agent_count / 6.0)::int)) - 1) as i;

update public.matches m set a_id = v.a, b_id = v.b
from (values
  ('r1-0', 'andes-contact', 'caribe-connect'),
  ('r1-1', 'medellin-vox', 'bogota-prime-calls'),
  ('r1-2', 'cali-sales-force', 'barranquilla-voice'),
  ('r1-3', 'cartagena-direct', 'bucaramanga-bpo'),
  ('r1-4', 'pereira-contact-hub', 'manizales-link'),
  ('r1-5', 'cucuta-call', 'santa-marta-sales'),
  ('r1-6', 'armenia-talk', 'ibague-connect'),
  ('r1-7', 'pasto-pulse', 'villavicencio-voice')
) as v (id, a, b)
where m.id = v.id;

-- one line per match: "day-of-February:salesA-salesB"
insert into public.match_days (match_id, date, sales_a, sales_b)
select v.id, make_date(2027, 2, split_part(d, ':', 1)::int),
       split_part(split_part(d, ':', 2), '-', 1)::int,
       split_part(split_part(d, ':', 2), '-', 2)::int
from (values
  ('r1-0', '1:298-254 2:335-205 3:286-182'),
  ('r1-1', '1:583-312 2:605-219 3:620-262 4:613-289 5:492-245'),
  ('r1-2', '1:274-60 2:291-71 3:323-68 4:222-67 5:321-58'),
  ('r1-3', '1:138-70 2:156-83 3:145-82'),
  ('r1-4', '1:192-46 2:186-35 3:201-35'),
  ('r1-5', '1:84-205 2:67-226 3:64-223'),
  ('r1-6', '1:83-53 2:89-60 3:69-55'),
  ('r1-7', '1:70-134 2:49-114 3:52-146'),
  ('r2-0', '8:168-260 9:248-228 10:195-297'),
  ('r2-1', '8:226-73 9:309-87 10:292-71 11:261-85'),
  ('r2-2', '8:202-216 9:138-238')
) as v (id, days)
cross join lateral regexp_split_to_table(v.days, ' ') as d;
