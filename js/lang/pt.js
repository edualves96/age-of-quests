// Todas as palavras que o jogador vê em português europeu, exceto as perguntas.

const ages = ['Idade das Trevas', 'Idade Feudal', 'Idade dos Castelos', 'Idade Imperial'];
const resources = { grain: 'Cereal', timber: 'Madeira', stone: 'Pedra', coin: 'Moedas' };
const yours = { grain: 'do teu cereal', timber: 'da tua madeira', stone: 'da tua pedra', coin: 'das tuas moedas' };
const buildings = {
  hall: ['a', 'Casa da Lareira', 'O coração da tua vila. É daqui que avanças para a próxima Idade.'],
  farm: ['o', 'Campo de Cevada', 'Lento, dourado e de confiança.'],
  woodcutter: ['a', 'Casa do Lenhador', 'Cortar, empilhar, repetir.'],
  fishing: ['a', 'Cabana de Pesca', 'O peixe é trocado por cereal.'],
  quarry: ['a', 'Pedreira', 'A tua primeira fonte de pedra.'],
  windmill: ['o', 'Moinho de Vento', 'Transforma a brisa em pão.'],
  market: ['o', 'Mercado', 'A tua primeira fonte de moedas.'],
  sawmill: ['a', 'Serração', 'O rio faz a parte difícil.'],
  mason: ['a', 'Oficina de Cantaria', 'Entra rocha bruta, saem blocos perfeitos.'],
  keep: ['a', 'Torre de Menagem', 'Estradas seguras trazem viajantes que pagam.'],
  harbour: ['o', 'Porto', 'Navios de todo o lado, e todos pagam para atracar.'],
  library: ['a', 'Grande Biblioteca', 'Tudo o que aprendeste, debaixo do mesmo teto. Acaba-a para completar a tua cidade.'],
};

const name = id => buildings[id][1];
const the = id => `${buildings[id][0]} ${name(id)}`;
const The = id => `${buildings[id][0].toUpperCase()} ${name(id)}`;
const and = parts => parts.length < 2 ? parts.join('') : `${parts.slice(0, -1).join(', ')} e ${parts.at(-1)}`;
const amount = (r, n) => r === 'coin' ? `${n} ${String(n) === '1' ? 'moeda' : 'moedas'}` : `${n} de ${resources[r].toLowerCase()}`;

