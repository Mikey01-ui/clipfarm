# Supabase Setup — clipfarm.ai

## Step 1: Create Project
1. Go to https://supabase.com
2. Create new project
3. Name it: clipfarm-ai
4. Save your database password
5. Select region closest to you

## Step 2: Get Credentials
From Project Settings > API:
- Copy: Project URL
- Copy: anon/public key
- Copy: service_role key (keep secret)

## Step 3: Enable Auth
From Authentication > Providers:
- Enable Email provider
- Disable email confirmations 
  (for development — re-enable 
  before production)

## Step 4: Run SQL
Go to SQL Editor and run this:
```sql
-- Profiles table
create table public.profiles (
  id uuid references auth.users 
    on delete cascade not null 
    primary key,
  name text not null,
  email text not null,
  role text not null 
    default 'editor',
  status text not null 
    default 'pending',
  edit_type text,
  platforms text[],
  reason text,
  created_at timestamp with time zone 
    default timezone('utc', now())
);

-- Enable RLS
alter table public.profiles 
  enable row level security;

-- Policies
create policy "Users can view 
  own profile"
  on public.profiles
  for select using (
    auth.uid() = id
  );

create policy "Users can update 
  own profile"
  on public.profiles
  for update using (
    auth.uid() = id
  );

create policy "Admins can view 
  all profiles"
  on public.profiles
  for select using (
    exists (
      select 1 from public.profiles
      where id = auth.uid()
      and role = 'admin'
    )
  );

create policy "Admins can update 
  all profiles"
  on public.profiles
  for update using (
    exists (
      select 1 from public.profiles
      where id = auth.uid()
      and role = 'admin'
    )
  );

-- Auto-create profile on signup
create or replace function 
  public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (
    id, name, email
  )
  values (
    new.id,
    new.raw_user_meta_data->>'name',
    new.email
  );
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure 
  public.handle_new_user();
```

## Step 5: Create Admin User
After setup, manually run this SQL
replacing values with your own:
```sql
-- First sign up through the app,
-- then run this to make yourself admin:
update public.profiles
set role = 'admin', 
    status = 'approved',
    name = 'CHoso'
where email = 'YOUR_EMAIL_HERE';
```

## Step 6: Add ENV Variables
Create .env in project root:
VITE_SUPABASE_URL=your_project_url
VITE_SUPABASE_ANON_KEY=your_anon_key

Create .env in server/ folder:
SUPABASE_URL=your_project_url
SUPABASE_SERVICE_KEY=your_service_role_key
PORT=3001

Add both .env files to .gitignore
