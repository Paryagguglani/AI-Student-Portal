-- Profiles table: one row per user, keyed to auth.users
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  student_id text,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

drop policy if exists "profiles_select_own" on public.profiles;
drop policy if exists "profiles_insert_own" on public.profiles;
drop policy if exists "profiles_update_own" on public.profiles;
drop policy if exists "profiles_delete_own" on public.profiles;

create policy "profiles_select_own" on public.profiles for select using (auth.uid() = id);
create policy "profiles_insert_own" on public.profiles for insert with check (auth.uid() = id);
create policy "profiles_update_own" on public.profiles for update using (auth.uid() = id);
create policy "profiles_delete_own" on public.profiles for delete using (auth.uid() = id);


-- Assignments table: student-uploaded academic work
create table if not exists public.assignments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  subject text,
  content text not null,
  summary text,
  word_count integer not null default 0,
  status text not null default 'draft',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.assignments enable row level security;

drop policy if exists "assignments_select_own" on public.assignments;
drop policy if exists "assignments_insert_own" on public.assignments;
drop policy if exists "assignments_update_own" on public.assignments;
drop policy if exists "assignments_delete_own" on public.assignments;

create policy "assignments_select_own" on public.assignments for select using (auth.uid() = user_id);
create policy "assignments_insert_own" on public.assignments for insert with check (auth.uid() = user_id);
create policy "assignments_update_own" on public.assignments for update using (auth.uid() = user_id);
create policy "assignments_delete_own" on public.assignments for delete using (auth.uid() = user_id);

create index if not exists assignments_user_id_idx on public.assignments(user_id);
create index if not exists assignments_created_at_idx on public.assignments(created_at desc);


-- Plagiarism checks: persisted similarity comparisons between assignments/texts
create table if not exists public.plagiarism_checks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  assignment_id uuid references public.assignments(id) on delete set null,
  source_label text,
  similarity_score numeric(5,4) not null,
  matched_phrases jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

alter table public.plagiarism_checks enable row level security;

drop policy if exists "plagiarism_select_own" on public.plagiarism_checks;
drop policy if exists "plagiarism_insert_own" on public.plagiarism_checks;
drop policy if exists "plagiarism_delete_own" on public.plagiarism_checks;

create policy "plagiarism_select_own" on public.plagiarism_checks for select using (auth.uid() = user_id);
create policy "plagiarism_insert_own" on public.plagiarism_checks for insert with check (auth.uid() = user_id);
create policy "plagiarism_delete_own" on public.plagiarism_checks for delete using (auth.uid() = user_id);

create index if not exists plagiarism_user_id_idx on public.plagiarism_checks(user_id);


-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, student_id)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', null),
    coalesce(new.raw_user_meta_data ->> 'student_id', null)
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;

create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function public.handle_new_user();
