-- Α to Ω — participants' notebooks.
-- Run once in Supabase: SQL Editor > New query > paste > Run.
--
-- One row per element of a notebook ("reponses:3", "journal:<id>",
-- "coches:2026-12-02", "bilans:initial"…), so two devices can edit
-- different parts without overwriting each other.

create table if not exists public.carnet (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  cle text not null check (char_length(cle) between 1 and 120),
  valeur jsonb not null,
  maj timestamptz not null default now(),
  primary key (user_id, cle)
);

-- Row Level Security: a participant can only ever read or change her own
-- rows. Nobody else can, including the admin of the content.
alter table public.carnet enable row level security;

drop policy if exists "carnet: lire le sien" on public.carnet;
create policy "carnet: lire le sien" on public.carnet
  for select to authenticated using ((select auth.uid()) = user_id);

drop policy if exists "carnet: ajouter au sien" on public.carnet;
create policy "carnet: ajouter au sien" on public.carnet
  for insert to authenticated with check ((select auth.uid()) = user_id);

drop policy if exists "carnet: modifier le sien" on public.carnet;
create policy "carnet: modifier le sien" on public.carnet
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

drop policy if exists "carnet: supprimer du sien" on public.carnet;
create policy "carnet: supprimer du sien" on public.carnet
  for delete to authenticated using ((select auth.uid()) = user_id);

-- Visitors without an account get nothing. Signed-in participants may use
-- the table (recent Supabase projects no longer grant this by default);
-- the policies above still limit each of them to her own rows.
revoke all on public.carnet from anon;
grant select, insert, update, delete on public.carnet to authenticated;

-- Lets a participant delete her own account. Her notebook rows go with it
-- (on delete cascade). Runs with the rights of its owner, but only ever
-- touches the caller's own id.
create or replace function public.supprimer_mon_compte()
returns void
language sql
security definer
set search_path = ''
as $$
  delete from auth.users where id = auth.uid();
$$;

revoke all on function public.supprimer_mon_compte() from public, anon;
grant execute on function public.supprimer_mon_compte() to authenticated;
