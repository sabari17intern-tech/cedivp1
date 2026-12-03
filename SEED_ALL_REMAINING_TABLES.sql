-- ==============================================================
-- CED GRANT MANAGEMENT — SEED ALL REMAINING TABLES
-- Populates: ivp_reviewers, ivp_members, ivp_teams, ivp_notifications,
--            ivp_messages, ivp_reviewer_slots, and ivp_meta
-- ==============================================================

-- 1. SEED ivp_reviewers
INSERT INTO public.ivp_reviewers (reviewer_id, name, role, round, mode, email, phone, active, raw_data)
VALUES 
  ('REV-01', 'Arun Kumar R', 'Round 1 Reviewer', 1, 'Online', 'arun.kumar.r@ced.annauniv.edu', '9499655861', true, '{"name":"Arun Kumar R","round":1}'::jsonb),
  ('REV-02', 'Sakthivel S', 'Round 2 Reviewer', 2, 'Online', 'sakthivel.s@ced.annauniv.edu', '9805715108', true, '{"name":"Sakthivel S","round":2}'::jsonb)
ON CONFLICT (reviewer_id) DO UPDATE SET
  name = EXCLUDED.name, role = EXCLUDED.role, round = EXCLUDED.round,
  mode = EXCLUDED.mode, email = EXCLUDED.email, phone = EXCLUDED.phone, active = EXCLUDED.active;

-- 2. SEED ivp_members (7 Registered Student Founders)
INSERT INTO public.ivp_members (
  member_id, full_name, phone, email, college, department, district, roll_number, year, gender, caste, active, raw_data
) VALUES (
  'MEM-001', 'Sharan', '9443914363', '',
  '', '', '',
  '', '', '',
  '', true, '{"dob":"","year":"","caste":"","email":"","phone":"9443914363","active":true,"gender":"","college":"","district":"","fullName":"Sharan","memberId":"MEM-001","department":"","joinedDate":"2026-10-05","rollNumber":""}'::jsonb
) ON CONFLICT (member_id) DO UPDATE SET
  full_name = EXCLUDED.full_name, phone = EXCLUDED.phone, college = EXCLUDED.college,
  department = EXCLUDED.department, roll_number = EXCLUDED.roll_number, year = EXCLUDED.year;
INSERT INTO public.ivp_members (
  member_id, full_name, phone, email, college, department, district, roll_number, year, gender, caste, active, raw_data
) VALUES (
  'MEM-002', 'S.Kabilan', '7402503610', 'ks2928@srmist.edu.in',
  'SRMIST Vadapalani Campus, Chennai - 26', 'CSE (E.Tech)', 'Chennai',
  'RA2613003041006', 'PhD', 'Male',
  'SC', true, '{"dob":"2002-02-04","year":"PhD","caste":"SC","email":"ks2928@srmist.edu.in","phone":"7402503610","active":true,"gender":"Male","college":"SRMIST Vadapalani Campus, Chennai - 26","district":"Chennai","fullName":"S.Kabilan","memberId":"MEM-002","department":"CSE (E.Tech)","joinedDate":"2026-10-05","rollNumber":"RA2613003041006"}'::jsonb
) ON CONFLICT (member_id) DO UPDATE SET
  full_name = EXCLUDED.full_name, phone = EXCLUDED.phone, college = EXCLUDED.college,
  department = EXCLUDED.department, roll_number = EXCLUDED.roll_number, year = EXCLUDED.year;
INSERT INTO public.ivp_members (
  member_id, full_name, phone, email, college, department, district, roll_number, year, gender, caste, active, raw_data
) VALUES (
  'MEM-003', 'Bharanishree .M', '8807677199', 'bharanishree.25bcombi@kprcas.ac.in',
  'Kpr college of art science and research', 'B.com ( banking and insurance)', 'Coimbatore',
  '25CBI007', '2nd Year', 'Female',
  'MBC', true, '{"dob":"2008-02-04","year":"2nd Year","caste":"MBC","email":"bharanishree.25bcombi@kprcas.ac.in","phone":"8807677199","active":true,"gender":"Female","college":"Kpr college of art science and research","district":"Coimbatore","fullName":"Bharanishree .M","memberId":"MEM-003","department":"B.com ( banking and insurance)","joinedDate":"2026-10-07","rollNumber":"25CBI007"}'::jsonb
) ON CONFLICT (member_id) DO UPDATE SET
  full_name = EXCLUDED.full_name, phone = EXCLUDED.phone, college = EXCLUDED.college,
  department = EXCLUDED.department, roll_number = EXCLUDED.roll_number, year = EXCLUDED.year;
INSERT INTO public.ivp_members (
  member_id, full_name, phone, email, college, department, district, roll_number, year, gender, caste, active, raw_data
) VALUES (
  'MEM-004', 'Sharan Test Founder', '9876598765', 'sharan@test.com',
  'College of Engineering Guindy', 'Mechanical', '',
  '', '1st Year', '',
  '', true, '{"dob":"","year":"1st Year","caste":"","email":"sharan@test.com","phone":"9876598765","active":true,"gender":"","college":"College of Engineering Guindy","district":"","fullName":"Sharan Test Founder","memberId":"MEM-004","department":"Mechanical","joinedDate":"2026-10-08","rollNumber":""}'::jsonb
) ON CONFLICT (member_id) DO UPDATE SET
  full_name = EXCLUDED.full_name, phone = EXCLUDED.phone, college = EXCLUDED.college,
  department = EXCLUDED.department, roll_number = EXCLUDED.roll_number, year = EXCLUDED.year;
INSERT INTO public.ivp_members (
  member_id, full_name, phone, email, college, department, district, roll_number, year, gender, caste, active, raw_data
) VALUES (
  'MEM-005', 'Sharan Test Founder', '9876598766', 'sharan@test.com',
  'College of Engineering Guindy', 'Mechanical', '',
  '', '1st Year', '',
  '', true, '{"dob":"","year":"1st Year","caste":"","email":"sharan@test.com","phone":"9876598766","active":true,"gender":"","college":"College of Engineering Guindy","district":"","fullName":"Sharan Test Founder","memberId":"MEM-005","department":"Mechanical","joinedDate":"2026-10-08","rollNumber":""}'::jsonb
) ON CONFLICT (member_id) DO UPDATE SET
  full_name = EXCLUDED.full_name, phone = EXCLUDED.phone, college = EXCLUDED.college,
  department = EXCLUDED.department, roll_number = EXCLUDED.roll_number, year = EXCLUDED.year;
INSERT INTO public.ivp_members (
  member_id, full_name, phone, email, college, department, district, roll_number, year, gender, caste, active, raw_data
) VALUES (
  'MEM-006', 'Test Founder 2026', '9876543210', 'testfounder@test.com',
  'College of Engineering Guindy', 'Computer Science', '',
  '2026CS001', '1st Year', '',
  '', true, '{"dob":"","year":"1st Year","caste":"","email":"testfounder@test.com","phone":"9876543210","active":true,"gender":"","college":"College of Engineering Guindy","district":"","fullName":"Test Founder 2026","memberId":"MEM-006","department":"Computer Science","joinedDate":"2026-10-08","rollNumber":"2026CS001"}'::jsonb
) ON CONFLICT (member_id) DO UPDATE SET
  full_name = EXCLUDED.full_name, phone = EXCLUDED.phone, college = EXCLUDED.college,
  department = EXCLUDED.department, roll_number = EXCLUDED.roll_number, year = EXCLUDED.year;
INSERT INTO public.ivp_members (
  member_id, full_name, phone, email, college, department, district, roll_number, year, gender, caste, active, raw_data
) VALUES (
  'MEM-007', 'Venkat K', '9962101363', 'kvvenkat492@gmail.com',
  'panimalar', 'Artificial intelligence and MAchine learning', 'chennai',
  '2023pecml211', '4th Year', 'Male',
  'BC', true, '{"dob":"","year":"4th Year","caste":"BC","email":"kvvenkat492@gmail.com","phone":"9962101363","active":true,"gender":"Male","college":"panimalar","district":"chennai","fullName":"Venkat K","memberId":"MEM-007","department":"Artificial intelligence and MAchine learning","joinedDate":"2026-10-12","rollNumber":"2023pecml211"}'::jsonb
) ON CONFLICT (member_id) DO UPDATE SET
  full_name = EXCLUDED.full_name, phone = EXCLUDED.phone, college = EXCLUDED.college,
  department = EXCLUDED.department, roll_number = EXCLUDED.roll_number, year = EXCLUDED.year;

