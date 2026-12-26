-- How many visits the site gets, and from where. Only totals for each day are kept: there is no list of visits,
-- no address, no name and no way to tell who came. Run it once, after ranking.sql. At the end it shows the secret code
-- of the statistics page: copy it to a safe place, because only its fingerprint is saved here.

create schema statistics; -- like "ranking", it cannot be reached from the internet

create table statistics.counts (
  day date not null,
  what text not null,  -- visit, zone, device, language, source, page or game
  value text not null, -- such as Europe/Lisbon, phone, pt, google, home, town
  times integer not null default 0,
  primary key (day, what, value)
);

create table statistics.owner (
  one boolean primary key default true check (one), -- a single row
  code bytea not null                               -- the fingerprint of the secret code
);

alter table statistics.counts enable row level security;
alter table statistics.owner enable row level security;

-- Adds one visit to the totals of today. js/visit.js calls it when someone arrives from outside the site.
create function public.count_visit(zone text, device text, language text, source text, page text) returns void
language plpgsql security definer set search_path = '' as $$
declare
  today date := (now() at time zone 'Europe/Lisbon')::date;
  place text := zone;
begin
  if device is null or device not in ('phone', 'tablet', 'computer')
    or language is null or language not in ('pt', 'en')
    or source is null or source not in ('direct', 'app', 'google', 'bing', 'search', 'youtube', 'facebook', 'instagram', 'whatsapp', 'tiktok', 'reddit', 'x', 'github', 'other')
    or page is null or page not in ('home', 'town', 'football', 'about', 'privacy')
  then raise exception 'Unknown visit'; end if;

  -- Someone could send false visits. This keeps a bad day from filling the database.
  if exists (select from statistics.counts c where c.day = today and c.what = 'visit' and c.times >= 20000) then return; end if;
  if place is null or length(place) > 40 or place !~ '^[A-Z][A-Za-z_]+(/[A-Za-z0-9_+-]+){1,2}$'
    or (select count(*) from statistics.counts c where c.day = today and c.what = 'zone') >= 450 then place := 'unknown'; end if;

  insert into statistics.counts as c (day, what, value, times)
    values (today, 'visit', 'all', 1), (today, 'zone', place, 1), (today, 'device', device, 1),
      (today, 'language', language, 1), (today, 'source', source, 1), (today, 'page', page, 1)
    on conflict (day, what, value) do update set times = c.times + 1;
end $$;

-- Adds one to the times a game was opened today.
create function public.count_game(game text) returns void
language plpgsql security definer set search_path = '' as $$
declare
  today date := (now() at time zone 'Europe/Lisbon')::date;
begin
  if game is null or game not in ('town', 'football') then raise exception 'Unknown game'; end if;
  insert into statistics.counts as c (day, what, value, times) values (today, 'game', game, 1)
    on conflict (day, what, value) do update set times = c.times + 1 where c.times < 50000;
end $$;

-- The totals of the last days, for whoever has the secret code. Anyone else gets nothing.
create function public.show_statistics(code text, days integer) returns json
language plpgsql stable security definer set search_path = '' as $$
declare
  today date := (now() at time zone 'Europe/Lisbon')::date;
  first date := today - least(greatest(coalesce(days, 30), 1), 366) + 1;
begin
  if code is null or not exists (select from statistics.owner o where o.code = sha256(convert_to(show_statistics.code, 'UTF8'))) then return null; end if;
  return json_build_object(
    'today', today,
    'first', first,
    'since', (select min(c.day) from statistics.counts c),
    'ever', (select coalesce(sum(c.times), 0) from statistics.counts c where c.what = 'visit'),
    'daily', (select coalesce(json_agg(json_build_object('day', c.day, 'times', c.times) order by c.day), '[]') from statistics.counts c where c.what = 'visit' and c.day >= first),
    'totals', (select coalesce(json_agg(t), '[]') from (
      select c.what, c.value, sum(c.times)::integer as times from statistics.counts c where c.what <> 'visit' and c.day >= first group by c.what, c.value order by 3 desc, 2) t),
    'players', (select count(*) from ranking.players),
    'answers', (select coalesce(sum(p.points), 0) / 10 from ranking.players p)
  );
end $$;

revoke execute on function public.count_visit, public.count_game, public.show_statistics from public, anon, authenticated;
grant execute on function public.count_visit, public.count_game, public.show_statistics to anon;

-- Your secret code. Running only this part again makes a new one, and the old one stops working.
with fresh as materialized (select gen_random_uuid()::text as code),
  kept as (insert into statistics.owner (code) select sha256(convert_to(code, 'UTF8')) from fresh on conflict (one) do update set code = excluded.code)
select code as "your secret code: copy it now" from fresh;
