-- User-owned appearance and navigation preferences; existing profile RLS policies
-- permit a user to update only their own row.
alter table public.profiles
  add column if not exists preferences jsonb not null default '{}'::jsonb;
