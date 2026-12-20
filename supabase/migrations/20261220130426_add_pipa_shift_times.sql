alter table public.pipa_shifts
  add column start_time time without time zone,
  add column end_time time without time zone,
  add constraint pipa_shifts_time_duration_check check (
    (start_time is null and end_time is null)
    or (
      start_time is not null and end_time is not null
      and start_time < time '24:00' and end_time < time '24:00'
      and start_time <> end_time
      and extract(second from start_time) = 0
      and extract(second from end_time) = 0
      and minutes_worked = extract(epoch from (end_time - start_time)) / 60
        + case when end_time < start_time then 1440 else 0 end
    )
  );