-- 3. SEED ivp_teams (Teams extracted from Applications)
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'TEAM-GURU-944', 'Gurusharan Clean Energy & Tech Team', 'gurusharan',
  '[{"name":"gurusharan","phone":"9443533618","email":"gurusharan.au@gmail.com"}]'::jsonb, 1, '{"team_id":"TEAM-GURU-944","team_name":"Gurusharan Clean Energy & Tech Team","leader_id":"gurusharan","member_count":1,"members":[{"name":"gurusharan","phone":"9443533618","email":"gurusharan.au@gmail.com"}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'TEAM-GURU-01', 'AI Driven Autonomous Innovation System Team', 'Guru Sharan S',
  '[{"name":"Guru Sharan S","phone":"9894090630","email":"gurusharan@test.com"}]'::jsonb, 1, '{"team_id":"TEAM-GURU-01","team_name":"AI Driven Autonomous Innovation System Team","leader_id":"Guru Sharan S","member_count":1,"members":[{"name":"Guru Sharan S","phone":"9894090630","email":"gurusharan@test.com"}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'SC-n4aonf', 'misd automation Team', 'sanjeev / ashwin jk',
  '[{"name":"sanjeev / ashwin jk","phone":"9080861148","email":"misdautomation@gmail.com"}]'::jsonb, 2, '{"team_id":"SC-n4aonf","team_name":"misd automation Team","leader_id":"sanjeev / ashwin jk","member_count":2,"members":[{"name":"sanjeev / ashwin jk","phone":"9080861148","email":"misdautomation@gmail.com"}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'cedau-02', 'Gig AI Labs Team', 'Shakthi Prashanth G',
  '[{"name":"Shakthi Prashanth G","phone":"7358629515","email":""}]'::jsonb, 1, '{"team_id":"cedau-02","team_name":"Gig AI Labs Team","leader_id":"Shakthi Prashanth G","member_count":1,"members":[{"name":"Shakthi Prashanth G","phone":"7358629515","email":""}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'CEDAU-07', 'Swatch Water Filters Team', 'Kota Nageshwar',
  '[{"name":"Kota Nageshwar","phone":"9363300142","email":"abikns@gmail.com"}]'::jsonb, 1, '{"team_id":"CEDAU-07","team_name":"Swatch Water Filters Team","leader_id":"Kota Nageshwar","member_count":1,"members":[{"name":"Kota Nageshwar","phone":"9363300142","email":"abikns@gmail.com"}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'CEDAU-04', 'SanBio 360 Team', 'Reshma Ch',
  '[{"name":"Reshma Ch","phone":"9940432697","email":"binureshma110@gmail.com"}]'::jsonb, 1, '{"team_id":"CEDAU-04","team_name":"SanBio 360 Team","leader_id":"Reshma Ch","member_count":1,"members":[{"name":"Reshma Ch","phone":"9940432697","email":"binureshma110@gmail.com"}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'cedau-05', 'Aero rover Team', 'Gokkul M',
  '[{"name":"Gokkul M","phone":"9043405357","email":"mrgokkul@gmail.com"}]'::jsonb, 1, '{"team_id":"cedau-05","team_name":"Aero rover Team","leader_id":"Gokkul M","member_count":1,"members":[{"name":"Gokkul M","phone":"9043405357","email":"mrgokkul@gmail.com"}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'cedau-19', 'Namma Vivasayi Team', 'Praveen Kumar R',
  '[{"name":"Praveen Kumar R","phone":"8148402208","email":""}]'::jsonb, 2, '{"team_id":"cedau-19","team_name":"Namma Vivasayi Team","leader_id":"Praveen Kumar R","member_count":2,"members":[{"name":"Praveen Kumar R","phone":"8148402208","email":""}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'SC-8heikl', 'Quick Glow Team', 'Semmozhi Selvam S P',
  '[{"name":"Semmozhi Selvam S P","phone":"6382396276","email":"semmozhiselvamsp@gmail.com"}]'::jsonb, 1, '{"team_id":"SC-8heikl","team_name":"Quick Glow Team","leader_id":"Semmozhi Selvam S P","member_count":1,"members":[{"name":"Semmozhi Selvam S P","phone":"6382396276","email":"semmozhiselvamsp@gmail.com"}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'CEDAU-08', 'DE la Greenspark Team', 'Vishnu Prasanna D',
  '[{"name":"Vishnu Prasanna D","phone":"8608487249","email":"vishnuprasanna.dl@gmail.com"}]'::jsonb, 1, '{"team_id":"CEDAU-08","team_name":"DE la Greenspark Team","leader_id":"Vishnu Prasanna D","member_count":1,"members":[{"name":"Vishnu Prasanna D","phone":"8608487249","email":"vishnuprasanna.dl@gmail.com"}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'CEDAU-09', 'Iyyansoft Technologies Team', 'Sakthivel S',
  '[{"name":"Sakthivel S","phone":"9944085762","email":"iyyansoft@gmail.com"}]'::jsonb, 1, '{"team_id":"CEDAU-09","team_name":"Iyyansoft Technologies Team","leader_id":"Sakthivel S","member_count":1,"members":[{"name":"Sakthivel S","phone":"9944085762","email":"iyyansoft@gmail.com"}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'CEDAU-10', 'School Campus Team', 'Thiru Kumaran Nr',
  '[{"name":"Thiru Kumaran Nr","phone":"7305184227","email":"kumaranthiru346@gmail.com"}]'::jsonb, 1, '{"team_id":"CEDAU-10","team_name":"School Campus Team","leader_id":"Thiru Kumaran Nr","member_count":1,"members":[{"name":"Thiru Kumaran Nr","phone":"7305184227","email":"kumaranthiru346@gmail.com"}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'CEDAU-29', 'Namma ammuchi tradition foods Team', 'Ms. M.Nirmaladevi Senthilkumar',
  '[{"name":"Ms. M.Nirmaladevi Senthilkumar","phone":"9688299333","email":"amuchitraditionalfoods@gmail.com"}]'::jsonb, 1, '{"team_id":"CEDAU-29","team_name":"Namma ammuchi tradition foods Team","leader_id":"Ms. M.Nirmaladevi Senthilkumar","member_count":1,"members":[{"name":"Ms. M.Nirmaladevi Senthilkumar","phone":"9688299333","email":"amuchitraditionalfoods@gmail.com"}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'CEDAU-12', 'Rapikit Team', 'Dr N. Vasudevan',
  '[{"name":"Dr N. Vasudevan","phone":"9444910521","email":""}]'::jsonb, 1, '{"team_id":"CEDAU-12","team_name":"Rapikit Team","leader_id":"Dr N. Vasudevan","member_count":1,"members":[{"name":"Dr N. Vasudevan","phone":"9444910521","email":""}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'Sc-wx4f45', 'Sentivest Team', 'Sriranjan',
  '[{"name":"Sriranjan","phone":"7358011726","email":"arkfx@tuta.io"}]'::jsonb, 1, '{"team_id":"Sc-wx4f45","team_name":"Sentivest Team","leader_id":"Sriranjan","member_count":1,"members":[{"name":"Sriranjan","phone":"7358011726","email":"arkfx@tuta.io"}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'cedau-14', 'Loopverse Team', 'Subanesh',
  '[{"name":"Subanesh","phone":"7395903061","email":""}]'::jsonb, 1, '{"team_id":"cedau-14","team_name":"Loopverse Team","leader_id":"Subanesh","member_count":1,"members":[{"name":"Subanesh","phone":"7395903061","email":""}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'cedau-15', '(from CED sheet) Team', 'P.N. Chendilnadan',
  '[{"name":"P.N. Chendilnadan","phone":"","email":""}]'::jsonb, 1, '{"team_id":"cedau-15","team_name":"(from CED sheet) Team","leader_id":"P.N. Chendilnadan","member_count":1,"members":[{"name":"P.N. Chendilnadan","phone":"","email":""}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'cedau-16', '(from CED sheet) Team', 'Harish Kumar',
  '[{"name":"Harish Kumar","phone":"8248375363","email":""}]'::jsonb, 1, '{"team_id":"cedau-16","team_name":"(from CED sheet) Team","leader_id":"Harish Kumar","member_count":1,"members":[{"name":"Harish Kumar","phone":"8248375363","email":""}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'cedau-17', 'offora Team', 'Harihara Prabhu',
  '[{"name":"Harihara Prabhu","phone":"6369492510","email":""}]'::jsonb, 1, '{"team_id":"cedau-17","team_name":"offora Team","leader_id":"Harihara Prabhu","member_count":1,"members":[{"name":"Harihara Prabhu","phone":"6369492510","email":""}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'CEDAU-01', 'Ennamopenuphro Compute Technologies Pvt Ltd Team', 'Selvakumar',
  '[{"name":"Selvakumar","phone":"9176529116","email":"-"}]'::jsonb, 2, '{"team_id":"CEDAU-01","team_name":"Ennamopenuphro Compute Technologies Pvt Ltd Team","leader_id":"Selvakumar","member_count":2,"members":[{"name":"Selvakumar","phone":"9176529116","email":"-"}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'PX-9cgwli', '8Bix Team', 'Suraj(8Bix)',
  '[{"name":"Suraj(8Bix)","phone":"7397252915","email":"-"}]'::jsonb, 2, '{"team_id":"PX-9cgwli","team_name":"8Bix Team","leader_id":"Suraj(8Bix)","member_count":2,"members":[{"name":"Suraj(8Bix)","phone":"7397252915","email":"-"}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'CEDAU-20', '(from CED sheet) Team', 'Aarjun Thiagarajan',
  '[{"name":"Aarjun Thiagarajan","phone":"8619792227","email":""}]'::jsonb, 1, '{"team_id":"CEDAU-20","team_name":"(from CED sheet) Team","leader_id":"Aarjun Thiagarajan","member_count":1,"members":[{"name":"Aarjun Thiagarajan","phone":"8619792227","email":""}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'cedau-22', 'Medmall Team', 'Dr.R.Senthilnathan',
  '[{"name":"Dr.R.Senthilnathan","phone":"9894119040","email":"drsenthil2460@gmail.com"}]'::jsonb, 1, '{"team_id":"cedau-22","team_name":"Medmall Team","leader_id":"Dr.R.Senthilnathan","member_count":1,"members":[{"name":"Dr.R.Senthilnathan","phone":"9894119040","email":"drsenthil2460@gmail.com"}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'SC-rea6ge', 'Niya Therapy Hub Team', 'Aathavan Valanarasu',
  '[{"name":"Aathavan Valanarasu","phone":"9342049639","email":"aathavan.valanarasu5@gmail.com"}]'::jsonb, 2, '{"team_id":"SC-rea6ge","team_name":"Niya Therapy Hub Team","leader_id":"Aathavan Valanarasu","member_count":2,"members":[{"name":"Aathavan Valanarasu","phone":"9342049639","email":"aathavan.valanarasu5@gmail.com"}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'cedau-25', 'ResourceIndia.co Team', 'Nelson',
  '[{"name":"Nelson","phone":"7358734289","email":"sathyanelson.m@gmail.com"}]'::jsonb, 1, '{"team_id":"cedau-25","team_name":"ResourceIndia.co Team","leader_id":"Nelson","member_count":1,"members":[{"name":"Nelson","phone":"7358734289","email":"sathyanelson.m@gmail.com"}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'cedau-06', 'MotorX Mobility Private Limited Team', 'Prathib Vamsi P',
  '[{"name":"Prathib Vamsi P","phone":"9003815145","email":""}]'::jsonb, 2, '{"team_id":"cedau-06","team_name":"MotorX Mobility Private Limited Team","leader_id":"Prathib Vamsi P","member_count":2,"members":[{"name":"Prathib Vamsi P","phone":"9003815145","email":""}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'cedau-27', 'Gas Tech Team', 'Navinkrishna K',
  '[{"name":"Navinkrishna K","phone":"8122980305","email":"krishnanavin03@gmail.com"}]'::jsonb, 1, '{"team_id":"cedau-27","team_name":"Gas Tech Team","leader_id":"Navinkrishna K","member_count":1,"members":[{"name":"Navinkrishna K","phone":"8122980305","email":"krishnanavin03@gmail.com"}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'CEDAU-28', 'Nexoris Solutions Team', 'G Rathi',
  '[{"name":"G Rathi","phone":"9952437272","email":"rathiraghuprakash@gmail.com"}]'::jsonb, 1, '{"team_id":"CEDAU-28","team_name":"Nexoris Solutions Team","leader_id":"G Rathi","member_count":1,"members":[{"name":"G Rathi","phone":"9952437272","email":"rathiraghuprakash@gmail.com"}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'cedau-24', 'Hybrid Biofertilizer (Magasool) Team', 'Athithya Rayan R',
  '[{"name":"Athithya Rayan R","phone":"6384712172","email":""}]'::jsonb, 2, '{"team_id":"cedau-24","team_name":"Hybrid Biofertilizer (Magasool) Team","leader_id":"Athithya Rayan R","member_count":2,"members":[{"name":"Athithya Rayan R","phone":"6384712172","email":""}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'SC-ywojqq', 'Learnsphere Team', 'S Varshaa',
  '[{"name":"S Varshaa","phone":"9952048318","email":"varshaaselva@gmail.com"}]'::jsonb, 2, '{"team_id":"SC-ywojqq","team_name":"Learnsphere Team","leader_id":"S Varshaa","member_count":2,"members":[{"name":"S Varshaa","phone":"9952048318","email":"varshaaselva@gmail.com"}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'cedau-26', 'Roxer Cub Team', 'V Vijaya kumar',
  '[{"name":"V Vijaya kumar","phone":"9884706822","email":"roxercub@gmail.com"}]'::jsonb, 1, '{"team_id":"cedau-26","team_name":"Roxer Cub Team","leader_id":"V Vijaya kumar","member_count":1,"members":[{"name":"V Vijaya kumar","phone":"9884706822","email":"roxercub@gmail.com"}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'CEDAU-32', 'APIXY Team', 'Nagendra Dasari',
  '[{"name":"Nagendra Dasari","phone":"8555874504","email":"muralidora504@gmail.com"}]'::jsonb, 1, '{"team_id":"CEDAU-32","team_name":"APIXY Team","leader_id":"Nagendra Dasari","member_count":1,"members":[{"name":"Nagendra Dasari","phone":"8555874504","email":"muralidora504@gmail.com"}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'ipo-28zbru', 'Smart Hundi Team', 'kalyani patra',
  '[{"name":"kalyani patra","phone":"8608499779","email":"aswiga91@gmail.com"}]'::jsonb, 1, '{"team_id":"ipo-28zbru","team_name":"Smart Hundi Team","leader_id":"kalyani patra","member_count":1,"members":[{"name":"kalyani patra","phone":"8608499779","email":"aswiga91@gmail.com"}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'CEDAU-34', 'CarbonTech Innovations Team', 'Akash',
  '[{"name":"Akash","phone":"8754728402","email":"akashr.annauniv@gmail.com"}]'::jsonb, 1, '{"team_id":"CEDAU-34","team_name":"CarbonTech Innovations Team","leader_id":"Akash","member_count":1,"members":[{"name":"Akash","phone":"8754728402","email":"akashr.annauniv@gmail.com"}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'CEDAU-35', 'ARKADESLEVEL Team', 'Surendar K',
  '[{"name":"Surendar K","phone":"9363532027","email":"arcadeslevel@gmail.com"}]'::jsonb, 1, '{"team_id":"CEDAU-35","team_name":"ARKADESLEVEL Team","leader_id":"Surendar K","member_count":1,"members":[{"name":"Surendar K","phone":"9363532027","email":"arcadeslevel@gmail.com"}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'CEDAU-36', 'Tynko Partner Team', 'Hari Krishnan',
  '[{"name":"Hari Krishnan","phone":"8939797268","email":"Tynkohari@123"}]'::jsonb, 1, '{"team_id":"CEDAU-36","team_name":"Tynko Partner Team","leader_id":"Hari Krishnan","member_count":1,"members":[{"name":"Hari Krishnan","phone":"8939797268","email":"Tynkohari@123"}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'CEDAU-37', 'SenseUs Team', 'Abinaya',
  '[{"name":"Abinaya","phone":"9080721623","email":"abinaya.auceg@gmail.com"}]'::jsonb, 1, '{"team_id":"CEDAU-37","team_name":"SenseUs Team","leader_id":"Abinaya","member_count":1,"members":[{"name":"Abinaya","phone":"9080721623","email":"abinaya.auceg@gmail.com"}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'cedau-38', 'SensChat Team', 'Aparup Roy',
  '[{"name":"Aparup Roy","phone":"9476478885","email":"aparupdgp713217@gmail.com"}]'::jsonb, 1, '{"team_id":"cedau-38","team_name":"SensChat Team","leader_id":"Aparup Roy","member_count":1,"members":[{"name":"Aparup Roy","phone":"9476478885","email":"aparupdgp713217@gmail.com"}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'cedau-39', 'Ztorys Team', 'Anantha Kumar',
  '[{"name":"Anantha Kumar","phone":"7845471602","email":"Contacts@ztorys.com"}]'::jsonb, 1, '{"team_id":"cedau-39","team_name":"Ztorys Team","leader_id":"Anantha Kumar","member_count":1,"members":[{"name":"Anantha Kumar","phone":"7845471602","email":"Contacts@ztorys.com"}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'cedau-40', 'Bojamedtech Team', 'Kartheka Bojan',
  '[{"name":"Kartheka Bojan","phone":"8870169974","email":"karthekabojan@gmail.com"}]'::jsonb, 1, '{"team_id":"cedau-40","team_name":"Bojamedtech Team","leader_id":"Kartheka Bojan","member_count":1,"members":[{"name":"Kartheka Bojan","phone":"8870169974","email":"karthekabojan@gmail.com"}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'cedau-41', 'Femi fair Team', 'B Arumugapandian',
  '[{"name":"B Arumugapandian","phone":"9380523384","email":""}]'::jsonb, 1, '{"team_id":"cedau-41","team_name":"Femi fair Team","leader_id":"B Arumugapandian","member_count":1,"members":[{"name":"B Arumugapandian","phone":"9380523384","email":""}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'cedau-42', 'Bails Team', 'Sathishraj Selvaraj',
  '[{"name":"Sathishraj Selvaraj","phone":"6379496755","email":"Sonucreativelabs@gmail.com"}]'::jsonb, 1, '{"team_id":"cedau-42","team_name":"Bails Team","leader_id":"Sathishraj Selvaraj","member_count":1,"members":[{"name":"Sathishraj Selvaraj","phone":"6379496755","email":"Sonucreativelabs@gmail.com"}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'cedau-43', 'xathelete Team', 'surya Prasad',
  '[{"name":"surya Prasad","phone":"9952351453","email":""}]'::jsonb, 1, '{"team_id":"cedau-43","team_name":"xathelete Team","leader_id":"surya Prasad","member_count":1,"members":[{"name":"surya Prasad","phone":"9952351453","email":""}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'cedau-45', '(from CED sheet) Team', 'Vijay Samuel G',
  '[{"name":"Vijay Samuel G","phone":"9952451033","email":""}]'::jsonb, 1, '{"team_id":"cedau-45","team_name":"(from CED sheet) Team","leader_id":"Vijay Samuel G","member_count":1,"members":[{"name":"Vijay Samuel G","phone":"9952451033","email":""}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'cedau-46', 'Dechta Team', 'chandrika murali / arun',
  '[{"name":"chandrika murali / arun","phone":"7708592890","email":""}]'::jsonb, 1, '{"team_id":"cedau-46","team_name":"Dechta Team","leader_id":"chandrika murali / arun","member_count":1,"members":[{"name":"chandrika murali / arun","phone":"7708592890","email":""}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'cedau-47', 'Choiice Team', 'Lakshmi kala narasimhan',
  '[{"name":"Lakshmi kala narasimhan","phone":"9964800059","email":"lakshmikala.n@choiice.in"}]'::jsonb, 1, '{"team_id":"cedau-47","team_name":"Choiice Team","leader_id":"Lakshmi kala narasimhan","member_count":1,"members":[{"name":"Lakshmi kala narasimhan","phone":"9964800059","email":"lakshmikala.n@choiice.in"}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'cedau-48', 'Noovara envirotech Team', 'Pooja sai',
  '[{"name":"Pooja sai","phone":"7012679913","email":"poojagokul79@gmail.com"}]'::jsonb, 1, '{"team_id":"cedau-48","team_name":"Noovara envirotech Team","leader_id":"Pooja sai","member_count":1,"members":[{"name":"Pooja sai","phone":"7012679913","email":"poojagokul79@gmail.com"}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'cedau-49', 'Fab again Team', 'Suhasini B',
  '[{"name":"Suhasini B","phone":"7358088146","email":"suhasini090604@gmail.com"}]'::jsonb, 1, '{"team_id":"cedau-49","team_name":"Fab again Team","leader_id":"Suhasini B","member_count":1,"members":[{"name":"Suhasini B","phone":"7358088146","email":"suhasini090604@gmail.com"}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'cedau-50', 'Sree mahalakshmi entrp Team', 'Malar',
  '[{"name":"Malar","phone":"9843545796","email":"smtechsols@gmail.com"}]'::jsonb, 1, '{"team_id":"cedau-50","team_name":"Sree mahalakshmi entrp Team","leader_id":"Malar","member_count":1,"members":[{"name":"Malar","phone":"9843545796","email":"smtechsols@gmail.com"}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'CEDAU-51', 'Call Sevai Team', 'Giritharan Janakiraman',
  '[{"name":"Giritharan Janakiraman","phone":"8778373517","email":""}]'::jsonb, 1, '{"team_id":"CEDAU-51","team_name":"Call Sevai Team","leader_id":"Giritharan Janakiraman","member_count":1,"members":[{"name":"Giritharan Janakiraman","phone":"8778373517","email":""}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'CEDAU-52', '(from CED sheet) Team', 'Uma Maheshwari',
  '[{"name":"Uma Maheshwari","phone":"9840994922","email":"send2vmdecor@gmail.com"}]'::jsonb, 1, '{"team_id":"CEDAU-52","team_name":"(from CED sheet) Team","leader_id":"Uma Maheshwari","member_count":1,"members":[{"name":"Uma Maheshwari","phone":"9840994922","email":"send2vmdecor@gmail.com"}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'CEDAU-53', '(from CED sheet) Team', 'Sushmitha Shree K',
  '[{"name":"Sushmitha Shree K","phone":"9150049921","email":"krishyesh@gmail.com"}]'::jsonb, 1, '{"team_id":"CEDAU-53","team_name":"(from CED sheet) Team","leader_id":"Sushmitha Shree K","member_count":1,"members":[{"name":"Sushmitha Shree K","phone":"9150049921","email":"krishyesh@gmail.com"}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'CEDAU-54', 'jk semitech Team', 'keerthi kassan /  jayalalitha',
  '[{"name":"keerthi kassan /  jayalalitha","phone":"9551075056","email":"jksemitech@gmail.com"}]'::jsonb, 1, '{"team_id":"CEDAU-54","team_name":"jk semitech Team","leader_id":"keerthi kassan /  jayalalitha","member_count":1,"members":[{"name":"keerthi kassan /  jayalalitha","phone":"9551075056","email":"jksemitech@gmail.com"}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'CEDAU-55', '(from CED sheet) Team', 'nithiyananthan M',
  '[{"name":"nithiyananthan M","phone":"9788546486","email":""}]'::jsonb, 1, '{"team_id":"CEDAU-55","team_name":"(from CED sheet) Team","leader_id":"nithiyananthan M","member_count":1,"members":[{"name":"nithiyananthan M","phone":"9788546486","email":""}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'CEDAU-56', '(from CED sheet) Team', 'sivasubramanian',
  '[{"name":"sivasubramanian","phone":"9940270031","email":""}]'::jsonb, 1, '{"team_id":"CEDAU-56","team_name":"(from CED sheet) Team","leader_id":"sivasubramanian","member_count":1,"members":[{"name":"sivasubramanian","phone":"9940270031","email":""}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'cedau-57', 'finfresh Team', 'Shanmuga bhuvaneswar',
  '[{"name":"Shanmuga bhuvaneswar","phone":"9943704677","email":"bhuvan.ramalingam@hotmail.com"}]'::jsonb, 1, '{"team_id":"cedau-57","team_name":"finfresh Team","leader_id":"Shanmuga bhuvaneswar","member_count":1,"members":[{"name":"Shanmuga bhuvaneswar","phone":"9943704677","email":"bhuvan.ramalingam@hotmail.com"}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'cedau-58', '(from CED sheet) Team', 'Lakshanaa A',
  '[{"name":"Lakshanaa A","phone":"9840063038","email":""}]'::jsonb, 1, '{"team_id":"cedau-58","team_name":"(from CED sheet) Team","leader_id":"Lakshanaa A","member_count":1,"members":[{"name":"Lakshanaa A","phone":"9840063038","email":""}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'IPO-mf6d59', 'Simma Enterprise Team', 'R V Aswiga',
  '[{"name":"R V Aswiga","phone":"9790341644","email":"aswiga.rv@vit.ac.in"}]'::jsonb, 1, '{"team_id":"IPO-mf6d59","team_name":"Simma Enterprise Team","leader_id":"R V Aswiga","member_count":1,"members":[{"name":"R V Aswiga","phone":"9790341644","email":"aswiga.rv@vit.ac.in"}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'SC-e4ss8o', 'Veducate Skills and Technologies Team', 'AKASH RS',
  '[{"name":"AKASH RS","phone":"7305494413","email":"satishkumar.veducate@gmail.com"}]'::jsonb, 1, '{"team_id":"SC-e4ss8o","team_name":"Veducate Skills and Technologies Team","leader_id":"AKASH RS","member_count":1,"members":[{"name":"AKASH RS","phone":"7305494413","email":"satishkumar.veducate@gmail.com"}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'sc-s98rzx', 'Leogar Renewables Team', 'P. Paneer Selvam',
  '[{"name":"P. Paneer Selvam","phone":"8675058253","email":"pannerselvamece1368@gmail.com"}]'::jsonb, 1, '{"team_id":"sc-s98rzx","team_name":"Leogar Renewables Team","leader_id":"P. Paneer Selvam","member_count":1,"members":[{"name":"P. Paneer Selvam","phone":"8675058253","email":"pannerselvamece1368@gmail.com"}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'cedau-03', 'Intra Mobility and Precision System Pvt Ltd Team', 'Jai Ganesh M',
  '[{"name":"Jai Ganesh M","phone":"7358299188","email":"intramobility@gmail.com"}]'::jsonb, 2, '{"team_id":"cedau-03","team_name":"Intra Mobility and Precision System Pvt Ltd Team","leader_id":"Jai Ganesh M","member_count":2,"members":[{"name":"Jai Ganesh M","phone":"7358299188","email":"intramobility@gmail.com"}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'ipo-5av34m', 'Vetri Enterprises Team', 'akash siva teja',
  '[{"name":"akash siva teja","phone":"7981973211","email":"skvinayagham@gmail.com"}]'::jsonb, 1, '{"team_id":"ipo-5av34m","team_name":"Vetri Enterprises Team","leader_id":"akash siva teja","member_count":1,"members":[{"name":"akash siva teja","phone":"7981973211","email":"skvinayagham@gmail.com"}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'IPO-7i7nb', 'Soil Steps Team', 'SA siva sooryaa',
  '[{"name":"SA siva sooryaa","phone":"9488505516","email":"sasivasooryaa@gmail.com"}]'::jsonb, 1, '{"team_id":"IPO-7i7nb","team_name":"Soil Steps Team","leader_id":"SA siva sooryaa","member_count":1,"members":[{"name":"SA siva sooryaa","phone":"9488505516","email":"sasivasooryaa@gmail.com"}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'ipo-axim', 'F3 Team', 'Sathya prakash',
  '[{"name":"Sathya prakash","phone":"7401252411","email":"sathyaprakash1029@gmail.com"}]'::jsonb, 1, '{"team_id":"ipo-axim","team_name":"F3 Team","leader_id":"Sathya prakash","member_count":1,"members":[{"name":"Sathya prakash","phone":"7401252411","email":"sathyaprakash1029@gmail.com"}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'IPO-mf2rwi', 'Cortivue Team', 'S Thangavel',
  '[{"name":"S Thangavel","phone":"9750366570","email":""}]'::jsonb, 1, '{"team_id":"IPO-mf2rwi","team_name":"Cortivue Team","leader_id":"S Thangavel","member_count":1,"members":[{"name":"S Thangavel","phone":"9750366570","email":""}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'SC-2us6k', 'Curio Team', 'Akshay Karthikeyan Sk',
  '[{"name":"Akshay Karthikeyan Sk","phone":"9150452331","email":"23pc05@psgtech.ac.in"}]'::jsonb, 2, '{"team_id":"SC-2us6k","team_name":"Curio Team","leader_id":"Akshay Karthikeyan Sk","member_count":2,"members":[{"name":"Akshay Karthikeyan Sk","phone":"9150452331","email":"23pc05@psgtech.ac.in"}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'SC-aodnso', 'Grainforge3D Printer Team', 'Purushothaman J',
  '[{"name":"Purushothaman J","phone":"9176435615","email":"purushj1996@gmail.com"}]'::jsonb, 2, '{"team_id":"SC-aodnso","team_name":"Grainforge3D Printer Team","leader_id":"Purushothaman J","member_count":2,"members":[{"name":"Purushothaman J","phone":"9176435615","email":"purushj1996@gmail.com"}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'SC-591xv', 'Automaki Team', 'Ranjith Karthikeyan',
  '[{"name":"Ranjith Karthikeyan","phone":"8883035691","email":""}]'::jsonb, 1, '{"team_id":"SC-591xv","team_name":"Automaki Team","leader_id":"Ranjith Karthikeyan","member_count":1,"members":[{"name":"Ranjith Karthikeyan","phone":"8883035691","email":""}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'IPO-slh17e', 'Aquamorph Team', 'E B Priyanka',
  '[{"name":"E B Priyanka","phone":"8098927503","email":""}]'::jsonb, 1, '{"team_id":"IPO-slh17e","team_name":"Aquamorph Team","leader_id":"E B Priyanka","member_count":1,"members":[{"name":"E B Priyanka","phone":"8098927503","email":""}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'IPO-v26g0f', 'SimulatiKart Team', 'Ron Carter',
  '[{"name":"Ron Carter","phone":"9840663260","email":"Did Not Disclose"}]'::jsonb, 1, '{"team_id":"IPO-v26g0f","team_name":"SimulatiKart Team","leader_id":"Ron Carter","member_count":1,"members":[{"name":"Ron Carter","phone":"9840663260","email":"Did Not Disclose"}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'PX-3ki6nJ', 'ChrysoLux Team', 'Aswath Vishnu.E',
  '[{"name":"Aswath Vishnu.E","phone":"7845414195","email":"aswathvishnu73@gmail.com"}]'::jsonb, 1, '{"team_id":"PX-3ki6nJ","team_name":"ChrysoLux Team","leader_id":"Aswath Vishnu.E","member_count":1,"members":[{"name":"Aswath Vishnu.E","phone":"7845414195","email":"aswathvishnu73@gmail.com"}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'cedau-11', 'CEG Motors Team', 'Jeremiah Japhet',
  '[{"name":"Jeremiah Japhet","phone":"8148091100","email":""}]'::jsonb, 2, '{"team_id":"cedau-11","team_name":"CEG Motors Team","leader_id":"Jeremiah Japhet","member_count":2,"members":[{"name":"Jeremiah Japhet","phone":"8148091100","email":""}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'PX-875q6', 'DizziGuard Team', 'Vetriprasath',
  '[{"name":"Vetriprasath","phone":"9600407657","email":"vetriprasath59@gmail.com"}]'::jsonb, 1, '{"team_id":"PX-875q6","team_name":"DizziGuard Team","leader_id":"Vetriprasath","member_count":1,"members":[{"name":"Vetriprasath","phone":"9600407657","email":"vetriprasath59@gmail.com"}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'SC-9e48xs', 'Vision Solve Team', 'Vijaykrishna',
  '[{"name":"Vijaykrishna","phone":"7305499740","email":"svijaykrishna12@gmail.com"}]'::jsonb, 2, '{"team_id":"SC-9e48xs","team_name":"Vision Solve Team","leader_id":"Vijaykrishna","member_count":2,"members":[{"name":"Vijaykrishna","phone":"7305499740","email":"svijaykrishna12@gmail.com"}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'PX-cm2mr', 'CHARGE ONE Team', 'Kotha Vamsi',
  '[{"name":"Kotha Vamsi","phone":"6381784015","email":"Vamsi8kotha123@gmail.com"}]'::jsonb, 1, '{"team_id":"PX-cm2mr","team_name":"CHARGE ONE Team","leader_id":"Kotha Vamsi","member_count":1,"members":[{"name":"Kotha Vamsi","phone":"6381784015","email":"Vamsi8kotha123@gmail.com"}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'PX-iryrmq', 'GOO Team', 'S PRITHIV RAJ',
  '[{"name":"S PRITHIV RAJ","phone":"8220316694","email":"prithiviraj71173@gmail.com"}]'::jsonb, 1, '{"team_id":"PX-iryrmq","team_name":"GOO Team","leader_id":"S PRITHIV RAJ","member_count":1,"members":[{"name":"S PRITHIV RAJ","phone":"8220316694","email":"prithiviraj71173@gmail.com"}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'PX-jq5l4j', 'Lignozyme Team', 'Kavyashri K',
  '[{"name":"Kavyashri K","phone":"6380541322","email":"kavyashri.workspace@gmail.com"}]'::jsonb, 1, '{"team_id":"PX-jq5l4j","team_name":"Lignozyme Team","leader_id":"Kavyashri K","member_count":1,"members":[{"name":"Kavyashri K","phone":"6380541322","email":"kavyashri.workspace@gmail.com"}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'PX-ptkk1', 'MAaaS Team', 'Sriram',
  '[{"name":"Sriram","phone":"6374960838","email":"-"}]'::jsonb, 1, '{"team_id":"PX-ptkk1","team_name":"MAaaS Team","leader_id":"Sriram","member_count":1,"members":[{"name":"Sriram","phone":"6374960838","email":"-"}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'SC-b4jkfxa', 'Aquaholics Team', 'Prempradeep S',
  '[{"name":"Prempradeep S","phone":"7708365986","email":"prempradeep038@gmail.com"}]'::jsonb, 2, '{"team_id":"SC-b4jkfxa","team_name":"Aquaholics Team","leader_id":"Prempradeep S","member_count":2,"members":[{"name":"Prempradeep S","phone":"7708365986","email":"prempradeep038@gmail.com"}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'Px-xocu6', 'Millet-Based Electrolyte Beverages Team', 'Antanet Anusha G',
  '[{"name":"Antanet Anusha G","phone":"9384233122","email":"anuthiraviam@gmail.com"}]'::jsonb, 1, '{"team_id":"Px-xocu6","team_name":"Millet-Based Electrolyte Beverages Team","leader_id":"Antanet Anusha G","member_count":1,"members":[{"name":"Antanet Anusha G","phone":"9384233122","email":"anuthiraviam@gmail.com"}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'SC-07g6mo', 'UZHAVAN Team', 'Tharaneeswharan',
  '[{"name":"Tharaneeswharan","phone":"9361054415","email":"tharaneeswharan5555@gmail.com"}]'::jsonb, 1, '{"team_id":"SC-07g6mo","team_name":"UZHAVAN Team","leader_id":"Tharaneeswharan","member_count":1,"members":[{"name":"Tharaneeswharan","phone":"9361054415","email":"tharaneeswharan5555@gmail.com"}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'SS-e7fr19', 'indyarn Clean Tech Team', 'Vishnu Priya V',
  '[{"name":"Vishnu Priya V","phone":"9789962388","email":"vishnu.act06@gmail.com"}]'::jsonb, 1, '{"team_id":"SS-e7fr19","team_name":"indyarn Clean Tech Team","leader_id":"Vishnu Priya V","member_count":1,"members":[{"name":"Vishnu Priya V","phone":"9789962388","email":"vishnu.act06@gmail.com"}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'Sc-3343hr', 'Qloset Team', 'MANI MOZHI VARMAN K',
  '[{"name":"MANI MOZHI VARMAN K","phone":"9361455523","email":"skylerdanger2000@gmail.com"}]'::jsonb, 1, '{"team_id":"Sc-3343hr","team_name":"Qloset Team","leader_id":"MANI MOZHI VARMAN K","member_count":1,"members":[{"name":"MANI MOZHI VARMAN K","phone":"9361455523","email":"skylerdanger2000@gmail.com"}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'PX-x22sud', 'Sun-dram Technologies Team', 'Sharvesh S',
  '[{"name":"Sharvesh S","phone":"6369766990","email":"sharvesh4705@gmail.com"}]'::jsonb, 1, '{"team_id":"PX-x22sud","team_name":"Sun-dram Technologies Team","leader_id":"Sharvesh S","member_count":1,"members":[{"name":"Sharvesh S","phone":"6369766990","email":"sharvesh4705@gmail.com"}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'SC-3o0p3', '(from CED sheet) Team', 'Anjhana',
  '[{"name":"Anjhana","phone":"8903126530","email":"anjhana.deiva@gmail.com"}]'::jsonb, 1, '{"team_id":"SC-3o0p3","team_name":"(from CED sheet) Team","leader_id":"Anjhana","member_count":1,"members":[{"name":"Anjhana","phone":"8903126530","email":"anjhana.deiva@gmail.com"}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'sc-3yn3y', 'Pentastech Team', 'naveen kumar',
  '[{"name":"naveen kumar","phone":"8939724423","email":"naviinkumar209@gmail.com"}]'::jsonb, 1, '{"team_id":"sc-3yn3y","team_name":"Pentastech Team","leader_id":"naveen kumar","member_count":1,"members":[{"name":"naveen kumar","phone":"8939724423","email":"naviinkumar209@gmail.com"}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'SC-ecrjpqw', 'ColdHot Team', 'Sivasubramani C',
  '[{"name":"Sivasubramani C","phone":"6364057474","email":"sivakbt21@gmail.com"}]'::jsonb, 1, '{"team_id":"SC-ecrjpqw","team_name":"ColdHot Team","leader_id":"Sivasubramani C","member_count":1,"members":[{"name":"Sivasubramani C","phone":"6364057474","email":"sivakbt21@gmail.com"}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'SC-nx45i', 'Haptic Verse Team', 'gopikakanagaraj',
  '[{"name":"gopikakanagaraj","phone":"8610004262","email":"gopikakanagaraj1111@gmail.com"}]'::jsonb, 1, '{"team_id":"SC-nx45i","team_name":"Haptic Verse Team","leader_id":"gopikakanagaraj","member_count":1,"members":[{"name":"gopikakanagaraj","phone":"8610004262","email":"gopikakanagaraj1111@gmail.com"}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'sc-towsh', 'Biomediac Solution X Team', 'maharaja pandian G',
  '[{"name":"maharaja pandian G","phone":"8270345463","email":"pandianmaharajag@gmail.com"}]'::jsonb, 1, '{"team_id":"sc-towsh","team_name":"Biomediac Solution X Team","leader_id":"maharaja pandian G","member_count":1,"members":[{"name":"maharaja pandian G","phone":"8270345463","email":"pandianmaharajag@gmail.com"}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'SC-6y3eg', 'Lensora AI Team', 'rahul g',
  '[{"name":"rahul g","phone":"7305714848","email":"sterilysense@gmail.com"}]'::jsonb, 1, '{"team_id":"SC-6y3eg","team_name":"Lensora AI Team","leader_id":"rahul g","member_count":1,"members":[{"name":"rahul g","phone":"7305714848","email":"sterilysense@gmail.com"}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'SC-76yta', '(from CED sheet) Team', 'Shri Krishna',
  '[{"name":"Shri Krishna","phone":"7845210170","email":"-"}]'::jsonb, 1, '{"team_id":"SC-76yta","team_name":"(from CED sheet) Team","leader_id":"Shri Krishna","member_count":1,"members":[{"name":"Shri Krishna","phone":"7845210170","email":"-"}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'SC-83s9eo', 'OCEAN WAVE ENERGY CONVERTER Team', 'Mohammed Hussain Basith',
  '[{"name":"Mohammed Hussain Basith","phone":"7200326094","email":"mohammedhussainbasithsa@gmail.com"}]'::jsonb, 1, '{"team_id":"SC-83s9eo","team_name":"OCEAN WAVE ENERGY CONVERTER Team","leader_id":"Mohammed Hussain Basith","member_count":1,"members":[{"name":"Mohammed Hussain Basith","phone":"7200326094","email":"mohammedhussainbasithsa@gmail.com"}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'cedau-18', 'giggers Team', 'Kochadaimuthaiya',
  '[{"name":"Kochadaimuthaiya","phone":"7092922565","email":""}]'::jsonb, 2, '{"team_id":"cedau-18","team_name":"giggers Team","leader_id":"Kochadaimuthaiya","member_count":2,"members":[{"name":"Kochadaimuthaiya","phone":"7092922565","email":""}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'SC-xu2qlg', 'Blue Core Innovations Team', 'Vigneshwaran. E',
  '[{"name":"Vigneshwaran. E","phone":"6382725434","email":"vigneshwaran.ezhilmaran@gmail.com"}]'::jsonb, 2, '{"team_id":"SC-xu2qlg","team_name":"Blue Core Innovations Team","leader_id":"Vigneshwaran. E","member_count":2,"members":[{"name":"Vigneshwaran. E","phone":"6382725434","email":"vigneshwaran.ezhilmaran@gmail.com"}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'SC-8j8zog', 'MAaaS Team', 'raghul',
  '[{"name":"raghul","phone":"9894411860","email":""}]'::jsonb, 1, '{"team_id":"SC-8j8zog","team_name":"MAaaS Team","leader_id":"raghul","member_count":1,"members":[{"name":"raghul","phone":"9894411860","email":""}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'SC-8s2knl', 'Auronox Private Limited Team', 'Tharani P S',
  '[{"name":"Tharani P S","phone":"7200939492","email":"pstharani.2004@gmail.com"}]'::jsonb, 1, '{"team_id":"SC-8s2knl","team_name":"Auronox Private Limited Team","leader_id":"Tharani P S","member_count":1,"members":[{"name":"Tharani P S","phone":"7200939492","email":"pstharani.2004@gmail.com"}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'SC-9a9rgd', 'TrustIT Team', 'Jeziel Praise Son',
  '[{"name":"Jeziel Praise Son","phone":"9042871766","email":"mjeziel18@gmail.com"}]'::jsonb, 1, '{"team_id":"SC-9a9rgd","team_name":"TrustIT Team","leader_id":"Jeziel Praise Son","member_count":1,"members":[{"name":"Jeziel Praise Son","phone":"9042871766","email":"mjeziel18@gmail.com"}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'SC-9au7v', 'Nova AI Team', 'Anjanarangarajan',
  '[{"name":"Anjanarangarajan","phone":"9790339415","email":"anjanarangarajan06@gmail.com"}]'::jsonb, 1, '{"team_id":"SC-9au7v","team_name":"Nova AI Team","leader_id":"Anjanarangarajan","member_count":1,"members":[{"name":"Anjanarangarajan","phone":"9790339415","email":"anjanarangarajan06@gmail.com"}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'SC-qtithv', 'Diatech Team', 'Deepika',
  '[{"name":"Deepika","phone":"7395956159","email":"deepikaharigovindan@gmail.com"}]'::jsonb, 2, '{"team_id":"SC-qtithv","team_name":"Diatech Team","leader_id":"Deepika","member_count":2,"members":[{"name":"Deepika","phone":"7395956159","email":"deepikaharigovindan@gmail.com"}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'Sc-aal3wa', 'SaaS Team', 'Vignesh .M',
  '[{"name":"Vignesh .M","phone":"9360124106","email":""}]'::jsonb, 1, '{"team_id":"Sc-aal3wa","team_name":"SaaS Team","leader_id":"Vignesh .M","member_count":1,"members":[{"name":"Vignesh .M","phone":"9360124106","email":""}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'CEDAU-30', 'Global Technologies Team', 'MURUGANANTHAM',
  '[{"name":"MURUGANANTHAM","phone":"8973223615","email":"murugavaithi@gmail.com"}]'::jsonb, 1, '{"team_id":"CEDAU-30","team_name":"Global Technologies Team","leader_id":"MURUGANANTHAM","member_count":1,"members":[{"name":"MURUGANANTHAM","phone":"8973223615","email":"murugavaithi@gmail.com"}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'CEDAU-31', 'Pro EduVate Team', 'W Karunakaran',
  '[{"name":"W Karunakaran","phone":"9840620303","email":"wkarunakaran12b@gmail.com"}]'::jsonb, 1, '{"team_id":"CEDAU-31","team_name":"Pro EduVate Team","leader_id":"W Karunakaran","member_count":1,"members":[{"name":"W Karunakaran","phone":"9840620303","email":"wkarunakaran12b@gmail.com"}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'SC-bgbq2f', 'SyncField Team', 'Saigovind V / Sadhana',
  '[{"name":"Saigovind V / Sadhana","phone":"9789095971","email":"mandolinsaigovind@gmail.com"}]'::jsonb, 1, '{"team_id":"SC-bgbq2f","team_name":"SyncField Team","leader_id":"Saigovind V / Sadhana","member_count":1,"members":[{"name":"Saigovind V / Sadhana","phone":"9789095971","email":"mandolinsaigovind@gmail.com"}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'sc-cr3j8', 'Sugarless Wonders Team', 'Naveen P',
  '[{"name":"Naveen P","phone":"9566834018","email":""}]'::jsonb, 1, '{"team_id":"sc-cr3j8","team_name":"Sugarless Wonders Team","leader_id":"Naveen P","member_count":1,"members":[{"name":"Naveen P","phone":"9566834018","email":""}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'SC-dbkdjs', 'Agrogen Team', 'Dhanesh Km',
  '[{"name":"Dhanesh Km","phone":"7200806009","email":":k.m.dhanesh2005@gmail.com"}]'::jsonb, 1, '{"team_id":"SC-dbkdjs","team_name":"Agrogen Team","leader_id":"Dhanesh Km","member_count":1,"members":[{"name":"Dhanesh Km","phone":"7200806009","email":":k.m.dhanesh2005@gmail.com"}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'SC-dg0km', 'Edufyte Team', 'Shanmuga Pradeepan R',
  '[{"name":"Shanmuga Pradeepan R","phone":"8438532004","email":""}]'::jsonb, 1, '{"team_id":"SC-dg0km","team_name":"Edufyte Team","leader_id":"Shanmuga Pradeepan R","member_count":1,"members":[{"name":"Shanmuga Pradeepan R","phone":"8438532004","email":""}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'SC-dyjltj', 'Navogenix Technologies Team', 'S Jeevesh',
  '[{"name":"S Jeevesh","phone":"9025314278","email":"jeeveshs18@gmail.com"}]'::jsonb, 1, '{"team_id":"SC-dyjltj","team_name":"Navogenix Technologies Team","leader_id":"S Jeevesh","member_count":1,"members":[{"name":"S Jeevesh","phone":"9025314278","email":"jeeveshs18@gmail.com"}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'SC-e2mmc2', 'Canine Connect Team', 'HEMANTH.B',
  '[{"name":"HEMANTH.B","phone":"9150479903","email":"hemanth131415161718@gmail.com"}]'::jsonb, 1, '{"team_id":"SC-e2mmc2","team_name":"Canine Connect Team","leader_id":"HEMANTH.B","member_count":1,"members":[{"name":"HEMANTH.B","phone":"9150479903","email":"hemanth131415161718@gmail.com"}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'CEDAU-33', 'Vitron Team', 'Ruthresh',
  '[{"name":"Ruthresh","phone":"9003530044","email":"ruthresh0928@gmail.com"}]'::jsonb, 1, '{"team_id":"CEDAU-33","team_name":"Vitron Team","leader_id":"Ruthresh","member_count":1,"members":[{"name":"Ruthresh","phone":"9003530044","email":"ruthresh0928@gmail.com"}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'SC-eanbmk', 'FIOXYY-NEURAGENT Team', 'Armaan Patnaik',
  '[{"name":"Armaan Patnaik","phone":"8939077434","email":"reachoutarmaan@gmail.com"}]'::jsonb, 1, '{"team_id":"SC-eanbmk","team_name":"FIOXYY-NEURAGENT Team","leader_id":"Armaan Patnaik","member_count":1,"members":[{"name":"Armaan Patnaik","phone":"8939077434","email":"reachoutarmaan@gmail.com"}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'SC-3gcyak', 'APEX Team', 'Muni Chandrasekar Reddy K',
  '[{"name":"Muni Chandrasekar Reddy K","phone":"9962764646","email":"kmcr2005@gmail.com"}]'::jsonb, 1, '{"team_id":"SC-3gcyak","team_name":"APEX Team","leader_id":"Muni Chandrasekar Reddy K","member_count":1,"members":[{"name":"Muni Chandrasekar Reddy K","phone":"9962764646","email":"kmcr2005@gmail.com"}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'sc-529ofg', 'Verdant Vision Team', 'Janani S',
  '[{"name":"Janani S","phone":"8870976210","email":"jananiselvaganesan@gmail.com"}]'::jsonb, 1, '{"team_id":"sc-529ofg","team_name":"Verdant Vision Team","leader_id":"Janani S","member_count":1,"members":[{"name":"Janani S","phone":"8870976210","email":"jananiselvaganesan@gmail.com"}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'SC-fav05', '3SElectric Innovative Services Team', 'sonaa meiyappan',
  '[{"name":"sonaa meiyappan","phone":"8056096632","email":"2023ee0739@svce.ac.in"}]'::jsonb, 1, '{"team_id":"SC-fav05","team_name":"3SElectric Innovative Services Team","leader_id":"sonaa meiyappan","member_count":1,"members":[{"name":"sonaa meiyappan","phone":"8056096632","email":"2023ee0739@svce.ac.in"}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'SC-fmdki', 'RMK Aerospace and Sustainable Technology Private Limited Team', 'Mukesh Kumar',
  '[{"name":"Mukesh Kumar","phone":"8122687750","email":"mukeshkumar16rmk@gmail.com"}]'::jsonb, 1, '{"team_id":"SC-fmdki","team_name":"RMK Aerospace and Sustainable Technology Private Limited Team","leader_id":"Mukesh Kumar","member_count":1,"members":[{"name":"Mukesh Kumar","phone":"8122687750","email":"mukeshkumar16rmk@gmail.com"}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'Sc-g8mwsh', 'Tactical Bee Team', 'Vendan U',
  '[{"name":"Vendan U","phone":"8667282961","email":"Vendhanudhayanan@gmail.com"}]'::jsonb, 1, '{"team_id":"Sc-g8mwsh","team_name":"Tactical Bee Team","leader_id":"Vendan U","member_count":1,"members":[{"name":"Vendan U","phone":"8667282961","email":"Vendhanudhayanan@gmail.com"}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'sc-h83z6f', 'Hydros Team', 'abishek A',
  '[{"name":"abishek A","phone":"8610961896","email":"abishek372006@gmail.com"}]'::jsonb, 1, '{"team_id":"sc-h83z6f","team_name":"Hydros Team","leader_id":"abishek A","member_count":1,"members":[{"name":"abishek A","phone":"8610961896","email":"abishek372006@gmail.com"}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'SC-hetzhm', 'PickMyseat.ai Team', 'Shirish',
  '[{"name":"Shirish","phone":"8939747045","email":"-"}]'::jsonb, 1, '{"team_id":"SC-hetzhm","team_name":"PickMyseat.ai Team","leader_id":"Shirish","member_count":1,"members":[{"name":"Shirish","phone":"8939747045","email":"-"}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'SC-i8ijt', 'SPEAK KARO Team', 'Shabeera S',
  '[{"name":"Shabeera S","phone":"9042934637","email":"shabeera2006@gmail.com"}]'::jsonb, 1, '{"team_id":"SC-i8ijt","team_name":"SPEAK KARO Team","leader_id":"Shabeera S","member_count":1,"members":[{"name":"Shabeera S","phone":"9042934637","email":"shabeera2006@gmail.com"}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'SC-ireg2m', 'SPACE CRAFT AI Team', 'Arun Nivethan',
  '[{"name":"Arun Nivethan","phone":"7539960504","email":"arunnivetan2005@gmail.com"}]'::jsonb, 1, '{"team_id":"SC-ireg2m","team_name":"SPACE CRAFT AI Team","leader_id":"Arun Nivethan","member_count":1,"members":[{"name":"Arun Nivethan","phone":"7539960504","email":"arunnivetan2005@gmail.com"}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'SC-j51bjj', 'Spar Shield+ Team', 'Harini Premkumar',
  '[{"name":"Harini Premkumar","phone":"6381337230","email":"harinipofficialcb@gmail.com"}]'::jsonb, 1, '{"team_id":"SC-j51bjj","team_name":"Spar Shield+ Team","leader_id":"Harini Premkumar","member_count":1,"members":[{"name":"Harini Premkumar","phone":"6381337230","email":"harinipofficialcb@gmail.com"}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'SC-l8fdc', 'Health-Tech Team', 'Gayathri A',
  '[{"name":"Gayathri A","phone":"7358998645","email":""}]'::jsonb, 1, '{"team_id":"SC-l8fdc","team_name":"Health-Tech Team","leader_id":"Gayathri A","member_count":1,"members":[{"name":"Gayathri A","phone":"7358998645","email":""}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'SC-lvrbhd', 'Flovepal Greenspace Team', 'S. John Paul',
  '[{"name":"S. John Paul","phone":"9176775477","email":"sjohnpauljps@gmail.com"}]'::jsonb, 1, '{"team_id":"SC-lvrbhd","team_name":"Flovepal Greenspace Team","leader_id":"S. John Paul","member_count":1,"members":[{"name":"S. John Paul","phone":"9176775477","email":"sjohnpauljps@gmail.com"}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'sc-mnnn9n', 'Fluxora Team', 'barath raj',
  '[{"name":"barath raj","phone":"8148232205","email":"barathraj1375@gmail.com"}]'::jsonb, 1, '{"team_id":"sc-mnnn9n","team_name":"Fluxora Team","leader_id":"barath raj","member_count":1,"members":[{"name":"barath raj","phone":"8148232205","email":"barathraj1375@gmail.com"}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'IPO-ozm1k', 'Scout Edge Team', 'Satyendra / Lakshmi Priya',
  '[{"name":"Satyendra / Lakshmi Priya","phone":"8092225251","email":"satyendra0778@gmail.com"}]'::jsonb, 2, '{"team_id":"IPO-ozm1k","team_name":"Scout Edge Team","leader_id":"Satyendra / Lakshmi Priya","member_count":2,"members":[{"name":"Satyendra / Lakshmi Priya","phone":"8092225251","email":"satyendra0778@gmail.com"}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'SC-nryy8h', 'GAGS Team', 'Bharat Ms / Madhu Pragadeshwaran',
  '[{"name":"Bharat Ms / Madhu Pragadeshwaran","phone":"9080265174","email":"pragadeesmpw@gmail.com"}]'::jsonb, 1, '{"team_id":"SC-nryy8h","team_name":"GAGS Team","leader_id":"Bharat Ms / Madhu Pragadeshwaran","member_count":1,"members":[{"name":"Bharat Ms / Madhu Pragadeshwaran","phone":"9080265174","email":"pragadeesmpw@gmail.com"}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'SC-ewhypl', 'SafeStride Tech Team', 'Thanvi M',
  '[{"name":"Thanvi M","phone":"9380184164","email":"thanvi1313@gmail.com"}]'::jsonb, 2, '{"team_id":"SC-ewhypl","team_name":"SafeStride Tech Team","leader_id":"Thanvi M","member_count":2,"members":[{"name":"Thanvi M","phone":"9380184164","email":"thanvi1313@gmail.com"}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'SC-os5t2w', 'Runverve Team', 'Anil Kumar',
  '[{"name":"Anil Kumar","phone":"9705933771","email":""}]'::jsonb, 1, '{"team_id":"SC-os5t2w","team_name":"Runverve Team","leader_id":"Anil Kumar","member_count":1,"members":[{"name":"Anil Kumar","phone":"9705933771","email":""}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'GP-003', 'Animal Tradex Team', 'Saravanan',
  '[{"name":"Saravanan","phone":"9791005395","email":"-"}]'::jsonb, 2, '{"team_id":"GP-003","team_name":"Animal Tradex Team","leader_id":"Saravanan","member_count":2,"members":[{"name":"Saravanan","phone":"9791005395","email":"-"}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'SC-oyp2ts', 'GeneGlow Team', 'Sadhana',
  '[{"name":"Sadhana","phone":"6385256271","email":"sadhanasita1777@gmail.com"}]'::jsonb, 1, '{"team_id":"SC-oyp2ts","team_name":"GeneGlow Team","leader_id":"Sadhana","member_count":1,"members":[{"name":"Sadhana","phone":"6385256271","email":"sadhanasita1777@gmail.com"}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'SC-paxd4f', 'Kinsync Team', 'bhuvana',
  '[{"name":"bhuvana","phone":"8807800947","email":"a.agila2005@gmail.com"}]'::jsonb, 1, '{"team_id":"SC-paxd4f","team_name":"Kinsync Team","leader_id":"bhuvana","member_count":1,"members":[{"name":"bhuvana","phone":"8807800947","email":"a.agila2005@gmail.com"}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'SC-pcw53a', 'Asynchonix Team', 'Naveen Kanna',
  '[{"name":"Naveen Kanna","phone":"6374990762","email":"16naveenkannaa@gmail.com"}]'::jsonb, 1, '{"team_id":"SC-pcw53a","team_name":"Asynchonix Team","leader_id":"Naveen Kanna","member_count":1,"members":[{"name":"Naveen Kanna","phone":"6374990762","email":"16naveenkannaa@gmail.com"}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'SC-qaqe0p', 'CodizWorq Team', 'Mohamed Shameer M',
  '[{"name":"Mohamed Shameer M","phone":"6380652935","email":""}]'::jsonb, 1, '{"team_id":"SC-qaqe0p","team_name":"CodizWorq Team","leader_id":"Mohamed Shameer M","member_count":1,"members":[{"name":"Mohamed Shameer M","phone":"6380652935","email":""}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'SC-qdmhpb', 'Harvo Team', 'Dharshini C',
  '[{"name":"Dharshini C","phone":"6382785930","email":"dharshinic04@gmail.com"}]'::jsonb, 1, '{"team_id":"SC-qdmhpb","team_name":"Harvo Team","leader_id":"Dharshini C","member_count":1,"members":[{"name":"Dharshini C","phone":"6382785930","email":"dharshinic04@gmail.com"}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'SS-xiv9fo', 'Vitasafe Team', 'Nikarika Ramesh',
  '[{"name":"Nikarika Ramesh","phone":"9790004554","email":"-"}]'::jsonb, 1, '{"team_id":"SS-xiv9fo","team_name":"Vitasafe Team","leader_id":"Nikarika Ramesh","member_count":1,"members":[{"name":"Nikarika Ramesh","phone":"9790004554","email":"-"}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'SC-ox0pjd', 'PlumeXB Team', 'Salonica D',
  '[{"name":"Salonica D","phone":"8825987128","email":"salonicaalex4@gmail.com"}]'::jsonb, 2, '{"team_id":"SC-ox0pjd","team_name":"PlumeXB Team","leader_id":"Salonica D","member_count":2,"members":[{"name":"Salonica D","phone":"8825987128","email":"salonicaalex4@gmail.com"}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'CEDAU-13', 'Crea AI Team', 'Sasikala Natarajamani',
  '[{"name":"Sasikala Natarajamani","phone":"9884065356","email":"sasikala@creaconceptions.com"}]'::jsonb, 2, '{"team_id":"CEDAU-13","team_name":"Crea AI Team","leader_id":"Sasikala Natarajamani","member_count":2,"members":[{"name":"Sasikala Natarajamani","phone":"9884065356","email":"sasikala@creaconceptions.com"}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'SC-slpbfe', 'Alertcare Team', 'rithuparan p s',
  '[{"name":"rithuparan p s","phone":"9150624440","email":"mailrithuparan@gmail.com"}]'::jsonb, 1, '{"team_id":"SC-slpbfe","team_name":"Alertcare Team","leader_id":"rithuparan p s","member_count":1,"members":[{"name":"rithuparan p s","phone":"9150624440","email":"mailrithuparan@gmail.com"}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'SC-ss0phb', 'Astro Access Team', 'Howard Nikhil',
  '[{"name":"Howard Nikhil","phone":"7094149367","email":"howardnikhil95@gmail.com"}]'::jsonb, 1, '{"team_id":"SC-ss0phb","team_name":"Astro Access Team","leader_id":"Howard Nikhil","member_count":1,"members":[{"name":"Howard Nikhil","phone":"7094149367","email":"howardnikhil95@gmail.com"}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'SC-tlpf19', 'SaaS Team', 'Poojitha.N',
  '[{"name":"Poojitha.N","phone":"9840635778","email":""}]'::jsonb, 1, '{"team_id":"SC-tlpf19","team_name":"SaaS Team","leader_id":"Poojitha.N","member_count":1,"members":[{"name":"Poojitha.N","phone":"9840635778","email":""}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'IPO-ojc1rs', 'Geosonic Team', 'Alex Bruno',
  '[{"name":"Alex Bruno","phone":"9500194696","email":""}]'::jsonb, 2, '{"team_id":"IPO-ojc1rs","team_name":"Geosonic Team","leader_id":"Alex Bruno","member_count":2,"members":[{"name":"Alex Bruno","phone":"9500194696","email":""}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'SC-ug8ozm', 'Trustable Team', 'Siva Subramaniyan',
  '[{"name":"Siva Subramaniyan","phone":"9342242802","email":"sivamuthu@2021@gmail.com"}]'::jsonb, 1, '{"team_id":"SC-ug8ozm","team_name":"Trustable Team","leader_id":"Siva Subramaniyan","member_count":1,"members":[{"name":"Siva Subramaniyan","phone":"9342242802","email":"sivamuthu@2021@gmail.com"}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'SC-v4m8f', 'Little Hands Team', 'Tejashree',
  '[{"name":"Tejashree","phone":"8106872520","email":""}]'::jsonb, 1, '{"team_id":"SC-v4m8f","team_name":"Little Hands Team","leader_id":"Tejashree","member_count":1,"members":[{"name":"Tejashree","phone":"8106872520","email":""}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'sc-v80p8o', 'SSGhealthcare pvt ltd Team', 'Vedhavarshan S',
  '[{"name":"Vedhavarshan S","phone":"9361579843","email":"Did not answer"}]'::jsonb, 1, '{"team_id":"sc-v80p8o","team_name":"SSGhealthcare pvt ltd Team","leader_id":"Vedhavarshan S","member_count":1,"members":[{"name":"Vedhavarshan S","phone":"9361579843","email":"Did not answer"}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'SC-vm5wp7', 'EternalEnergy Team', 'Sandiep Lakshman',
  '[{"name":"Sandiep Lakshman","phone":"9944039984","email":"sandiepbal@gmail.com"}]'::jsonb, 1, '{"team_id":"SC-vm5wp7","team_name":"EternalEnergy Team","leader_id":"Sandiep Lakshman","member_count":1,"members":[{"name":"Sandiep Lakshman","phone":"9944039984","email":"sandiepbal@gmail.com"}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'SC-vnqnnm', 'Orion AI Team', 'Priya Roshni A',
  '[{"name":"Priya Roshni A","phone":"9363197584","email":"sarvani.k1234582002@gmail.com"}]'::jsonb, 1, '{"team_id":"SC-vnqnnm","team_name":"Orion AI Team","leader_id":"Priya Roshni A","member_count":1,"members":[{"name":"Priya Roshni A","phone":"9363197584","email":"sarvani.k1234582002@gmail.com"}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'SC-Votrgd', 'FITNGRO Team', 'Santhoshkumar  P',
  '[{"name":"Santhoshkumar  P","phone":"9843930292","email":"santhoshpalanisamy292@gmail.com"}]'::jsonb, 1, '{"team_id":"SC-Votrgd","team_name":"FITNGRO Team","leader_id":"Santhoshkumar  P","member_count":1,"members":[{"name":"Santhoshkumar  P","phone":"9843930292","email":"santhoshpalanisamy292@gmail.com"}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'SC-wv04l9', 'APIDS Team', 'Vignesh S',
  '[{"name":"Vignesh S","phone":"7358254947","email":"vnsarans@gmail.com"}]'::jsonb, 1, '{"team_id":"SC-wv04l9","team_name":"APIDS Team","leader_id":"Vignesh S","member_count":1,"members":[{"name":"Vignesh S","phone":"7358254947","email":"vnsarans@gmail.com"}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'SC-y4ea0v', 'Hyrowah Team', 'Roshan',
  '[{"name":"Roshan","phone":"8754864334","email":"22ad30@kcgcollege.com"}]'::jsonb, 2, '{"team_id":"SC-y4ea0v","team_name":"Hyrowah Team","leader_id":"Roshan","member_count":2,"members":[{"name":"Roshan","phone":"8754864334","email":"22ad30@kcgcollege.com"}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'GP-zvvwzi', 'UPI.Direct Team', 'Ganesh Kumar P',
  '[{"name":"Ganesh Kumar P","phone":"9791638370","email":"ganesh23508@gmail.com"}]'::jsonb, 1, '{"team_id":"GP-zvvwzi","team_name":"UPI.Direct Team","leader_id":"Ganesh Kumar P","member_count":1,"members":[{"name":"Ganesh Kumar P","phone":"9791638370","email":"ganesh23508@gmail.com"}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'SC-596dld', 'Nova Bottles Team', 'Aruldha Raja Aiswarya Ca',
  '[{"name":"Aruldha Raja Aiswarya Ca","phone":"9791896178","email":"arulchakrawarthi@gmail.com"}]'::jsonb, 2, '{"team_id":"SC-596dld","team_name":"Nova Bottles Team","leader_id":"Aruldha Raja Aiswarya Ca","member_count":2,"members":[{"name":"Aruldha Raja Aiswarya Ca","phone":"9791896178","email":"arulchakrawarthi@gmail.com"}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'SC-yd0hxd', 'Health-Tech Team', 'Parthsarathi',
  '[{"name":"Parthsarathi","phone":"8610254655","email":""}]'::jsonb, 1, '{"team_id":"SC-yd0hxd","team_name":"Health-Tech Team","leader_id":"Parthsarathi","member_count":1,"members":[{"name":"Parthsarathi","phone":"8610254655","email":""}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'SC-8bhnkk', 'praviot Team', 'Praveen B B',
  '[{"name":"Praveen B B","phone":"9600447671","email":"praveenbb676@gmail.com"}]'::jsonb, 2, '{"team_id":"SC-8bhnkk","team_name":"praviot Team","leader_id":"Praveen B B","member_count":2,"members":[{"name":"Praveen B B","phone":"9600447671","email":"praveenbb676@gmail.com"}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'SC(BT)-36X8Y', 'EcoShieldSPF Team', 'Keerthana',
  '[{"name":"Keerthana","phone":"8122302503","email":"keerthana221712@gmail.com"}]'::jsonb, 1, '{"team_id":"SC(BT)-36X8Y","team_name":"EcoShieldSPF Team","leader_id":"Keerthana","member_count":1,"members":[{"name":"Keerthana","phone":"8122302503","email":"keerthana221712@gmail.com"}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'SC(BT)-ey4m7', 'Med Tech Team', 'Niranjan S',
  '[{"name":"Niranjan S","phone":"8825629722","email":""}]'::jsonb, 1, '{"team_id":"SC(BT)-ey4m7","team_name":"Med Tech Team","leader_id":"Niranjan S","member_count":1,"members":[{"name":"Niranjan S","phone":"8825629722","email":""}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'SC(BT)-fFRV5', 'Diagnobee Team', 'Faheera Umu Salma',
  '[{"name":"Faheera Umu Salma","phone":"8681879364","email":"Fahi1709@gmail.com"}]'::jsonb, 1, '{"team_id":"SC(BT)-fFRV5","team_name":"Diagnobee Team","leader_id":"Faheera Umu Salma","member_count":1,"members":[{"name":"Faheera Umu Salma","phone":"8681879364","email":"Fahi1709@gmail.com"}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'SC(BT)-yKeCu', '(from CED sheet) Team', 'Karthik B',
  '[{"name":"Karthik B","phone":"","email":"karthikb070605@gmail.com"}]'::jsonb, 1, '{"team_id":"SC(BT)-yKeCu","team_name":"(from CED sheet) Team","leader_id":"Karthik B","member_count":1,"members":[{"name":"Karthik B","phone":"","email":"karthikb070605@gmail.com"}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'SS-6h7rb', 'Eclolin Ventures Team', 'Liya Therese A J',
  '[{"name":"Liya Therese A J","phone":"9626316318","email":""}]'::jsonb, 1, '{"team_id":"SS-6h7rb","team_name":"Eclolin Ventures Team","leader_id":"Liya Therese A J","member_count":1,"members":[{"name":"Liya Therese A J","phone":"9626316318","email":""}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'SS-gxk3kp', 'Jefey Composites Team', 'Santhoshjeferson',
  '[{"name":"Santhoshjeferson","phone":"8903672237","email":"santhoshjeferson@gmail.com"}]'::jsonb, 1, '{"team_id":"SS-gxk3kp","team_name":"Jefey Composites Team","leader_id":"Santhoshjeferson","member_count":1,"members":[{"name":"Santhoshjeferson","phone":"8903672237","email":"santhoshjeferson@gmail.com"}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'CEDAU1-05', 'CARBONERGY CONSULTANCY Team', 'Ezhilarasan M  (2024-25)',
  '[{"name":"Ezhilarasan M  (2024-25)","phone":"7904236600","email":""}]'::jsonb, 1, '{"team_id":"CEDAU1-05","team_name":"CARBONERGY CONSULTANCY Team","leader_id":"Ezhilarasan M  (2024-25)","member_count":1,"members":[{"name":"Ezhilarasan M  (2024-25)","phone":"7904236600","email":""}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'TNS-288', 'Orbiscan Team', 'Ummul Fayiza',
  '[{"name":"Ummul Fayiza","phone":"9994608057","email":"xihg06ummulfayiza@gmail.com"}]'::jsonb, 1, '{"team_id":"TNS-288","team_name":"Orbiscan Team","leader_id":"Ummul Fayiza","member_count":1,"members":[{"name":"Ummul Fayiza","phone":"9994608057","email":"xihg06ummulfayiza@gmail.com"}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'TNS-95', 'Cyclebees Team', 'Guru moothy Subburaj',
  '[{"name":"Guru moothy Subburaj","phone":"9597312212","email":"mail@cyclebees.in"}]'::jsonb, 1, '{"team_id":"TNS-95","team_name":"Cyclebees Team","leader_id":"Guru moothy Subburaj","member_count":1,"members":[{"name":"Guru moothy Subburaj","phone":"9597312212","email":"mail@cyclebees.in"}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;
