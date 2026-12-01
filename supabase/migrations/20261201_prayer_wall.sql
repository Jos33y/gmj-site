-- Prayer wall. Run once in Supabase: SQL Editor > New query > paste > Run.
-- Safe to run again.
--
-- How it is protected:
--   * Everything lives in the private "pray" schema, which the public API cannot see.
--   * The site can only call the functions at the bottom, and each one checks its inputs.
--   * Request text is encrypted with a key kept in Supabase Vault. Only signed-in prayer
--     team members can read it, through team_queue().
--   * Alerts say who sent a request and where from, never what it says.
--   * Requests are deleted after 90 days (CONFIRM the period with the ministry).

create extension if not exists pgcrypto with schema extensions;
create extension if not exists pg_net;
create extension if not exists pg_cron with schema pg_catalog;

create schema if not exists pray;
revoke all on schema pray from public, anon, authenticated;

-- ---------- tables ----------

create table if not exists pray.team (
  user_id uuid primary key references auth.users on delete cascade,
  name text not null,
  alerts boolean not null default true, -- email this person about new requests
  added_at timestamptz not null default now()
);

create table if not exists pray.requests (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text,
  place text,
  body_enc bytea not null,
  wants_public boolean not null default false,
  status text not null default 'new' check (status in ('new', 'read', 'approved', 'hidden')),
  public_text text,
  owner_token uuid not null default gen_random_uuid(),
  client_id text not null,
  prayed integer not null default 0,
  reviewed_by uuid,
  reviewed_at timestamptz
);
create index if not exists requests_status_idx on pray.requests (status, created_at desc);
create index if not exists requests_client_idx on pray.requests (client_id, created_at desc);
create unique index if not exists requests_owner_idx on pray.requests (owner_token);

create table if not exists pray.prayed (
  request_id uuid not null references pray.requests on delete cascade,
  client_id text not null,
  at timestamptz not null default now(),
  primary key (request_id, client_id)
);

create table if not exists pray.settings (
  key text primary key,
  value text not null
);
insert into pray.settings (key, value) values
  ('site_url', 'https://goodmorningjesus.org'), -- CONFIRM: the live domain
  ('alert_from', 'Prayer wall <onboarding@resend.dev>')
on conflict (key) do nothing;

alter table pray.team enable row level security;
alter table pray.requests enable row level security;
alter table pray.prayed enable row level security;
alter table pray.settings enable row level security;

-- The encryption key, created once and kept in Vault.
do $$
begin
  if not exists (select 1 from vault.secrets where name = 'pray_key') then
    perform vault.create_secret(encode(extensions.gen_random_bytes(32), 'hex'), 'pray_key', 'Encrypts prayer request text');
  end if;
end $$;

-- ---------- internal helpers ----------

create or replace function pray.key() returns text
language sql stable security definer set search_path = '' as $$
  select decrypted_secret from vault.decrypted_secrets where name = 'pray_key' limit 1
$$;
revoke all on function pray.key() from public, anon, authenticated;

create or replace function pray.tidy(t text, max_len int) returns text
language sql immutable set search_path = '' as $$
  select nullif(left(regexp_replace(btrim(coalesce(t, '')), '\s+', ' ', 'g'), max_len), '')
$$;

-- Email the team when a request arrives. Never includes the request text.
create or replace function pray.alert() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  api_key text;
  recipients text[];
  site text;
  sender text;
begin
  select decrypted_secret into api_key from vault.decrypted_secrets where name = 'resend_api_key' limit 1;
  if api_key is null then return new; end if;
  select array_agg(u.email) into recipients
    from pray.team t join auth.users u on u.id = t.user_id where t.alerts and u.email is not null;
  if recipients is null then return new; end if;
  select value into site from pray.settings where key = 'site_url';
  select value into sender from pray.settings where key = 'alert_from';
  perform net.http_post(
    url := 'https://api.resend.com/emails',
    headers := jsonb_build_object('Authorization', 'Bearer ' || api_key, 'Content-Type', 'application/json'),
    body := jsonb_build_object(
      'from', sender,
      'to', to_jsonb(recipients),
      'subject', 'New prayer request' || coalesce(' from ' || new.name, '') || coalesce(', ' || new.place, ''),
      'text', 'A new prayer request has come in' || coalesce(' from ' || new.name, '') || coalesce(' (' || new.place || ')', '') || '.'
        || case when new.wants_public then E'\nThey would also like the family to pray, so it needs a look before it goes on the wall.' else '' end
        || E'\n\nRead it and pray: ' || site || '/pray/moderate'
    )
  );
  return new;
exception when others then
  return new; -- an alert must never stop a request being saved
end $$;

drop trigger if exists requests_alert on pray.requests;
create trigger requests_alert after insert on pray.requests for each row execute function pray.alert();

-- ---------- functions the site can call ----------

-- Send a request. Returns a private token so the sender can later see that people prayed.
create or replace function public.submit_prayer(p_name text, p_place text, p_body text, p_public boolean, p_client text)
returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  body text := pray.tidy(p_body, 2000);
  client text := pray.tidy(p_client, 64);
  token uuid;
begin
  if body is null or length(body) < 3 then raise exception 'empty' using errcode = '22023'; end if;
  if client is null then raise exception 'client' using errcode = '22023'; end if;
  if (select count(*) from pray.requests where client_id = client and created_at > now() - interval '1 hour') >= 3 then
    raise exception 'too_many' using errcode = '22023';
  end if;
  if (select count(*) from pray.requests where created_at > now() - interval '1 hour') >= 300 then
    raise exception 'busy' using errcode = '22023';
  end if;
  insert into pray.requests (name, place, body_enc, wants_public, client_id)
  values (pray.tidy(p_name, 60), pray.tidy(p_place, 60), extensions.pgp_sym_encrypt(body, pray.key()), coalesce(p_public, false), client)
  returning owner_token into token;
  return token;