export default {
  code: 'pt', label: 'Português', html: 'pt-PT', locale: 'pt-PT',
  description: 'Um jogo tranquilo de construir uma cidade, em que cada edifício começa com uma pergunta de cultura geral.',
  ages, resources, name, and, amount,
  blurb: id => buildings[id][2],
  bands: { b1: '6 a 9', b2: '10 a 13', b3: '14 a 17', b4: '18 ou mais' },
  categories: { geo: 'Geografia', hist: 'História', sci: 'Ciência', art: 'Arte e música', sport: 'Desporto', nature: 'Natureza', num: 'Números' },

  menu: 'Menu', close: 'Fechar', stock: 'Recursos', town: 'A tua vila',
  plot: {
    locked: id => `${name(id)}, ainda indisponível`,
    working: id => `${name(id)}, em construção`,
    empty: id => `${name(id)}, terreno vazio`,
    level: (id, n) => `${name(id)}, nível ${n}`,
  },

  noneYet: 'ainda nada',
  aMinute: text => `${text} por minuto`,
  underMinute: 'menos de um minuto',
  aboutMinutes: n => `cerca de ${n} min`,
  aboutHours: n => `cerca de ${n} horas`,

  goal: {
    build: id => `Construir ${the(id)}`,
    age: i => `Avançar para a ${ages[i]}`,
    speed: id => `Acelerar ${the(id)}`,
    speedAge: i => `Acelerar a chegada à ${ages[i]}`,
    evolve: id => `Melhorar ${the(id)}`,
    save: (what, eta) => `${what}: ${eta ? `daqui a ${eta}` : 'ainda faltam recursos'}`,
    done: 'A tua cidade está completa',
  },
  toastAge: i => `Chegaste à ${ages[i]}`,
  toastDone: id => `${The(id)} está pront${buildings[id][0]}`,

  enough: 'Já tens',
  have: n => `Tens ${n}`,
  enoughIn: eta => `Terás o suficiente daqui a ${eta}.`,
  notProduced: 'Ainda não produzes tudo o que é preciso.',
  locked: i => `Podes limpar este bosque quando chegares à <b>${ages[i]}</b>.`,
  underConstruction: 'Em construção',
  advancing: i => `A caminho da ${ages[i]}`,
  answerToSpeed: 'Responder para acelerar',
  build: 'Construir',
  buildNote: 'Responde a uma pergunta para começar. Se errares, não gastas nada.',
  level: n => `Nível ${n}`,
  levelMakes: n => `O nível ${n} produz`,
  evolve: 'Melhorar',
  levelLimit: (n, i) => `O nível ${n} é o máximo na ${ages[i]}. Avança para subir mais.`,
  best: 'Já não dá para melhorar mais.',
  advanceTo: i => `Avançar para a ${ages[i]}`,
  finishFirst: ids => `Acaba primeiro ${and(ids.map(the))}.`,
  advance: 'Avançar',

  stakes: {
    build: 'Se acertares, a obra começa. Se errares, não gastas nada.',
    age: 'Se acertares, a tua vila começa a avançar. Se errares, não gastas nada.',
    speed: (faster, slower) => `Se acertares: menos ${faster}. Se errares: mais ${slower}.`,
    evolve: (percent, res) => `Se acertares, sobe logo de nível. Se errares, perdes ${percent}% ${and(res.map(r => yours[r]))}.`,
  },
  verdict: {
    stale: 'Acabou enquanto pensavas. Não ganhaste nem perdeste nada.',
    started: span => `Certo! A obra começou e demora ${span}.`,
    ageStarted: (i, span) => `Certo! Faltam ${span} para a ${ages[i]}.`,
    free: 'Não foi desta. Não gastaste nada.',
    slower: span => `Não foi desta. São mais ${span}.`,
    faster: (span, left) => `Certo! Menos ${span}. Faltam ${left}.`,
    finished: 'Certo! A obra está concluída.',
    evolved: (id, n) => `Certo! ${The(id)} está agora no nível ${n}.`,
    lost: amounts => `Não foi desta. Perdeste ${and(amounts)}.`,
  },
  correct: 'Certa', yourAnswer: 'A tua resposta', back: 'Voltar à vila',
  another: 'Outra pergunta', speedUp: 'Acelerar', evolveAgain: 'Melhorar mais', tryAnother: 'Tentar outra pergunta',

  intro: 'Constrói uma vila, da Idade das Trevas à Idade Imperial. Cada edifício começa com uma pergunta.',
  howOld: 'Quantos anos tens?',
  howOldNote: 'Só serve para escolher a dificuldade das perguntas. Podes mudar mais tarde.',
  how: minutes => `Toca num terreno, escolhe Construir e responde a uma pergunta. Cada obra demora ${minutes} minutos, mas acaba mais depressa com mais respostas certas. A tua vila continua a trabalhar quando não estás.`,
  answered: (right, total) => `Já acertaste em <b>${right} de ${total}</b> perguntas.`,
  difficulty: 'Dificuldade das perguntas, por idade',
  language: 'Idioma',
  install: 'Instalar neste dispositivo',
  backup: {
    heading: 'Jogar noutro dispositivo',
    get: 'Ver o meu código', have: 'Tenho um código', back: 'Voltar',
    title: 'O código da tua vila',
    about: 'Este código é a tua vila, escrita em letras e números: a Idade, os edifícios, os recursos e as perguntas que já viste.',
    how: 'No outro dispositivo, abre o jogo, escolhe «Tenho um código» e cola-o. É uma cópia: a partir daí, cada vila segue o seu caminho.',
    copy: 'Copiar código', copied: 'Copiado',
    enterTitle: 'Abrir uma vila',
    enter: 'Cola aqui o código que copiaste no outro dispositivo.',
    next: 'Continuar',
    invalid: 'Este código está incompleto ou tem um engano. Copia-o outra vez, do princípio ao fim.',
    found: (i, buildings, right) => `Uma vila na <b>${ages[i]}</b>, com ${buildings} ${buildings === 1 ? 'edifício' : 'edifícios'} e ${right} ${right === 1 ? 'resposta certa' : 'respostas certas'}.`,
    replaces: 'Vai substituir a vila que tens neste dispositivo. Se a quiseres guardar, copia primeiro o código dela.',
    open: 'Abrir esta vila',
  },
  startOver: 'Começar de novo',
  startOverAsk: '<b>Começar de novo?</b> A tua vila desaparece para sempre.',
  keepTown: 'Manter a vila',
  completeTitle: 'A tua cidade está completa',
  completeBody: (right, total) => `A Grande Biblioteca abriu as portas. Acertaste em <b>${right} de ${total}</b> perguntas para chegar aqui.`,
  completeNext: 'A vila continua a ser tua. Podes melhorá-la enquanto quiseres.',

  numbers: {
    add: (a, b) => `Quanto é ${a} + ${b}?`,
    subtract: (a, b) => `Quanto é ${a} − ${b}?`,
    multiply: (a, b) => `Quanto é ${a} × ${b}?`,
    divide: (a, b) => `Quanto é ${a} : ${b}?`,
    double: a => `Qual é o dobro de ${a}?`,
    half: a => `Qual é a metade de ${a}?`,
    next: (a, b, c) => `Que número vem a seguir: ${a}, ${b}, ${c}?`,
    share: (n, a) => `Quanto é um ${{ 4: 'quarto', 5: 'quinto', 10: 'décimo' }[n]} de ${a}?`,
    area: (w, h) => `Um campo tem ${w} m por ${h} m. Qual é a sua área em metros quadrados?`,
    percent: (p, n) => `Quanto é ${p}% de ${n}?`,
    square: a => `Quanto é ${a} ao quadrado?`,
    solve: (m, c, total) => `Se ${m}x + ${c} = ${total}, quanto vale x?`,
    triangle: (a, b) => `Dois ângulos de um triângulo medem ${a}° e ${b}°. Quanto mede o terceiro?`,
    root: a => `Qual é a raiz quadrada de ${a}?`,
    power: n => `Quanto é 2 elevado a ${n}?`,
    series: n => `Quanto dá a soma dos números inteiros de 1 a ${n}?`,
    travel: (speed, minutes) => `A ${speed} km/h, quantos quilómetros percorres em ${minutes} minutos?`,
  },
};
