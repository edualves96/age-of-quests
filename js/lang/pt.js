// Todas as palavras que o jogador vê em português europeu, exceto as perguntas.

import { LINKS, RULES } from '../config.js';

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
const link = (url, text) => `<a href="${url}" target="_blank" rel="noopener">${text}</a>`;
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
  home: {
    play: 'Jogar', resume: 'Continuar', back: 'Ecrã inicial',
    town: i => `A tua vila está à tua espera na <b>${ages[i]}</b>.`,
  },
  // As páginas do ecrã inicial, pela ordem dos botões.
  pages: {
    games: {
      label: 'Outros jogos', title: 'Outros jogos',
      parts: [['', 'Para já, há um jogo aqui: este. Os próximos aparecem nesta página quando estiverem prontos a jogar.']],
      // Para juntar um jogo: { name, about, icon: 'icons/ficheiro.png', url: 'https://...' }
      games: [
        { name: 'Age of Quests', about: 'Constrói uma vila a responder a perguntas. Estás aqui.', icon: 'icons/icon-192.png' },
        { name: 'Próximo jogo', about: 'Ainda é segredo.' },
      ],
    },
    faq: {
      label: 'Perguntas frequentes', title: 'Perguntas frequentes',
      parts: [
        ['Como se joga?', 'Toca num terreno, escolhe Construir e responde a uma pergunta. Se acertares, a obra começa. Os edifícios produzem recursos, e com eles constróis mais, melhoras o que já tens e avanças de Idade.'],
        ['Quanto tempo demora uma obra?', `${RULES.buildMinutes} minutos. Enquanto esperas, podes responder a mais perguntas: uma resposta certa tira ${RULES.speedUpRight * 100}% desse tempo e uma errada acrescenta ${RULES.slowDownWrong * 100}%.`],
        ['O que acontece se eu errar?', `Ao começar uma obra, nada: tentas outra pergunta. Ao acelerar, a obra demora um pouco mais. Ao melhorar um edifício, perdes ${RULES.evolveWrongLoss * 100}% do recurso que ele produz. Nunca perdes edifícios.`],
        ['A vila continua quando fecho o jogo?', 'Sim. As obras avançam e os edifícios continuam a produzir. Volta quando quiseres.'],
        ['Quanto tempo demora o jogo todo?', 'Cerca de 2 horas e 40 minutos se acertares em tudo, e mais se fores errando. Não tens de o fazer de uma só vez.'],
        ['É mesmo grátis?', 'Sim. Não há nada para comprar e não há anúncios.'],
        ['Posso mudar a dificuldade das perguntas?', 'Sim, no menu do jogo, ao escolher outra idade. Nesse caso, começas uma vila nova.'],
        ['Posso jogar noutro dispositivo?', 'Sim. No menu do jogo, «Ver o meu código» transforma a tua vila num código. No outro dispositivo, escolhe «Tenho um código» e cola-o.'],
        ['A minha vila pode desaparecer?', 'Pode, se apagares os dados do navegador ou jogares numa janela privada, porque só está guardada neste navegador. Alguns navegadores também apagam os dados de sites que não abres há algum tempo. Para não correres riscos, guarda uma cópia do teu código.'],
        ['Funciona sem internet?', 'Sim, depois de abrires o jogo uma vez com ligação.'],
        ['Como o instalo?', 'No menu do navegador, escolhe «Instalar» ou «Adicionar ao ecrã principal». No iPhone e no iPad, está no botão Partilhar.'],
        ['Encontrei um erro numa pergunta. E agora?', `Obrigado por reparares! Diz-nos ${link(LINKS.report, 'no GitHub')}. Essa página é pública e precisa de conta, por isso, se fores criança, pede ajuda a um adulto.`],
      ],
    },
    about: {
      label: 'Sobre nós', title: 'Sobre nós',
      parts: [
        ['', 'O Age of Quests é um jogo pequeno e calmo, em que constróis uma vila com o que sabes e com o que vais aprendendo.'],
        ['Só para divertir', 'Não há nada para comprar, não há anúncios e ninguém ganha por pagar. Também não há pressa: a vila espera por ti.'],
        ['Também podes fazer coisas destas', `Queremos mostrar aos mais novos que é possível fazer um jogo como este. O código está todo à vista ${link(LINKS.code, 'no GitHub')}.`],
        ['Fala connosco', `Encontraste um erro ou tens uma ideia? Escreve-nos ${link(LINKS.report, 'no GitHub')}. Essa página é pública e precisa de conta, por isso não deixes lá dados pessoais. Se fores criança, pede ajuda a um adulto.`],
        ['', '<small>O Age of Quests é um projeto independente. Não tem ligação à série Age of Empires nem à Microsoft.</small>'],
      ],
    },
    privacy: {
      label: 'Privacidade', title: 'Política de privacidade',
      parts: [
        ['', '<b>Em poucas palavras: não recolhemos nenhuma informação sobre ti.</b> Não há contas, anúncios, cookies nem estatísticas de visitas.'],
        ['O que fica no teu dispositivo', 'A tua vila, a faixa etária e o idioma que escolheste, e uma cópia do jogo para funcionar sem internet. Fica tudo guardado no teu navegador e nada nos é enviado.'],
        ['O código da tua vila', 'Contém a tua vila, a faixa etária e as perguntas que já viste. Não leva nome nem contactos, e só sai do teu dispositivo se o partilhares.'],
        ['Onde está o jogo', `O jogo está alojado no GitHub Pages. Quando o abres, o GitHub recebe o teu endereço IP, como acontece em qualquer site, e guarda-o por segurança. Nós não vemos esses registos. Lê a ${link(LINKS.host, 'declaração de privacidade do GitHub')}.`],
        ['Crianças', 'O jogo nunca pede nome, email, fotografia nem outros dados pessoais. Só pergunta a faixa etária, para escolher a dificuldade das perguntas.'],
        ['Apagar tudo', '«Começar de novo», no menu do jogo, apaga a tua vila. Para apagar também o idioma e a cópia do jogo, limpa os dados deste site no navegador.'],
        ['Dúvidas', `Escreve-nos ${link(LINKS.report, 'no GitHub')}. Essa página é pública, por isso não deixes lá dados pessoais. O que lá escreveres segue as regras do próprio GitHub.`],
        ['Alterações', 'Se alguma coisa mudar, esta página vai dizê-lo. Última atualização: 24 de dezembro de 2026.'],
      ],
    },
  },
  howOld: 'Quantos anos tens?',
  howOldNote: 'Só serve para escolher a dificuldade das perguntas. Se a mudares mais tarde, começas uma vila nova.',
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
  changeAgeAsk: band => `<b>Mudar para «${band}»?</b> A tua vila desaparece para sempre e começas outra na ${ages[0]}.`,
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