INSERT INTO public.ivp_teams (team_id, team_name, leader_id, members, member_count, raw_data)
VALUES (
  'PX-5lg1jf', 'Enviro-Tech Team', 'Harsh Chordia (2024-25)',
  '[{"name":"Harsh Chordia (2024-25)","phone":"9841454141","email":""}]'::jsonb, 1, '{"team_id":"PX-5lg1jf","team_name":"Enviro-Tech Team","leader_id":"Harsh Chordia (2024-25)","member_count":1,"members":[{"name":"Harsh Chordia (2024-25)","phone":"9841454141","email":""}]}'::jsonb
) ON CONFLICT (team_id) DO UPDATE SET
  team_name = EXCLUDED.team_name, leader_id = EXCLUDED.leader_id, members = EXCLUDED.members, member_count = EXCLUDED.member_count;

-- 4. SEED ivp_notifications (14 Broadcast Bulletins & Alerts)
INSERT INTO public.ivp_notifications (notif_id, text, link, read, created_at, link_page, kind, raw_data)
VALUES (
  'NOTIF-1792234620814-70', 'Please submit your Google Drive / OneDrive links for your Consent Letter, Budget Template, and MSME Certificate in your Documents tab to proceed to the next stage.', '#myDocuments', false, 1792234620814, 'myDocuments', 'warning', '{"link":{"page":"myDocuments"},"read":false,"text":"Please submit your Google Drive / OneDrive links for your Consent Letter, Budget Template, and MSME Certificate in your Documents tab to proceed to the next stage.","type":"warning","title":"Action Required: Upload Your Document Drive Links","readBy":[],"sender":"CED Administration","notifId":"NOTIF-1792234620814-70","createdAt":1792234620814,"targetType":"stage","targetValue":"ced_evaluation"}'::jsonb
) ON CONFLICT (notif_id) DO UPDATE SET text = EXCLUDED.text, read = EXCLUDED.read;
INSERT INTO public.ivp_notifications (notif_id, text, link, read, created_at, link_page, kind, raw_data)
VALUES (
  'NOTIF-010', 'Great news! You cleared CED Evaluation Round 1. Round 2 (Sakthivel S) is now open.', '#myApplication', false, 1791802781129, 'myApplication', 'info', '{"kind":"info","link":{"page":"myApplication"},"read":false,"text":"Great news! You cleared CED Evaluation Round 1. Round 2 (Sakthivel S) is now open.","appId":null,"batch":null,"docName":null,"notifId":"NOTIF-010","audience":"system","createdAt":1791802781129,"fromAdmin":false}'::jsonb
) ON CONFLICT (notif_id) DO UPDATE SET text = EXCLUDED.text, read = EXCLUDED.read;
INSERT INTO public.ivp_notifications (notif_id, text, link, read, created_at, link_page, kind, raw_data)
VALUES (
  'NOTIF-012', 'Welcome Test Founder 2026! Your Grant application GRT-2026-27-185 has been created.', '', true, 1791455423020, '', 'info', '{"read":true,"text":"Welcome Test Founder 2026! Your Grant application GRT-2026-27-185 has been created.","notifId":"NOTIF-012","createdAt":1791455423020}'::jsonb
) ON CONFLICT (notif_id) DO UPDATE SET text = EXCLUDED.text, read = EXCLUDED.read;
INSERT INTO public.ivp_notifications (notif_id, text, link, read, created_at, link_page, kind, raw_data)
VALUES (
  'NOTIF-011', 'Welcome Sharan Test Founder! Your Grant application GRT-2026-27-184 has been created.', '', true, 1791448114687, '', 'info', '{"read":true,"text":"Welcome Sharan Test Founder! Your Grant application GRT-2026-27-184 has been created.","notifId":"NOTIF-011","createdAt":1791448114687}'::jsonb
) ON CONFLICT (notif_id) DO UPDATE SET text = EXCLUDED.text, read = EXCLUDED.read;
INSERT INTO public.ivp_notifications (notif_id, text, link, read, created_at, link_page, kind, raw_data)
VALUES (
  'NOTIF-010', 'Welcome Sharan Test Founder! Your Grant application GRT-2026-27-183 has been created.', '', true, 1791446936005, '', 'info', '{"read":true,"text":"Welcome Sharan Test Founder! Your Grant application GRT-2026-27-183 has been created.","notifId":"NOTIF-010","createdAt":1791446936005}'::jsonb
) ON CONFLICT (notif_id) DO UPDATE SET text = EXCLUDED.text, read = EXCLUDED.read;
INSERT INTO public.ivp_notifications (notif_id, text, link, read, created_at, link_page, kind, raw_data)
VALUES (
  'NOTIF-009', 'Great news! You cleared CED Evaluation Round 1. Round 2 (Sakthivel S) is now open.', '#myApplication', true, 1791263336580, 'myApplication', 'info', '{"kind":"info","link":{"page":"myApplication"},"read":true,"text":"Great news! You cleared CED Evaluation Round 1. Round 2 (Sakthivel S) is now open.","appId":null,"batch":null,"docName":null,"notifId":"NOTIF-009","audience":"system","createdAt":1791263336580,"fromAdmin":false}'::jsonb
) ON CONFLICT (notif_id) DO UPDATE SET text = EXCLUDED.text, read = EXCLUDED.read;
INSERT INTO public.ivp_notifications (notif_id, text, link, read, created_at, link_page, kind, raw_data)
VALUES (
  'NOTIF-008', 'Bootcamp marked attended. Next: complete Data Collection (consent letter + funding template).', '#myApplication', true, 1791263127459, 'myApplication', 'info', '{"kind":"info","link":{"page":"myApplication"},"read":true,"text":"Bootcamp marked attended. Next: complete Data Collection (consent letter + funding template).","appId":null,"batch":null,"docName":null,"notifId":"NOTIF-008","audience":"system","createdAt":1791263127459,"fromAdmin":false}'::jsonb
) ON CONFLICT (notif_id) DO UPDATE SET text = EXCLUDED.text, read = EXCLUDED.read;
INSERT INTO public.ivp_notifications (notif_id, text, link, read, created_at, link_page, kind, raw_data)
VALUES (
  'NOTIF-007', 'Your Grant programme of ₹10 has been sanctioned. Funds release in 3 phases.', '#myApplication', true, 1791192952557, 'myApplication', 'info', '{"kind":"info","link":{"page":"myApplication"},"read":true,"text":"Your Grant programme of ₹10 has been sanctioned. Funds release in 3 phases.","appId":null,"batch":null,"docName":null,"notifId":"NOTIF-007","audience":"system","createdAt":1791192952557,"fromAdmin":false}'::jsonb
) ON CONFLICT (notif_id) DO UPDATE SET text = EXCLUDED.text, read = EXCLUDED.read;
INSERT INTO public.ivp_notifications (notif_id, text, link, read, created_at, link_page, kind, raw_data)
VALUES (
  'NOTIF-006', 'Grant Review has APPROVED your application! Your ₹3 lakh grant will be released in 3 phases.', '#myApplication', true, 1791192929203, 'myApplication', 'info', '{"kind":"info","link":{"page":"myApplication"},"read":true,"text":"Grant Review has APPROVED your application! Your ₹3 lakh grant will be released in 3 phases.","appId":null,"batch":null,"docName":null,"notifId":"NOTIF-006","audience":"system","createdAt":1791192929203,"fromAdmin":false}'::jsonb
) ON CONFLICT (notif_id) DO UPDATE SET text = EXCLUDED.text, read = EXCLUDED.read;
INSERT INTO public.ivp_notifications (notif_id, text, link, read, created_at, link_page, kind, raw_data)
VALUES (
  'NOTIF-005', 'Your application has been submitted for Grant Review.', '#myApplication', true, 1791192872715, 'myApplication', 'info', '{"kind":"info","link":{"page":"myApplication"},"read":true,"text":"Your application has been submitted for Grant Review.","appId":null,"batch":null,"docName":null,"notifId":"NOTIF-005","audience":"system","createdAt":1791192872715,"fromAdmin":false}'::jsonb
) ON CONFLICT (notif_id) DO UPDATE SET text = EXCLUDED.text, read = EXCLUDED.read;
INSERT INTO public.ivp_notifications (notif_id, text, link, read, created_at, link_page, kind, raw_data)
VALUES (
  'NOTIF-004', 'Congratulations! CED has selected you for Grant Review funding consideration.', '#myApplication', true, 1791192867547, 'myApplication', 'info', '{"kind":"info","link":{"page":"myApplication"},"read":true,"text":"Congratulations! CED has selected you for Grant Review funding consideration.","appId":null,"batch":null,"docName":null,"notifId":"NOTIF-004","audience":"system","createdAt":1791192867547,"fromAdmin":false}'::jsonb
) ON CONFLICT (notif_id) DO UPDATE SET text = EXCLUDED.text, read = EXCLUDED.read;
INSERT INTO public.ivp_notifications (notif_id, text, link, read, created_at, link_page, kind, raw_data)
VALUES (
  'NOTIF-003', 'Round 2 was cleared without a scoring round.', '#myApplication', true, 1791192786805, 'myApplication', 'info', '{"kind":"info","link":{"page":"myApplication"},"read":true,"text":"Round 2 was cleared without a scoring round.","appId":null,"batch":null,"docName":null,"notifId":"NOTIF-003","audience":"system","createdAt":1791192786805,"fromAdmin":false}'::jsonb
) ON CONFLICT (notif_id) DO UPDATE SET text = EXCLUDED.text, read = EXCLUDED.read;
INSERT INTO public.ivp_notifications (notif_id, text, link, read, created_at, link_page, kind, raw_data)
VALUES (
  'NOTIF-002', 'Round 1 was cleared without a scoring round.', '#myApplication', true, 1791192778042, 'myApplication', 'info', '{"kind":"info","link":{"page":"myApplication"},"read":true,"text":"Round 1 was cleared without a scoring round.","appId":null,"batch":null,"docName":null,"notifId":"NOTIF-002","audience":"system","createdAt":1791192778042,"fromAdmin":false}'::jsonb
) ON CONFLICT (notif_id) DO UPDATE SET text = EXCLUDED.text, read = EXCLUDED.read;
INSERT INTO public.ivp_notifications (notif_id, text, link, read, created_at, link_page, kind, raw_data)
VALUES (
  'NOTIF-001', 'Round 1 attempt recorded. Please prepare and re-attempt Round 1. See your improvement graph.', '#myApplication', true, 1791187737273, 'myApplication', 'info', '{"kind":"info","link":{"page":"myApplication"},"read":true,"text":"Round 1 attempt recorded. Please prepare and re-attempt Round 1. See your improvement graph.","appId":null,"batch":null,"docName":null,"notifId":"NOTIF-001","audience":"system","createdAt":1791187737273,"fromAdmin":false}'::jsonb
) ON CONFLICT (notif_id) DO UPDATE SET text = EXCLUDED.text, read = EXCLUDED.read;

