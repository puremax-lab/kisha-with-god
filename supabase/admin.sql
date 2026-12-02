-- Α to Ω — the content of the days, written by Kisha in her admin space.
-- Run once in Supabase (SQL Editor), after schema.sql.

-- Who may write the content. Filled by hand, never from the site:
--   insert into public.admins (user_id)
--   select id from auth.users where email = 'her-address@example.com';
create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade
);
alter table public.admins enable row level security;
-- No policy: nobody can read or change this table through the API.
revoke all on public.admins from anon, authenticated;

-- True when the person calling is an admin. Runs as its owner so it can
-- read the admins table, and only ever answers about the caller.
create or replace function public.est_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;
revoke all on function public.est_admin() from public;
grant execute on function public.est_admin() to anon, authenticated;

-- One row per day written by Kisha. A day without a row, or not published,
-- keeps the starter content shipped with the site.
create table if not exists public.jours (
  programme text not null default 'decembre-2026' check (char_length(programme) between 1 and 60),
  numero int not null check (numero between 1 and 31),
  pilier text not null check (char_length(pilier) between 1 and 80),
  titre text not null check (char_length(titre) between 1 and 160),
  passage text not null default '' check (char_length(passage) <= 300),
  questions jsonb not null default '[]'::jsonb
    check (jsonb_typeof(questions) = 'array' and jsonb_array_length(questions) <= 20),
  action text not null default '' check (char_length(action) <= 1000),
  priere text not null default '' check (char_length(priere) <= 1000),
  soir text not null default '' check (char_length(soir) <= 1000),
  publie boolean not null default false,
  maj timestamptz not null default now(),
  primary key (programme, numero)
);
alter table public.jours enable row level security;

drop policy if exists "jours: lire les jours publiés" on public.jours;
create policy "jours: lire les jours publiés" on public.jours
  for select to anon, authenticated using (publie or (select public.est_admin()));

drop policy if exists "jours: l'admin ajoute" on public.jours;
create policy "jours: l'admin ajoute" on public.jours
  for insert to authenticated with check ((select public.est_admin()));

drop policy if exists "jours: l'admin modifie" on public.jours;
create policy "jours: l'admin modifie" on public.jours
  for update to authenticated using ((select public.est_admin())) with check ((select public.est_admin()));

drop policy if exists "jours: l'admin supprime" on public.jours;
create policy "jours: l'admin supprime" on public.jours
  for delete to authenticated using ((select public.est_admin()));

grant select on public.jours to anon, authenticated;
grant insert, update, delete on public.jours to authenticated;
