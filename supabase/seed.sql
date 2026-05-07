-- Seed the Home tab and a couple of starter cards.
-- Run after 0001_init.sql.

insert into tabs (id, name, icon, position, is_pinned)
values ('00000000-0000-0000-0000-000000000001', 'Home', 'home', 0, true)
on conflict do nothing;

insert into cards (tab_id, block_type, position, size, config) values
  ('00000000-0000-0000-0000-000000000001', 'weather',   0, 'md', '{}'::jsonb),
  ('00000000-0000-0000-0000-000000000001', 'task_list', 1, 'lg', '{"owner":"family"}'::jsonb),
  ('00000000-0000-0000-0000-000000000001', 'family_map',2, 'xl', '{}'::jsonb)
on conflict do nothing;