-- 5. SEED ivp_messages (Portal Announcements)
INSERT INTO public.ivp_messages (msg_id, title, body, created_by, created_at, active, audience, tone, raw_data)
VALUES (
  'MSG-001', 'Welcome to CED Grant Management Portal', 'Welcome student founders and evaluators to the Innovation Voucher Programme (IVP) portal. Complete your profile and submit your documents to proceed with grant evaluation.', 'CED Admin',
  1793182288012, true, 'all', 'info', '{"msg_id":"MSG-001","title":"Welcome to CED Grant Management Portal","body":"Welcome student founders and evaluators to the Innovation Voucher Programme (IVP) portal. Complete your profile and submit your documents to proceed with grant evaluation.","created_by":"CED Admin","audience":"all","tone":"info"}'::jsonb
) ON CONFLICT (msg_id) DO UPDATE SET title = EXCLUDED.title, body = EXCLUDED.body;
INSERT INTO public.ivp_messages (msg_id, title, body, created_by, created_at, active, audience, tone, raw_data)
VALUES (
  'MSG-002', 'Document & Pitch Deck Submission', 'Please attach your Presentation Pitch Deck, College Consent Letter, and Budget Template directly in your Documents tab.', 'CED Programme Office',
  1793182288012, true, 'all', 'warning', '{"msg_id":"MSG-002","title":"Document & Pitch Deck Submission","body":"Please attach your Presentation Pitch Deck, College Consent Letter, and Budget Template directly in your Documents tab.","created_by":"CED Programme Office","audience":"all","tone":"warning"}'::jsonb
) ON CONFLICT (msg_id) DO UPDATE SET title = EXCLUDED.title, body = EXCLUDED.body;
INSERT INTO public.ivp_messages (msg_id, title, body, created_by, created_at, active, audience, tone, raw_data)
VALUES (
  'MSG-003', 'Reviewer Evaluation Schedules', 'Round 1 technical screening with Arun Kumar R and Round 2 with Sakthivel S are now active for Batch 2026-27.', 'CED Director',
  1793182288012, true, 'all', 'success', '{"msg_id":"MSG-003","title":"Reviewer Evaluation Schedules","body":"Round 1 technical screening with Arun Kumar R and Round 2 with Sakthivel S are now active for Batch 2026-27.","created_by":"CED Director","audience":"all","tone":"success"}'::jsonb
) ON CONFLICT (msg_id) DO UPDATE SET title = EXCLUDED.title, body = EXCLUDED.body;

