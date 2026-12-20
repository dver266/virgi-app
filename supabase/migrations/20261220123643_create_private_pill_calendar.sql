create table public.pill_cycles (
  user_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  start_date date not null
);

create table public.pill_records (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  pill_date date not null,
  status text not null check (status in ('taken', 'missed')),
  primary key (user_id, pill_date)
);

alter table public.pill_cycles enable row level security;
alter table public.pill_records enable row level security;

revoke all on public.pill_cycles, public.pill_records from anon, authenticated;
grant select, insert, update, delete on public.pill_cycles, public.pill_records to authenticated;

create policy "Users manage their own cycle" on public.pill_cycles
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users manage their own records" on public.pill_records
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create function public.import_pill_calendar(cycle_start date, daily_records jsonb)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if cycle_start is not null then
    insert into public.pill_cycles (start_date) values (cycle_start)
      on conflict (user_id) do nothing;
  end if;

  insert into public.pill_records (pill_date, status)
    select key::date, value from jsonb_each_text(daily_records)
    on conflict (user_id, pill_date) do nothing;
end;
$$;

revoke execute on function public.import_pill_calendar(date, jsonb) from public, anon;
grant execute on function public.import_pill_calendar(date, jsonb) to authenticated;
