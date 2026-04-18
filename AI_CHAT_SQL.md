# AI Chat Tables — Run in Supabase SQL Editor

```sql
-- AI Chat Sessions
create table public.ai_chats (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users on delete cascade not null,
  title text not null default 'New Chat',
  created_at timestamp with time zone default timezone('utc', now()),
  updated_at timestamp with time zone default timezone('utc', now())
);

-- AI Chat Messages
create table public.ai_messages (
  id uuid default gen_random_uuid() primary key,
  chat_id uuid references public.ai_chats on delete cascade not null,
  role text not null,
  -- 'user' | 'assistant' | 'plan'
  content text not null,
  plan jsonb,
  -- only for role: 'plan'
  created_at timestamp with time zone default timezone('utc', now())
);

-- RLS for ai_chats
alter table public.ai_chats enable row level security;

create policy "Users own chats"
  on public.ai_chats
  for all using (auth.uid() = user_id);

-- RLS for ai_messages
alter table public.ai_messages enable row level security;

create policy "Users own messages"
  on public.ai_messages
  for all using (
    auth.uid() = (
      select user_id from public.ai_chats where id = chat_id
    )
  );
```