-- 6. SEED ivp_reviewer_slots (Evaluation Interview Slots)
INSERT INTO public.ivp_reviewer_slots (slot_id, reviewer_id, round, date, time, status, raw_data)
VALUES (
  'SLOT-001', 'REV-01', 1, '2026-11-02', '10:00 AM - 10:30 AM',
  'available', '{"slot_id":"SLOT-001","reviewer_id":"REV-01","round":1,"date":"2026-11-02","time":"10:00 AM - 10:30 AM","status":"available"}'::jsonb
) ON CONFLICT (slot_id) DO UPDATE SET date = EXCLUDED.date, time = EXCLUDED.time, status = EXCLUDED.status;
INSERT INTO public.ivp_reviewer_slots (slot_id, reviewer_id, round, date, time, status, raw_data)
VALUES (
  'SLOT-002', 'REV-01', 1, '2026-11-02', '11:00 AM - 11:30 AM',
  'available', '{"slot_id":"SLOT-002","reviewer_id":"REV-01","round":1,"date":"2026-11-02","time":"11:00 AM - 11:30 AM","status":"available"}'::jsonb
) ON CONFLICT (slot_id) DO UPDATE SET date = EXCLUDED.date, time = EXCLUDED.time, status = EXCLUDED.status;
INSERT INTO public.ivp_reviewer_slots (slot_id, reviewer_id, round, date, time, status, raw_data)
VALUES (
  'SLOT-003', 'REV-01', 1, '2026-11-03', '02:00 PM - 02:30 PM',
  'available', '{"slot_id":"SLOT-003","reviewer_id":"REV-01","round":1,"date":"2026-11-03","time":"02:00 PM - 02:30 PM","status":"available"}'::jsonb
) ON CONFLICT (slot_id) DO UPDATE SET date = EXCLUDED.date, time = EXCLUDED.time, status = EXCLUDED.status;
INSERT INTO public.ivp_reviewer_slots (slot_id, reviewer_id, round, date, time, status, raw_data)
VALUES (
  'SLOT-004', 'REV-02', 2, '2026-11-04', '10:00 AM - 10:30 AM',
  'available', '{"slot_id":"SLOT-004","reviewer_id":"REV-02","round":2,"date":"2026-11-04","time":"10:00 AM - 10:30 AM","status":"available"}'::jsonb
) ON CONFLICT (slot_id) DO UPDATE SET date = EXCLUDED.date, time = EXCLUDED.time, status = EXCLUDED.status;
INSERT INTO public.ivp_reviewer_slots (slot_id, reviewer_id, round, date, time, status, raw_data)
VALUES (
  'SLOT-005', 'REV-02', 2, '2026-11-04', '11:30 AM - 12:00 PM',
  'available', '{"slot_id":"SLOT-005","reviewer_id":"REV-02","round":2,"date":"2026-11-04","time":"11:30 AM - 12:00 PM","status":"available"}'::jsonb
) ON CONFLICT (slot_id) DO UPDATE SET date = EXCLUDED.date, time = EXCLUDED.time, status = EXCLUDED.status;
INSERT INTO public.ivp_reviewer_slots (slot_id, reviewer_id, round, date, time, status, raw_data)
VALUES (
  'SLOT-006', 'REV-02', 2, '2026-11-05', '03:00 PM - 03:30 PM',
  'available', '{"slot_id":"SLOT-006","reviewer_id":"REV-02","round":2,"date":"2026-11-05","time":"03:00 PM - 03:30 PM","status":"available"}'::jsonb
) ON CONFLICT (slot_id) DO UPDATE SET date = EXCLUDED.date, time = EXCLUDED.time, status = EXCLUDED.status;

-- 7. SEED ivp_meta (System Metadata & Configuration)
INSERT INTO public.ivp_meta (id, org_name, batches, current_batch, round1_criteria, round2_gates, created_at)
VALUES (
  1,
  'CED GRANT',
  '["2024-25","2025-26","2026-27"]'::jsonb,
  '2026-27',
  '[]'::jsonb,
  '[]'::jsonb,
  1793182288012
) ON CONFLICT (id) DO UPDATE SET
  org_name = EXCLUDED.org_name,
  batches = EXCLUDED.batches,
  current_batch = EXCLUDED.current_batch;
