-- =============================================================================
-- Traffic Rakshak — Starter Seed Data for Supabase
-- Run AFTER schema.sql
-- =============================================================================

insert into public.videos (title, category, duration, author, is_3d, is_featured, video_url, thumbnail_url, description)
values
  ('Golden Rules of Indian Highways (3D Animated)', 'Latest Updates', '06:42', 'Traffic Rakshak Academy', true, true, 'https://www.youtube.com/embed/dQw4w9WgXcQ', 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=900&q=80', 'Lane discipline, overtaking signals, blind spot awareness, and expressway speed limits.'),
  ('Good Samaritan Law & Golden Hour First Aid', 'Emergency', '07:10', 'Traffic Rakshak Medical', true, true, 'https://www.w3schools.com/html/mov_bbb.mp4', 'https://images.unsplash.com/photo-1587745416684-47953f16f02f?auto=format&fit=crop&w=900&q=80', 'Supreme Court Good Samaritan Law protections and Golden Hour aid.')
on conflict do nothing;

insert into public.notices (notice_type, state, location, severity, title, summary, safety_lesson, animation_type)
values
  ('case-study', 'Uttar Pradesh', 'Yamuna Expressway, Mathura', 'Critical', 'Winter Fog Multi-Vehicle Pileup', 'Zero-visibility fog caused a chain collision due to moving hazard lights and high speed.', 'Keep speed under 40 km/h in fog, use low beam + fog lamps.', 'fog-collision'),
  ('awareness', 'All India', 'National Road Safety Month', 'Info', 'Free Helmet Awareness & PUC Check Drive', 'RTOs conducting free road safety workshops and helmet checks.', 'Always wear ISI-certified helmets even on short trips.', 'helmet-shield')
on conflict do nothing;

insert into public.offline_maps (state_code, state_name, pack_size_mb, highways, cities)
values
  ('UP', 'Uttar Pradesh', 42, '["NH-19","Yamuna Exp","Purvanchal Exp","NH-27"]'::jsonb, '["Lucknow","Varanasi","Mirzapur","Prayagraj","Kanpur","Agra","Noida"]'::jsonb),
  ('MH', 'Maharashtra', 48, '["Mumbai-Pune Exp","Samruddhi Mahamarg","NH-48"]'::jsonb, '["Mumbai","Pune","Nagpur","Nashik","Aurangabad"]'::jsonb),
  ('DL', 'Delhi NCR', 18, '["Ring Road","NH-44","DND Flyway","Dwarka Exp"]'::jsonb, '["New Delhi","Noida","Gurugram","Ghaziabad","Faridabad"]'::jsonb)
on conflict (state_code) do nothing;

-- Promote your admin account after signing up in Supabase Auth:
-- update public.profiles set role = 'admin' where email = 'admin@traffic.in';
