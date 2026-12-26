-- Kitaab database schema
-- Run this once in the Supabase SQL editor (Dashboard -> SQL -> New query).
-- It creates the tables, row-level security, and an email-link login helper.

-- ===================== Tables =====================

-- Members: one row per signed-in user (id = auth.uid()).
create table if not exists public.members (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null default '',
  joined bigint,
  library text default '',
  created_at timestamptz not null default now()
);

-- Books in the shared pile.
create table if not exists public.books (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  author text default '',
  added_by uuid references auth.users(id) on delete set null,
  at bigint not null default 0,
  created_at timestamptz not null default now()
);

-- Months: the monthly letter (one row per month, id = 'YYYY-MM').
create table if not exists public.months (
  id text primary key,
  title text,
  author text,
  book_id uuid references public.books(id) on delete set null,
  host uuid references auth.users(id) on delete set null,
  when_ts text,
  place text,
  drawn_at bigint,
  updated_at timestamptz not null default now()
);

-- RSVPs: id = '{month}_{uid}'.
create table if not exists public.rsvps (
  id text primary key,
  month text not null,
  uid uuid not null references auth.users(id) on delete cascade,
  status text not null check (status in ('in', 'out')),
  updated_at timestamptz not null default now()
);

-- Votes: id = '{month}_{kind}_{uid}'. Topic is multi-select (choices[]), date is single (choice).
create table if not exists public.votes (
  id text primary key,
  month text not null,
  uid uuid not null references auth.users(id) on delete cascade,
  kind text not null check (kind in ('topic', 'date')),
  choices text[] default '{}',
  choice text,
  updated_at timestamptz not null default now()
);

-- Dishes: what everyone is bringing. id = '{month}_{uid}'.
create table if not exists public.dishes (
  id text primary key,
  month text not null,
  uid uuid not null references auth.users(id) on delete cascade,
  text text default '',
  updated_at timestamptz not null default now()
);

-- Notes: private to the author. Primary key is (month, uid).
create table if not exists public.notes (
  id text not null, -- month key 'YYYY-MM'
  uid uuid not null references auth.users(id) on delete cascade,
  text text default '',
  at bigint,
  primary key (id, uid)
);

-- ===================== Row Level Security =====================

alter table public.members enable row level security;
alter table public.books enable row level security;
alter table public.months enable row level security;
alter table public.rsvps enable row level security;
alter table public.votes enable row level security;
alter table public.dishes enable row level security;
alter table public.notes enable row level security;

-- Members: any signed-in member can read the roster; you manage only your own row.
drop policy if exists "members read" on public.members;
create policy "members read" on public.members for select using (auth.role() = 'authenticated');
drop policy if exists "members insert own" on public.members;
create policy "members insert own" on public.members for insert with check (auth.uid() = id);
drop policy if exists "members update own" on public.members;
create policy "members update own" on public.members for update using (auth.uid() = id) with check (auth.uid() = id);
drop policy if exists "members delete own" on public.members;
create policy "members delete own" on public.members for delete using (auth.uid() = id);

-- Books: read for all, add by anyone, delete your own.
drop policy if exists "books read" on public.books;
create policy "books read" on public.books for select using (auth.role() = 'authenticated');
drop policy if exists "books insert" on public.books;
create policy "books insert" on public.books for insert with check (auth.uid() = added_by);
drop policy if exists "books delete own" on public.books;
create policy "books delete own" on public.books for delete using (auth.uid() = added_by);

-- Months: read and write for any signed-in member (small trusted group).
drop policy if exists "months read" on public.months;
create policy "months read" on public.months for select using (auth.role() = 'authenticated');
drop policy if exists "months insert" on public.months;
create policy "months insert" on public.months for insert with check (auth.role() = 'authenticated');
drop policy if exists "months update" on public.months;
create policy "months update" on public.months for update using (auth.role() = 'authenticated');

-- RSVPs: read all, manage your own.
drop policy if exists "rsvps read" on public.rsvps;
create policy "rsvps read" on public.rsvps for select using (auth.role() = 'authenticated');
drop policy if exists "rsvps insert own" on public.rsvps;
create policy "rsvps insert own" on public.rsvps for insert with check (auth.uid() = uid);
drop policy if exists "rsvps update own" on public.rsvps;
create policy "rsvps update own" on public.rsvps for update using (auth.uid() = uid) with check (auth.uid() = uid);

-- Votes: read all, manage your own.
drop policy if exists "votes read" on public.votes;
create policy "votes read" on public.votes for select using (auth.role() = 'authenticated');
drop policy if exists "votes insert own" on public.votes;
create policy "votes insert own" on public.votes for insert with check (auth.uid() = uid);
drop policy if exists "votes update own" on public.votes;
create policy "votes update own" on public.votes for update using (auth.uid() = uid) with check (auth.uid() = uid);

-- Dishes: read all, manage your own.
drop policy if exists "dishes read" on public.dishes;
create policy "dishes read" on public.dishes for select using (auth.role() = 'authenticated');
drop policy if exists "dishes insert own" on public.dishes;
create policy "dishes insert own" on public.dishes for insert with check (auth.uid() = uid);
drop policy if exists "dishes update own" on public.dishes;
create policy "dishes update own" on public.dishes for update using (auth.uid() = uid) with check (auth.uid() = uid);

-- Notes: ONLY the author can read or write their own notes.
drop policy if exists "notes read own" on public.notes;
create policy "notes read own" on public.notes for select using (auth.uid() = uid);
drop policy if exists "notes insert own" on public.notes;
create policy "notes insert own" on public.notes for insert with check (auth.uid() = uid);
drop policy if exists "notes update own" on public.notes;
create policy "notes update own" on public.notes for update using (auth.uid() = uid) with check (auth.uid() = uid);
drop policy if exists "notes delete own" on public.notes;
create policy "notes delete own" on public.notes for delete using (auth.uid() = uid);

-- ===================== Email-link login =====================
-- Enable the "magic link" / email OTP sign-in flow.
-- (You can also turn this on under Authentication -> Sign In / Up -> Email.)
