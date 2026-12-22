begin;
create table if not exists public.cm_inventario (
 owner uuid primary key default auth.uid() references auth.users(id) on delete cascade,
 revision integer not null default 0,
 inventory jsonb not null default '{"version":1,"items":[]}',
 preferences jsonb not null default '{}',
 inbox jsonb not null default '[]',
 active_project jsonb
);
alter table public.cm_inventario enable row level security;
revoke all on public.cm_inventario from public, anon, authenticated;
grant select,insert,update on public.cm_inventario to authenticated;
drop policy if exists cm_proprietario on public.cm_inventario;
create policy cm_proprietario on public.cm_inventario to authenticated
using (owner = (select auth.uid())) with check (owner = (select auth.uid()));
do $$ begin
 if not exists (select from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='cm_inventario') then
 alter publication supabase_realtime add table public.cm_inventario;
 end if;
end $$;
commit;
