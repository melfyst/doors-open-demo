-- Doors Open: database setup.
-- Paste this whole file into Supabase → SQL Editor → New query, then press Run.

-- One row per tap in the report sheet.
create table if not exists public.reports (
  id         uuid primary key default gen_random_uuid(),
  show_id    text not null,                 -- which concert (the demo uses 'demo-show')
  kind       text not null check (kind in ('doors', 'line', 'stage', 'merch')),
  line_id    text check (line_id in ('A', 'B', 'C', 'V')),  -- only for kind = 'line'
  status     text not null check (char_length(status) between 1 and 40),
  device_id  text not null check (char_length(device_id) between 1 and 64), -- anonymous, per phone
  created_at timestamptz not null default now()
);

create index if not exists reports_show_time on public.reports (show_id, created_at);

-- Row Level Security: anyone with the app can read reports and add new ones,
-- but nobody can edit or delete them (there are no update/delete policies).
alter table public.reports enable row level security;

-- Let the app (the "anon" role) use the table at all. New Supabase projects don't grant this
-- automatically. The policies below still limit it to reading and adding.
grant select, insert on public.reports to anon;

drop policy if exists "anyone can read reports" on public.reports;
create policy "anyone can read reports" on public.reports
  for select to anon using (true);

drop policy if exists "anyone can add a report" on public.reports;
create policy "anyone can add a report" on public.reports
  for insert to anon with check (
    (kind = 'line') = (line_id is not null)
  );

-- Send new rows to open apps instantly (Supabase Realtime).
do $$ begin
  alter publication supabase_realtime add table public.reports;
exception when duplicate_object then null;
end $$;

-- To clear the demo board before presenting:
--   delete from public.reports where show_id = 'demo-show';
