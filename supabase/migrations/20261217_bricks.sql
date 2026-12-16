-- Buy a Brick: pledges for the edifice project, and the wall of names.
-- Run after the earlier files: SQL Editor > New query > paste > Run. Safe to run again.
--
-- How it works until online payment exists:
--   1. Someone pledges on the site and gets a reference (for example GMJ-7K3QF).
--   2. They transfer to the building fund account with the reference in the narration.
--   3. The team matches the transfer and confirms it on the team page.
--   4. Their name appears on a block of the wall. Any amount puts a name on a block.
-- Contact details are encrypted and only the team can read them. The wall shows only the name given for it.

create table if not exists pray.bricks (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  wall_name text not null,
  place text,
  amount bigint, -- naira, as pledged (optional)
  frequency text not null default 'once' check (frequency in ('once', 'weekly', 'monthly')),
  contact_enc bytea,
  reference text not null unique,
  status text not null default 'pending' check (status in ('pending', 'confirmed', 'hidden')),
  client_id text not null,
  confirmed_by uuid,
  confirmed_at timestamptz
);
create index if not exists bricks_status_idx on pray.bricks (status, confirmed_at desc);
alter table pray.bricks enable row level security;

-- A short reference that reads easily over the phone: no 0/O, 1/I/L.
create or replace function pray.brick_ref() returns text
language plpgsql volatile set search_path = '' as $$
declare
  abc constant text := '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
  r text;
begin
  loop
    r := 'GMJ-' || (select string_agg(substr(abc, 1 + (get_byte(extensions.gen_random_bytes(1), 0) % length(abc)), 1), '') from generate_series(1, 5));
    exit when not exists (select 1 from pray.bricks where reference = r);
  end loop;
  return r;
end $$;

-- Pledge. Returns the reference to put in the transfer narration.
create or replace function public.pledge_brick(p_name text, p_place text, p_amount bigint, p_frequency text, p_contact text, p_client text)
returns text
language plpgsql security definer set search_path = '' as $$
declare
  n text := pray.tidy(p_name, 60);
  contact text := pray.tidy(p_contact, 120);
  client text := pray.tidy(p_client, 64);
  ref text;
begin
  if n is null or length(n) < 2 then raise exception 'name' using errcode = '22023'; end if;
  if contact is null or length(contact) < 6 then raise exception 'contact' using errcode = '22023'; end if;
  if client is null then raise exception 'client' using errcode = '22023'; end if;
  if p_amount is not null and (p_amount < 100 or p_amount > 10000000000) then raise exception 'amount' using errcode = '22023'; end if;
  if (select count(*) from pray.bricks where client_id = client and created_at > now() - interval '1 hour') >= 5 then
    raise exception 'too_many' using errcode = '22023';
  end if;
  ref := pray.brick_ref();
  insert into pray.bricks (wall_name, place, amount, frequency, contact_enc, reference, client_id)
  values (n, pray.tidy(p_place, 60), p_amount, case when p_frequency in ('weekly', 'monthly') then p_frequency else 'once' end,
    extensions.pgp_sym_encrypt(contact, pray.key()), ref, client);
  return ref;
end $$;

-- The wall: confirmed names, newest first. No amounts.
create or replace function public.brick_wall(p_limit integer default 200, p_before timestamptz default null)
returns table (id uuid, wall_name text, place text, confirmed_at timestamptz)
language sql stable security definer set search_path = '' as $$
  select b.id, b.wall_name, b.place, b.confirmed_at from pray.bricks b
  where b.status = 'confirmed' and (p_before is null or b.confirmed_at < p_before)
  order by b.confirmed_at desc
  limit least(greatest(coalesce(p_limit, 200), 1), 500)
$$;

create or replace function public.brick_count()
returns integer
language sql stable security definer set search_path = '' as $$
  select count(*)::integer from pray.bricks where status = 'confirmed'
$$;

-- ---------- team ----------

create or replace function public.team_bricks(p_status text default 'pending')
returns table (id uuid, created_at timestamptz, wall_name text, place text, amount bigint, frequency text, contact text, reference text, status text, confirmed_at timestamptz)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_prayer_team() then raise exception 'not_team' using errcode = '42501'; end if;
  return query
    select b.id, b.created_at, b.wall_name, b.place, b.amount, b.frequency,
      case when b.contact_enc is null then null else extensions.pgp_sym_decrypt(b.contact_enc, pray.key()) end,
      b.reference, b.status, b.confirmed_at
    from pray.bricks b where b.status = p_status
    order by b.created_at desc limit 300;
end $$;

-- confirm: the transfer arrived, the name goes on the wall. hide: off the wall. Optionally correct the name.
create or replace function public.team_review_brick(p_id uuid, p_action text, p_wall_name text default null)
returns void
language plpgsql security definer set search_path = '' as $$
declare
  n text := pray.tidy(p_wall_name, 60);
begin
  if not public.is_prayer_team() then raise exception 'not_team' using errcode = '42501'; end if;
  if p_action = 'confirm' then
    update pray.bricks set status = 'confirmed', wall_name = coalesce(n, wall_name),
      confirmed_by = auth.uid(), confirmed_at = coalesce(confirmed_at, now())
    where id = p_id;
  elsif p_action = 'hide' then
    update pray.bricks set status = 'hidden' where id = p_id;
  else
    raise exception 'action' using errcode = '22023';
  end if;
end $$;

revoke all on function public.pledge_brick(text, text, bigint, text, text, text) from public, anon, authenticated;
revoke all on function public.brick_wall(integer, timestamptz) from public, anon, authenticated;
revoke all on function public.brick_count() from public, anon, authenticated;
revoke all on function public.team_bricks(text) from public, anon, authenticated;
revoke all on function public.team_review_brick(uuid, text, text) from public, anon, authenticated;
grant execute on function public.pledge_brick(text, text, bigint, text, text, text) to anon, authenticated;
grant execute on function public.brick_wall(integer, timestamptz) to anon, authenticated;
grant execute on function public.brick_count() to anon, authenticated;
grant execute on function public.team_bricks(text) to authenticated;
grant execute on function public.team_review_brick(uuid, text, text) to authenticated;

-- Unconfirmed pledges older than a year are removed; confirmed names stay on the wall.
do $$
begin
  perform cron.unschedule('brick-retention') where exists (select 1 from cron.job where jobname = 'brick-retention');
  perform cron.schedule('brick-retention', '53 3 * * *', $job$delete from pray.bricks where status <> 'confirmed' and created_at < now() - interval '365 days'$job$);
end $$;
