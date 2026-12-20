create table public.pipa_shifts (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  work_date date not null,
  minutes_worked integer not null check (minutes_worked between 1 and 1440),
  primary key (user_id, work_date)
);

alter table public.pipa_shifts enable row level security;

revoke all on public.pipa_shifts from anon, authenticated;
grant select, insert, update, delete on public.pipa_shifts to authenticated;

create policy "Users manage their own work shifts" on public.pipa_shifts
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
