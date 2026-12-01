-- Testimonies: typed or recorded as a voice note, reviewed by the team before anything is shown.
-- Run after the earlier files: SQL Editor > New query > paste > Run. Safe to run again.
--
-- Voice notes go to a private storage bucket. The public can upload one new file, and nothing else:
-- they cannot list, read, replace or delete files. Only the team can listen.
-- The site only ever shows text the team has written or approved. Voice notes are never published.

create table if not exists pray.testimonies (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text,
  place text,
  body_enc bytea,
  audio_path text,
  audio_seconds integer,
  share text not null default 'site' check (share in ('site', 'ministry')),
  status text not null default 'new' check (status in ('new', 'kept', 'published', 'hidden')),
  public_text text,
  client_id text not null,
  reviewed_by uuid,
  reviewed_at timestamptz,
  check (body_enc is not null or audio_path is not null)
);
create index if not exists testimonies_status_idx on pray.testimonies (status, created_at desc);
alter table pray.testimonies enable row level security;

-- ---------- storage for voice notes ----------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('testimonies', 'testimonies', false, 6291456, array['audio/webm', 'audio/ogg', 'audio/mp4', 'audio/mpeg', 'audio/aac', 'audio/x-m4a'])
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "testimony upload" on storage.objects;
create policy "testimony upload" on storage.objects for insert to anon, authenticated
  with check (bucket_id = 'testimonies' and name ~ '^pending/[0-9a-f-]{36}\.(webm|ogg|m4a|mp4|mp3|aac)$');

drop policy if exists "testimony team listen" on storage.objects;
create policy "testimony team listen" on storage.objects for select to authenticated
  using (bucket_id = 'testimonies' and public.is_prayer_team());

drop policy if exists "testimony team delete" on storage.objects;
create policy "testimony team delete" on storage.objects for delete to authenticated
  using (bucket_id = 'testimonies' and public.is_prayer_team());

-- ---------- functions the site can call ----------

create or replace function public.submit_testimony(p_name text, p_place text, p_body text, p_audio_path text, p_seconds integer, p_share text, p_client text)
returns void
language plpgsql security definer set search_path = '' as $$
declare
  body text := pray.tidy(p_body, 4000);
  client text := pray.tidy(p_client, 64);
  audio text := nullif(btrim(coalesce(p_audio_path, '')), '');
begin
  if client is null then raise exception 'client' using errcode = '22023'; end if;
  if (body is null or length(body) < 10) and audio is null then raise exception 'empty' using errcode = '22023'; end if;
  if audio is not null and not exists (select 1 from storage.objects o where o.bucket_id = 'testimonies' and o.name = audio) then
    raise exception 'audio' using errcode = '22023';
  end if;
  if audio is not null and exists (select 1 from pray.testimonies t where t.audio_path = audio) then
    raise exception 'audio' using errcode = '22023';
  end if;
  if (select count(*) from pray.testimonies where client_id = client and created_at > now() - interval '1 day') >= 3 then
    raise exception 'too_many' using errcode = '22023';
  end if;
  insert into pray.testimonies (name, place, body_enc, audio_path, audio_seconds, share, client_id)
  values (pray.tidy(p_name, 60), pray.tidy(p_place, 60),
    case when body is null then null else extensions.pgp_sym_encrypt(body, pray.key()) end,
    audio, least(greatest(coalesce(p_seconds, 0), 0), 600),
    case when p_share = 'ministry' then 'ministry' else 'site' end, client);
end $$;

-- Published testimonies, as the team approved them.
create or replace function public.testimonies(p_limit integer default 24, p_before timestamptz default null)
returns table (id uuid, name text, place text, testimony text, created_at timestamptz)
language sql stable security definer set search_path = '' as $$
  select t.id, split_part(coalesce(t.name, ''), ' ', 1), t.place, t.public_text, t.created_at
  from pray.testimonies t
  where t.status = 'published' and t.share = 'site' and t.public_text is not null
    and (p_before is null or t.created_at < p_before)
  order by t.created_at desc
  limit least(greatest(coalesce(p_limit, 24), 1), 100)
$$;

-- ---------- team ----------

create or replace function public.team_testimonies(p_status text default 'new')
returns table (id uuid, created_at timestamptz, name text, place text, body text, audio_path text, audio_seconds integer, share text, status text, public_text text)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_prayer_team() then raise exception 'not_team' using errcode = '42501'; end if;
  return query
    select t.id, t.created_at, t.name, t.place,
      case when t.body_enc is null then null else extensions.pgp_sym_decrypt(t.body_enc, pray.key()) end,
      t.audio_path, t.audio_seconds, t.share, t.status, t.public_text
    from pray.testimonies t where t.status = p_status
    order by t.created_at desc limit 200;
end $$;

create or replace function public.team_testimony_counts()
returns table (status text, n bigint)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_prayer_team() then raise exception 'not_team' using errcode = '42501'; end if;
  return query select t.status, count(*) from pray.testimonies t group by t.status;
end $$;

-- publish: on the site with the text given (only if they agreed). keep: for the ministry only. hide.
create or replace function public.team_review_testimony(p_id uuid, p_action text, p_public_text text default null)
returns void
language plpgsql security definer set search_path = '' as $$
declare
  shown text := pray.tidy(p_public_text, 4000);
begin
  if not public.is_prayer_team() then raise exception 'not_team' using errcode = '42501'; end if;
  if p_action = 'publish' then
    if shown is null then raise exception 'empty' using errcode = '22023'; end if;
    update pray.testimonies set status = 'published', public_text = shown, reviewed_by = auth.uid(), reviewed_at = now()
    where id = p_id and share = 'site';
    if not found then raise exception 'not_shareable' using errcode = '22023'; end if;
  elsif p_action in ('keep', 'hide') then
    update pray.testimonies set status = case p_action when 'keep' then 'kept' else 'hidden' end,
      reviewed_by = auth.uid(), reviewed_at = now()
    where id = p_id;
  else
    raise exception 'action' using errcode = '22023';
  end if;
end $$;

revoke all on function public.submit_testimony(text, text, text, text, integer, text, text) from public, anon, authenticated;
revoke all on function public.testimonies(integer, timestamptz) from public, anon, authenticated;
revoke all on function public.team_testimonies(text) from public, anon, authenticated;
revoke all on function public.team_testimony_counts() from public, anon, authenticated;
revoke all on function public.team_review_testimony(uuid, text, text) from public, anon, authenticated;
grant execute on function public.submit_testimony(text, text, text, text, integer, text, text) to anon, authenticated;
grant execute on function public.testimonies(integer, timestamptz) to anon, authenticated;
grant execute on function public.team_testimonies(text) to authenticated;
grant execute on function public.team_testimony_counts() to authenticated;
grant execute on function public.team_review_testimony(uuid, text, text) to authenticated;

-- ---------- retention ----------
-- Hidden testimonies go after 30 days, unreviewed ones after 180. Published and kept ones stay.
-- Voice note files are removed by the team page when a testimony is hidden.
do $$
begin
  perform cron.unschedule('testimony-retention') where exists (select 1 from cron.job where jobname = 'testimony-retention');
  perform cron.schedule('testimony-retention', '41 3 * * *', $job$delete from pray.testimonies where (status = 'hidden' and reviewed_at < now() - interval '30 days') or (status = 'new' and created_at < now() - interval '180 days')$job$);
end $$;
