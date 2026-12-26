// The names players are given at random, such as CrazyNapkin. Every word in a pair of lists fits every word in the other.
// The same lists are in database/ranking.sql, which accepts no other names: nobody can write a rude one in the ranking.

const pair = (first, second) => [first.split(' '), second.split(' ')];

export const NAMES = {
  en: [pair(
    'Crazy Happy Brave Sleepy Funny Jolly Lucky Clever Dizzy Cosmic Golden Silver Magic Mighty Tiny Giant Speedy Quiet Noisy Curious Dancing Singing Flying Jumping Bouncy Fuzzy Fluffy Sparkly Shiny Sunny Snowy Stormy Windy Frosty Electric Turbo Super Mega Royal Secret Wild Gentle Cheerful Wobbly Zigzag Striped Purple Orange',
    'Napkin Teapot Pancake Waffle Muffin Cookie Biscuit Noodle Pickle Potato Carrot Pumpkin Broccoli Avocado Pineapple Coconut Mushroom Popcorn Sandwich Cupcake Spoon Kettle Toaster Lantern Pillow Blanket Button Pencil Crayon Notebook Backpack Umbrella Slipper Sock Mitten Scarf Balloon Kite Marble Puzzle Robot Rocket Comet Planet Volcano Cactus Acorn Penguin Dolphin Turtle Otter Koala Panda Hedgehog Squirrel Owl Dragon Unicorn Wizard Pirate',
  )],
  pt: [pair( // o guardanapo maluco
    'Guardanapo Bule Pastel Biscoito Bolo Queque Gelado Pudim Brócolo Abacate Ananás Cogumelo Balão Papagaio Botão Lápis Caderno Chinelo Cachecol Gorro Robô Foguetão Cometa Planeta Vulcão Cato Pinguim Golfinho Ouriço Esquilo Panda Dragão Unicórnio Feiticeiro Pirata Trovão Tambor Relógio Candeeiro Moinho',
    'Maluco Feliz Valente Corajoso Sortudo Esperto Cósmico Dourado Prateado Mágico Gigante Minúsculo Veloz Silencioso Barulhento Curioso Dançarino Cantor Voador Saltitante Fofinho Brilhante Elétrico Secreto Risonho Sonhador Dorminhoco Divertido Real Roxo Turbo Supersónico Distraído Aventureiro Estrelado Trapalhão',
  ), pair( // a panqueca maluca
    'Panqueca Bolacha Pipoca Batata Cenoura Abóbora Torradeira Colher Chaleira Almofada Manta Mochila Meia Luva Estrela Lanterna Caneta Tartaruga Lontra Coruja Foca Borboleta Joaninha Montanha Nuvem Trotinete Bicicleta Guitarra Janela Laranja Tangerina Castanha Girafa Sereia Formiga Pantufa Gelatina Sopa Bússola Cabana',
    'Maluca Feliz Valente Corajosa Sortuda Esperta Cósmica Dourada Prateada Mágica Gigante Minúscula Veloz Silenciosa Barulhenta Curiosa Dançarina Cantora Voadora Saltitante Fofinha Brilhante Elétrica Secreta Risonha Sonhadora Dorminhoca Divertida Real Roxa Turbo Supersónica Distraída Aventureira Estrelada Trapalhona',
  )],
};

export function randomName(language, rng = Math.random) {
  const pick = list => list[Math.floor(rng() * list.length)];
  return pick(NAMES[language]).map(pick).join('');
}
