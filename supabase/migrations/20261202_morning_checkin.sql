-- Daily "Good Morning Jesus" check-in and the day's prayer point.
-- Run once after 20261201_prayer_wall.sql: SQL Editor > New query > paste > Run. Safe to run again.
--
-- What is stored for a check-in: a random id for the device, the date, and the device's time zone
-- (for the dot on the morning map). No names, no addresses, no precise location.

create table if not exists pray.points (
  day date primary key,
  point text not null,
  scripture text,
  updated_by uuid,
  updated_at timestamptz not null default now()
);

create table if not exists pray.checkins (
  client_id text not null,
  day date not null,
  tz text not null,
  at timestamptz not null default now(),
  primary key (client_id, day)
);
create index if not exists checkins_at_idx on pray.checkins (at desc);

alter table pray.points enable row level security;
alter table pray.checkins enable row level security;

-- Say good morning. One per device per day. Returns this device's mornings and the altar today.
create or replace function public.good_morning(p_client text, p_day date, p_tz text)
returns table (mornings integer, altar integer)
language plpgsql security definer set search_path = '' as $$
declare
  client text := pray.tidy(p_client, 64);
  zone text := coalesce(nullif(btrim(p_tz), ''), 'Africa/Lagos');
begin
  if client is null then raise exception 'client' using errcode = '22023'; end if;
  if zone !~ '^[A-Za-z]+(/[A-Za-z0-9_+-]+){0,2}$' or length(zone) > 64 then zone := 'Africa/Lagos'; end if;
  -- the device's own date can be up to 14 hours either side of UTC
  if p_day is null or p_day < (now() at time zone 'utc')::date - 1 or p_day > (now() at time zone 'utc')::date + 1 then
    raise exception 'day' using errcode = '22023';
  end if;
  if (select count(*) from pray.checkins where at > now() - interval '1 hour') >= 20000 then
    raise exception 'busy' using errcode = '22023';
  end if;
  insert into pray.checkins (client_id, day, tz) values (client, p_day, zone) on conflict do nothing;
  return query select
    (select count(*)::integer from pray.checkins c where c.client_id = client),
    (select count(*)::integer from pray.checkins c where c.at > now() - interval '24 hours');
end $$;

-- Has this device said good morning on this date, and how many mornings in all.
create or replace function public.my_mornings(p_client text, p_day date)
returns table (mornings integer, today boolean)
language sql stable security definer set search_path = '' as $$
  select count(*)::integer, coalesce(bool_or(c.day = p_day), false)
  from pray.checkins c where c.client_id = p_client
$$;

-- The altar in the last 24 hours, by time zone, for the morning map.
create or replace function public.morning_altar()
returns table (tz text, n integer)
language sql stable security definer set search_path = '' as $$
  select c.tz, count(*)::integer from pray.checkins c
  where c.at > now() - interval '24 hours'
  group by c.tz
$$;

-- The day's prayer point (null when the team has not set one; the site then uses the month's word).
create or replace function public.prayer_point(p_day date)
returns table (point text, scripture text)
language sql stable security definer set search_path = '' as $$
  select p.point, p.scripture from pray.points p where p.day = p_day
$$;

-- ---------- prayer team ----------

create or replace function public.team_points(p_from date, p_days integer default 14)
returns table (day date, point text, scripture text)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_prayer_team() then raise exception 'not_team' using errcode = '42501'; end if;
  return query
    select d::date, p.point, p.scripture
    from generate_series(p_from, p_from + least(greatest(p_days, 1), 62) - 1, interval '1 day') d
    left join pray.points p on p.day = d::date
    order by d;
end $$;

-- An empty point clears the day.
create or replace function public.team_set_point(p_day date, p_point text, p_scripture text default null)
returns void
language plpgsql security definer set search_path = '' as $$
declare
  t text := pray.tidy(p_point, 500);
begin
  if not public.is_prayer_team() then raise exception 'not_team' using errcode = '42501'; end if;
  if t is null then
    delete from pray.points where day = p_day;
  else
    insert into pray.points (day, point, scripture, updated_by, updated_at)
    values (p_day, t, pray.tidy(p_scripture, 80), auth.uid(), now())
    on conflict (day) do update set point = excluded.point, scripture = excluded.scripture,
      updated_by = excluded.updated_by, updated_at = excluded.updated_at;
  end if;
end $$;

-- ---------- access ----------

revoke all on function public.good_morning(text, date, text) from public, anon, authenticated;
revoke all on function public.my_mornings(text, date) from public, anon, authenticated;
revoke all on function public.morning_altar() from public, anon, authenticated;
revoke all on function public.prayer_point(date) from public, anon, authenticated;
revoke all on function public.team_points(date, integer) from public, anon, authenticated;
revoke all on function public.team_set_point(date, text, text) from public, anon, authenticated;

grant execute on function public.good_morning(text, date, text) to anon, authenticated;
grant execute on function public.my_mornings(text, date) to anon, authenticated;
grant execute on function public.morning_altar() to anon, authenticated;
grant execute on function public.prayer_point(date) to anon, authenticated;
grant execute on function public.team_points(date, integer) to authenticated;
grant execute on function public.team_set_point(date, text, text) to authenticated;

-- ---------- retention: a year of mornings ----------

do $$
begin
  perform cron.unschedule('checkin-retention') where exists (select 1 from cron.job where jobname = 'checkin-retention');
  perform cron.schedule('checkin-retention', '29 3 * * *', $job$delete from pray.checkins where day < current_date - 400; delete from pray.points where day < current_date - 400$job$);
end $$;
