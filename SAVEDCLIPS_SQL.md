# Saved Clips — Supabase SQL

Run this in your **Supabase SQL Editor** (Dashboard → SQL Editor → New Query).

```sql
-- Create saved_clips table
create table public.saved_clips (
  id          uuid        default gen_random_uuid() primary key,
  user_id     uuid        references auth.users(id) on delete cascade not null,
  video_id    text        not null,
  title       text        not null,
  channel     text        default '',
  thumbnail   text        default '',
  duration    text        default 'PT0S',
  views       bigint      default 0,
  definition  text        default 'sd',
  platform    text        default 'YouTube',
  embed_url   text        default '',
  saved_at    timestamptz default now() not null,

  -- Prevent duplicate saves per user
  unique (user_id, video_id)
);

-- Enable Row Level Security
alter table public.saved_clips enable row level security;

-- Users can read their own saved clips
create policy "Users can view own saved clips"
  on public.saved_clips
  for select using (auth.uid() = user_id);

-- Users can save clips
create policy "Users can save clips"
  on public.saved_clips
  for insert with check (auth.uid() = user_id);

-- Users can remove their own saved clips
create policy "Users can remove saved clips"
  on public.saved_clips
  for delete using (auth.uid() = user_id);
```
