-- The word for the new year, revealed on the site at midnight on Cross Over Night.
-- The team can enter it early: the database keeps it hidden until the reveal time.
-- Run after the earlier files. Safe to run again.

create table if not exists pray.year_words (
  year integer primary key,
  theme text not null,
  scripture text,
  reveal_at timestamptz not null,
  updated_by uuid,
  updated_at timestamptz not null default now()
);
alter table pray.year_words enable row level security;

-- Public: only once revealed.
create or replace function public.year_word(p_year integer)
returns table (theme text, scripture text)
language sql stable security definer set search_path = '' as $$
  select w.theme, w.scripture from pray.year_words w where w.year = p_year and w.reveal_at <= now()
$$;

-- Team: see and set it before the reveal. Midnight in Lagos on 1 January unless another time is given.
create or replace function public.team_year_word(p_year integer)
returns table (theme text, scripture text, reveal_at timestamptz)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_prayer_team() then raise exception 'not_team' using errcode = '42501'; end if;
  return query select w.theme, w.scripture, w.reveal_at from pray.year_words w where w.year = p_year;
end $$;

create or replace function public.team_set_year_word(p_year integer, p_theme text, p_scripture text default null, p_reveal_at timestamptz default null)
returns void
language plpgsql security definer set search_path = '' as $$
declare
  t text := pray.tidy(p_theme, 200);
begin
  if not public.is_prayer_team() then raise exception 'not_team' using errcode = '42501'; end if;
  if t is null then delete from pray.year_words where year = p_year; return; end if;
  insert into pray.year_words (year, theme, scripture, reveal_at, updated_by, updated_at)
  values (p_year, t, pray.tidy(p_scripture, 80),
    coalesce(p_reveal_at, make_timestamptz(p_year, 1, 1, 0, 0, 0, 'Africa/Lagos')), auth.uid(), now())
  on conflict (year) do update set theme = excluded.theme, scripture = excluded.scripture,
    reveal_at = excluded.reveal_at, updated_by = excluded.updated_by, updated_at = excluded.updated_at;
end $$;

revoke all on function public.year_word(integer) from public, anon, authenticated;
revoke all on function public.team_year_word(integer) from public, anon, authenticated;
revoke all on function public.team_set_year_word(integer, text, text, timestamptz) from public, anon, authenticated;
grant execute on function public.year_word(integer) to anon, authenticated;
grant execute on function public.team_year_word(integer) to authenticated;
grant execute on function public.team_set_year_word(integer, text, text, timestamptz) to authenticated;