end $$;

-- What the sender may see about their own request.
create or replace function public.my_prayer(p_token uuid)
returns table (created_at timestamptz, status text, on_wall boolean, prayed integer)
language sql stable security definer set search_path = '' as $$
  select r.created_at, case when r.status = 'new' then 'sent' else 'read' end, r.status = 'approved', r.prayed
  from pray.requests r where r.owner_token = p_token
$$;

-- The public wall: approved requests, first name only.
create or replace function public.prayer_wall(p_limit integer default 40, p_before timestamptz default null)
returns table (id uuid, name text, place text, request text, prayed integer, created_at timestamptz)
language sql stable security definer set search_path = '' as $$
  select r.id, split_part(coalesce(r.name, ''), ' ', 1), r.place, r.public_text, r.prayed, r.created_at
  from pray.requests r
  where r.status = 'approved' and r.wants_public and r.public_text is not null
    and (p_before is null or r.created_at < p_before)
  order by r.created_at desc
  limit least(greatest(coalesce(p_limit, 40), 1), 100)
$$;

-- "I prayed". Counted once per device.
create or replace function public.i_prayed(p_id uuid, p_client text)
returns integer
language plpgsql security definer set search_path = '' as $$
declare
  client text := pray.tidy(p_client, 64);
  n integer;
begin
  if client is null then raise exception 'client' using errcode = '22023'; end if;
  if not exists (select 1 from pray.requests where id = p_id and status = 'approved') then
    raise exception 'not_found' using errcode = '22023';
  end if;
  insert into pray.prayed (request_id, client_id) values (p_id, client) on conflict do nothing;
  if found then
    update pray.requests set prayed = prayed + 1 where id = p_id returning prayed into n;
  else
    select prayed into n from pray.requests where id = p_id;
  end if;
  return n;
end $$;

-- ---------- prayer team ----------

create or replace function public.is_prayer_team()
returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from pray.team where user_id = auth.uid())
$$;

create or replace function public.team_queue(p_status text default 'new')
returns table (id uuid, created_at timestamptz, name text, place text, body text, wants_public boolean, status text, public_text text, prayed integer)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_prayer_team() then raise exception 'not_team' using errcode = '42501'; end if;
  return query
    select r.id, r.created_at, r.name, r.place, extensions.pgp_sym_decrypt(r.body_enc, pray.key()), r.wants_public, r.status, r.public_text, r.prayed
    from pray.requests r
    where r.status = p_status or (p_status = 'open' and r.status in ('new', 'read'))
    order by r.created_at desc
    limit 200;
end $$;

create or replace function public.team_counts()
returns table (status text, n bigint)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_prayer_team() then raise exception 'not_team' using errcode = '42501'; end if;
  return query select r.status, count(*) from pray.requests r group by r.status;
end $$;

-- read: prayed over, stays private. approve: goes on the wall with the text given. hide: off the wall.
create or replace function public.team_review(p_id uuid, p_action text, p_public_text text default null)
returns void
language plpgsql security definer set search_path = '' as $$
declare
  shown text := pray.tidy(p_public_text, 400);
begin
  if not public.is_prayer_team() then raise exception 'not_team' using errcode = '42501'; end if;
  if p_action = 'approve' then
    if shown is null then raise exception 'empty' using errcode = '22023'; end if;
    update pray.requests set status = 'approved', public_text = shown, reviewed_by = auth.uid(), reviewed_at = now()
    where id = p_id and wants_public;
    if not found then raise exception 'not_public' using errcode = '22023'; end if;
  elsif p_action in ('read', 'hide') then
    update pray.requests set status = case p_action when 'read' then 'read' else 'hidden' end,
      reviewed_by = auth.uid(), reviewed_at = now()
    where id = p_id;
  else
    raise exception 'action' using errcode = '22023';
  end if;
end $$;

-- ---------- access ----------

revoke all on function public.submit_prayer(text, text, text, boolean, text) from public, anon, authenticated;
revoke all on function public.my_prayer(uuid) from public, anon, authenticated;
revoke all on function public.prayer_wall(integer, timestamptz) from public, anon, authenticated;
revoke all on function public.i_prayed(uuid, text) from public, anon, authenticated;
revoke all on function public.is_prayer_team() from public, anon, authenticated;
revoke all on function public.team_queue(text) from public, anon, authenticated;
revoke all on function public.team_counts() from public, anon, authenticated;
revoke all on function public.team_review(uuid, text, text) from public, anon, authenticated;

grant execute on function public.submit_prayer(text, text, text, boolean, text) to anon, authenticated;
grant execute on function public.my_prayer(uuid) to anon, authenticated;
grant execute on function public.prayer_wall(integer, timestamptz) to anon, authenticated;
grant execute on function public.i_prayed(uuid, text) to anon, authenticated;
grant execute on function public.is_prayer_team() to authenticated;
grant execute on function public.team_queue(text) to authenticated;
grant execute on function public.team_counts() to authenticated;
grant execute on function public.team_review(uuid, text, text) to authenticated;

-- ---------- retention ----------

do $$
begin
  perform cron.unschedule('pray-retention') where exists (select 1 from cron.job where jobname = 'pray-retention');
  perform cron.schedule('pray-retention', '17 3 * * *', $job$delete from pray.requests where created_at < now() - interval '90 days'$job$);
end $$;
