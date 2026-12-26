-- The ranking shared by all the games: a random name and its points, and nothing else about the player.
-- It runs once, in a new Supabase project. The games may only call the three functions at the end (js/player.js).

create schema ranking; -- only the schema "public" can be reached from the internet

-- Every name there is (the same lists as js/names.js), and how many players were given it.
create table ranking.names (
  name text primary key,
  given integer not null default 0
);

create table ranking.players (
  key uuid primary key,                          -- made at random on the device and known only there: whoever has it adds the points
  name text not null unique,
  points integer not null default 0,
  joined timestamptz not null default now(),
  since timestamptz not null default now() - interval '1 minute' -- the time before this was already used for points
);
create index players_points on ranking.players (points desc, joined);
create index players_joined on ranking.players (joined);

-- With no policies, nobody reads or changes a table directly.
alter table ranking.names enable row level security;
alter table ranking.players enable row level security;

insert into ranking.names (name) select a || b from
  unnest(string_to_array('Crazy Happy Brave Sleepy Funny Jolly Lucky Clever Dizzy Cosmic Golden Silver Magic Mighty Tiny Giant Speedy Quiet Noisy Curious Dancing Singing Flying Jumping Bouncy Fuzzy Fluffy Sparkly Shiny Sunny Snowy Stormy Windy Frosty Electric Turbo Super Mega Royal Secret Wild Gentle Cheerful Wobbly Zigzag Striped Purple Orange', ' ')) a,
  unnest(string_to_array('Napkin Teapot Pancake Waffle Muffin Cookie Biscuit Noodle Pickle Potato Carrot Pumpkin Broccoli Avocado Pineapple Coconut Mushroom Popcorn Sandwich Cupcake Spoon Kettle Toaster Lantern Pillow Blanket Button Pencil Crayon Notebook Backpack Umbrella Slipper Sock Mitten Scarf Balloon Kite Marble Puzzle Robot Rocket Comet Planet Volcano Cactus Acorn Penguin Dolphin Turtle Otter Koala Panda Hedgehog Squirrel Owl Dragon Unicorn Wizard Pirate', ' ')) b;
insert into ranking.names (name) select a || b from
  unnest(string_to_array('Guardanapo Bule Pastel Biscoito Bolo Queque Gelado Pudim Brócolo Abacate Ananás Cogumelo Balão Papagaio Botão Lápis Caderno Chinelo Cachecol Gorro Robô Foguetão Cometa Planeta Vulcão Cato Pinguim Golfinho Ouriço Esquilo Panda Dragão Unicórnio Feiticeiro Pirata Trovão Tambor Relógio Candeeiro Moinho', ' ')) a,
  unnest(string_to_array('Maluco Feliz Valente Corajoso Sortudo Esperto Cósmico Dourado Prateado Mágico Gigante Minúsculo Veloz Silencioso Barulhento Curioso Dançarino Cantor Voador Saltitante Fofinho Brilhante Elétrico Secreto Risonho Sonhador Dorminhoco Divertido Real Roxo Turbo Supersónico Distraído Aventureiro Estrelado Trapalhão', ' ')) b;
insert into ranking.names (name) select a || b from
  unnest(string_to_array('Panqueca Bolacha Pipoca Batata Cenoura Abóbora Torradeira Colher Chaleira Almofada Manta Mochila Meia Luva Estrela Lanterna Caneta Tartaruga Lontra Coruja Foca Borboleta Joaninha Montanha Nuvem Trotinete Bicicleta Guitarra Janela Laranja Tangerina Castanha Girafa Sereia Formiga Pantufa Gelatina Sopa Bússola Cabana', ' ')) a,
  unnest(string_to_array('Maluca Feliz Valente Corajosa Sortuda Esperta Cósmica Dourada Prateada Mágica Gigante Minúscula Veloz Silenciosa Barulhenta Curiosa Dançarina Cantora Voadora Saltitante Fofinha Brilhante Elétrica Secreta Risonha Sonhadora Dorminhoca Divertida Real Roxa Turbo Supersónica Distraída Aventureira Estrelada Trapalhona', ' ')) b;

-- Saves how many points a player has in total. Saying it twice does no harm, so a device can always try again.
-- The games run on the device, so someone could send false points. This only makes it slow: 10 points every 3 seconds,
-- and at most 25 minutes of those at a time. What does not fit now is accepted the next time.
create function public.save_points(player uuid, player_name text, total integer) returns json
language plpgsql security definer set search_path = '' as $$
declare
  me ranking.players;
  number integer;
  answers integer;
begin
  if player is null or total is null or total < 10 then raise exception 'Nothing to save'; end if;

  if not exists (select from ranking.players where key = player) then
    if (select count(*) from ranking.players where joined > now() - interval '1 minute') >= 60 then raise exception 'Too many new players'; end if;
    update ranking.names set given = given + 1 where name = player_name returning given into number;
    if number is null then raise exception 'Unknown name'; end if;
    insert into ranking.players (key, name) values (player, player_name || case when number > 1 then number::text else '' end)
      on conflict (key) do nothing;
  end if;

  select * into me from ranking.players where key = player for update;
  me.since := greatest(me.since, now() - interval '25 minutes');
  answers := greatest(0, least((total - me.points) / 10, floor(extract(epoch from now() - me.since) / 3)::integer));
  update ranking.players set points = me.points + answers * 10, since = me.since + answers * interval '3 seconds'
    where key = player returning * into me;

  return json_build_object('name', me.name, 'points', me.points);
end $$;

-- The 50 best, how many players there are, and where this one is.
create function public.show_ranking(player uuid default null) returns json
language sql stable security definer set search_path = '' as $$
  select json_build_object(
    'players', (select count(*) from ranking.players),
    'top', (select coalesce(json_agg(best), '[]') from (
      select rank() over (order by points desc) as place, name, points from ranking.players order by points desc, joined limit 50) best),
    'me', (select json_build_object('place', 1 + (select count(*) from ranking.players other where other.points > mine.points), 'name', mine.name, 'points', mine.points)
      from ranking.players mine where mine.key = player));
$$;

-- Takes a player out of the ranking. If nobody else was given the name, it is there again for whoever comes back.
create function public.leave_ranking(player uuid) returns void
language sql security definer set search_path = '' as $$
  with gone as (delete from ranking.players where key = player returning name)
  update ranking.names set given = 0 from gone where names.name = gone.name and given = 1;
$$;

revoke execute on function public.save_points, public.show_ranking, public.leave_ranking from public, anon, authenticated;
grant execute on function public.save_points, public.show_ranking, public.leave_ranking to anon;
