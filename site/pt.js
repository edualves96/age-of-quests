// Todas as palavras das páginas em português de Portugal. As dos jogos estão em js/lang/pt.js.
// Depois de mudar alguma coisa aqui, corre: npm run release

import { BANDS, LINKS, POINTS, RULES } from '../js/config.js';
import { MATCH, STARS, STARS_NEEDED } from '../js/football/config.js';
import words from '../js/lang/pt.js';

const link = (url, text) => `<a href="${url}">${text}</a>`;
const ages = BANDS.map(b => words.bands[b.id]);

export default {
  code: 'pt', html: 'pt-PT', locale: 'pt_PT', label: 'Português', path: 'pt/', manifest: 'manifest.pt.webmanifest',
  name: words.app,
  skip: 'Saltar para o conteúdo',
  home: 'Início',
  trouble: ['A atualizar os jogos…', 'Tenta de novo daqui a uns minutos.'],
  noscript: 'Os jogos precisam de JavaScript. Liga-o no teu navegador e abre esta página outra vez.',

  games: {
    title: 'Escolhe um jogo',
    play: 'Jogar', how: 'Como se joga',
    town: {
      name: 'Age of Quests', about: 'Constrói uma vila, da Idade das Trevas à Idade Imperial. Cada edifício começa com uma pergunta.',
      facts: 'Cerca de 2 h 40 min, ao teu ritmo.',
      picture: 'Uma vila ao pôr do sol, com um castelo, uma biblioteca, um moinho e um porto.',
    },
    football: {
      name: words.football.title, about: 'Vai da equipa da aldeia à grande taça. Cada passe, cada corte e cada remate é uma pergunta.',
      facts: 'Partidas de cerca de 4 minutos.',
      picture: 'Um campo de futebol visto de cima, em que os jogadores são caricas com cara.',
    },
    next: { name: 'Próximo jogo', about: 'Ainda é segredo.' },
  },

  ranking: {
    title: 'Uma classificação para todos os jogos',
    about: 'Começa um jogo e recebes um nome à sorte, como GuardanapoMaluco. Cada resposta certa dá-te pontos.',
  },

  calm: {
    title: 'Feito para jogar com calma',
    facts: questions => [
      ['Nada para comprar', 'Não há anúncios nem contas, e ninguém ganha por pagar.'],
      ['Perguntas para a tua idade', `Escolhes ${ages[0]}, ${ages[1]}, ${ages[2]} ou ${ages[3]}, e as perguntas mudam contigo.`],
      ['Sem pressa', 'Nenhuma resposta tem relógio. Para quando quiseres e continua noutro dia.'],
      [`Mais de ${questions} perguntas`, 'Geografia, história, ciência, arte e música, desporto, natureza e números.'],
    ],
    install: 'Instalar neste dispositivo',
  },

  footer: {
    label: 'Mais páginas',
    code: 'Ver o código',
    note: 'Um projeto independente. Não tem ligação à série Age of Empires nem à Microsoft.',
  },

  pages: {
    home: {
      slug: '',
      title: 'Jogos de perguntas grátis | Joga com o Conhecimento',
      description: 'Dois jogos calmos de cultura geral, a partir dos 6 anos. Constrói uma vila ou faz carreira no futebol a responder a perguntas. Grátis, sem anúncios nem registo.',
      heading: 'Jogos de perguntas em\u00a0que o\u00a0que\u00a0sabes te leva mais longe',
      intro: 'Constrói uma vila ou faz carreira no futebol, uma pergunta de cada vez. Grátis, sem anúncios e sem pressa, a partir dos 6 anos.',
      picture: 'Uma vila numa colina verde, com bonecos de madeira a jogar à bola ao lado.',
      faq: 'Perguntas frequentes',
      questions: [
        ['É mesmo grátis?', 'Sim. Não há nada para comprar e não há anúncios.'],
        ['Posso mudar a dificuldade das perguntas?', 'Sim, no menu de cada jogo, ao escolher outra idade. Nesse caso, esse jogo começa do princípio.'],
        ['As perguntas são as mesmas nos dois jogos?', 'São, mas cada jogo dá-te primeiro as que ainda não viste em nenhum deles.'],
        ['Posso jogar noutro dispositivo?', 'A tua vila, sim. No menu do Age of Quests, «Ver o meu código» transforma-a num código. No outro dispositivo, escolhe «Tenho um código» e cola-o. O teu nome, os teus pontos e, para já, a carreira de futebol ficam no dispositivo onde começaste.'],
        ['Para que servem os pontos?', `Para a classificação, que é a mesma em todos os jogos. Cada resposta certa vale ${POINTS} pontos, seja qual for a tua idade. Não compram nada e ninguém os pode comprar.`],
        ['Posso escolher o meu nome?', 'Não. Os jogos escolhem-no à sorte, para ninguém escrever o nome verdadeiro nem palavras feias. Nunca muda, a não ser que apagues os dados do navegador. Se já houver alguém com o mesmo, o teu leva um número.'],
        ['A minha vila ou a minha carreira podem desaparecer?', 'Podem, se apagares os dados do navegador ou jogares numa janela privada, porque só estão guardadas neste navegador. Alguns navegadores também apagam os dados de sites que não abres há algum tempo. Para não perderes a vila, guarda uma cópia do código dela.'],
        ['Funciona sem internet?', 'Sim, depois de o abrires uma vez com ligação.'],
        ['Como o instalo?', 'No menu do navegador, escolhe «Instalar» ou «Adicionar ao ecrã principal». No iPhone e no iPad, está no botão Partilhar.'],
        ['Encontrei um erro numa pergunta. E agora?', `Obrigado por reparares! Diz-nos ${link(LINKS.report, 'no GitHub')}. Essa página é pública e precisa de conta, por isso, se fores criança, pede ajuda a um adulto.`],
      ],
    },

    town: {
      slug: 'jogo-de-construir-cidades/', label: 'Age of Quests',
      title: 'Age of Quests: jogo de construir cidades com perguntas',
      description: 'Um jogo calmo de construir cidades com perguntas de cultura geral, da Idade das Trevas à Idade Imperial. Grátis, sem anúncios, a partir dos 6 anos.',
      heading: 'Age of Quests: constrói uma cidade com o que sabes',
      intro: 'Começas com uma casa e um campo vazio. Cada resposta certa dá início a uma obra, melhora um edifício ou leva a tua vila à Idade seguinte.',
      sections: [
        ['Como se joga?', 'Toca num terreno, escolhe Construir e responde a uma pergunta. Se acertares, a obra começa. Os edifícios produzem recursos, e com eles constróis mais, melhoras o que já tens e avanças de Idade.'],
        ['As quatro Idades', `A tua vila cresce da ${words.ages[0]} à ${words.ages[1]}, à ${words.ages[2]} e à ${words.ages[3]}. Cada uma traz novos edifícios e outra hora do dia, até a Grande Biblioteca abrir e a tua cidade ficar completa.`],
        ['Para que servem os soldados?', 'Para trazerem mais recursos. No Quartel, cada resposta certa treina mais soldados. Envia-os à caça, para trazerem cereal, ou, a partir da Idade Feudal, ao ataque a inimigos. Ninguém ataca a tua vila.'],
        ['Quanto tempo demora uma obra?', `${RULES.buildMinutes} minutos. Enquanto esperas, podes responder a mais perguntas: uma resposta certa tira ${RULES.speedUpRight * 100}% desse tempo e uma errada acrescenta ${RULES.slowDownWrong * 100}%.`],
        ['O que acontece se eu errar?', `Ao começar uma obra, nada: tentas outra pergunta. Ao acelerar, a obra demora um pouco mais. Ao melhorar um edifício, perdes ${RULES.evolveWrongLoss * 100}% do recurso que ele produz. Num ataque, um soldado volta para casa. Nunca perdes edifícios.`],
        ['A vila continua quando fecho o jogo?', 'Sim. As obras avançam e os edifícios continuam a produzir. Volta quando quiseres.'],
        ['Quanto tempo demora o jogo todo?', 'Cerca de 2 horas e 40 minutos se acertares em tudo, e mais se fores errando. Não tens de o fazer de uma só vez.'],
      ],
    },

    football: {
      slug: 'jogo-de-futebol/', label: words.football.title,
      title: 'Conhecimento Tático: jogo de futebol com perguntas',
      description: 'Leva um jogador da equipa da aldeia à Taça do Planeta. Cada passe, cada corte e cada remate é uma pergunta. Grátis, sem anúncios, a partir dos 6 anos.',
      heading: 'Conhecimento Tático: uma carreira no futebol feita de respostas certas',
      intro: 'Começas num campo enlameado de aldeia. As respostas certas fazem avançar a bola, marcam golos e recuperam-na, e os bons jogos trazem clubes melhores.',
      sections: [
        ['Como se joga uma partida?', `Um jogo tem ${MATCH.questions} perguntas e não tem relógio. Com a bola, escolhes a quem passar: cada lado tem o seu tema. Uma resposta certa aproxima a bola da baliza deles e, perto da baliza, é golo. Uma errada dá a bola à outra equipa, e aí uma resposta certa recupera-a. Se errares ${MATCH.theirSteps} seguidas enquanto a bola é deles, eles marcam.`],
        ['Como chego a um clube melhor?', `Com estrelas. Uma vitória vale ${STARS.win}, um empate ${STARS.draw} e uma derrota ${STARS.loss}, por isso avanças sempre. Com ${STARS_NEEDED} estrelas, um clube melhor convida-te. Depois de quatro clubes vem a Seleção Nacional e, com ela, a Taça do Planeta.`],
        ['Para que servem as moedas?', 'Para o aspeto do teu jogador: cabelo, chuteiras e festejos dos golos. Nunca ajudam a ganhar.'],
        ['E se eu perder um jogo da taça?', 'Podes repeti-lo, e a tua equipa ajuda-te um pouco mais de cada vez.'],
        ['Quanto tempo demora até levantar a taça?', 'Cerca de uma hora e meia se acertares na maioria das perguntas, e mais se fores errando. Um jogo dura uns 4 minutos, e podes parar em qualquer momento e continuar depois.'],
        ['Os clubes são verdadeiros?', 'Não. Os clubes, os jogadores e os países são todos inventados.'],
      ],
    },

    about: {
      slug: 'sobre-nos/', label: 'Sobre nós',
      title: 'Sobre nós | Joga com o Conhecimento',
      description: 'Quem faz o Joga com o Conhecimento e porquê: jogos de perguntas pequenos e calmos, sem nada para comprar, sem anúncios e com o código todo à vista.',
      heading: 'Sobre nós',
      intro: 'Joga com o Conhecimento é um sítio com jogos pequenos e calmos, em que avanças com o que sabes e com o que vais aprendendo.',
      sections: [
        ['Só para divertir', 'Não há nada para comprar, não há anúncios e ninguém ganha por pagar. Também não há pressa: os jogos esperam por ti.'],
        ['Também podes fazer coisas destas', `Queremos mostrar aos mais novos que é possível fazer jogos como estes. O código está todo à vista ${link(LINKS.code, 'no GitHub')}.`],
        ['Fala connosco', `Encontraste um erro ou tens uma ideia? Escreve-nos ${link(LINKS.report, 'no GitHub')}. Essa página é pública e precisa de conta, por isso não deixes lá dados pessoais. Se fores criança, pede ajuda a um adulto.`],
        ['Independente', 'Este projeto não tem ligação à série Age of Empires nem à Microsoft. Os clubes, os jogadores e os países do Conhecimento Tático são inventados.'],
      ],
    },

    privacy: {
      slug: 'privacidade/', label: 'Privacidade',
      title: 'Política de privacidade | Joga com o Conhecimento',
      description: 'O Joga com o Conhecimento nunca pergunta quem és: sem contas, anúncios nem cookies. A classificação só recebe um nome à sorte e os teus pontos.',
      heading: 'Política de privacidade',
      intro: '<b>Em poucas palavras: não sabemos quem és.</b> Não há contas, anúncios nem cookies. Para a classificação, o teu dispositivo envia um nome à sorte e os teus pontos. Também contamos as visitas, sem saber quem as fez.',
      sections: [
        ['O que fica no teu dispositivo', 'A tua vila, a tua carreira de futebol, as faixas etárias que escolheste, o último idioma que usaste e uma cópia dos jogos para funcionarem sem internet. Fica tudo guardado no teu navegador. Só nos é enviado o que explicamos a seguir.'],
        ['O que vai para a classificação', 'Quando começas um jogo, recebes um nome à sorte, como GuardanapoMaluco. A partir da primeira resposta certa, a classificação guarda esse nome, os teus pontos, quando entraste, quando pontuaste pela última vez e uma chave aleatória que prova que os pontos são teus. Toda a gente pode ver o nome e os pontos. A tua faixa etária e as tuas respostas nunca são enviadas.'],
        ['Sair da classificação', 'Abre a classificação e escolhe «Sair da classificação». O teu nome, os pontos e a chave são apagados de lá, e podes continuar a jogar sem ela.'],
        ['Como contamos as visitas', 'Para sabermos quantas pessoas vêm cá, e de que países, cada visita soma um a alguns totais do dia: o fuso horário do teu dispositivo, que indica o país; se é um telemóvel, um tablet ou um computador; o idioma; a primeira página que abriste; o tipo de sítio de onde vieste, como o Google; e os jogos que abres. Só guardamos os totais. Não guardamos o teu endereço IP nem nada que te distinga das outras pessoas, e não deixamos nada no teu dispositivo para te contar. Se o teu navegador pedir aos sites para não te seguirem, a tua visita não é contada.'],
        ['Onde estão a classificação e os totais', `Numa base de dados na Supabase, uma empresa que trata de bases de dados. Quando o teu dispositivo fala com ela, a Supabase recebe o teu endereço IP, como acontece em qualquer site. Lê a ${link(LINKS.database, 'política de privacidade da Supabase')}.`],
        ['O código da tua vila', 'Contém a tua vila, a faixa etária e as perguntas que já viste. Não leva nome nem contactos, e só sai do teu dispositivo se o partilhares.'],
        ['Onde estão os jogos', `Os jogos estão alojados no GitHub Pages. Quando os abres, o GitHub recebe o teu endereço IP, como acontece em qualquer site, e guarda-o por segurança. Nós não vemos esses registos. Lê a ${link(LINKS.host, 'declaração de privacidade do GitHub')}.`],
        ['Crianças', 'Os jogos nunca pedem nome, email, fotografia nem outros dados pessoais. Só perguntam a faixa etária, para escolher a dificuldade das perguntas.'],
        ['Apagar tudo', '«Começar de novo», no menu de cada jogo, apaga a tua vila ou a tua carreira. Para apagar também o nome, os pontos, o idioma e a cópia dos jogos, sai primeiro da classificação e depois limpa os dados deste site no navegador. Sem a chave, ninguém consegue saber qual era o teu nome na classificação.'],
        ['Dúvidas', `Escreve-nos ${link(LINKS.report, 'no GitHub')}. Essa página é pública, por isso não deixes lá dados pessoais. O que lá escreveres segue as regras do próprio GitHub.`],
        ['Alterações', 'Se alguma coisa mudar, esta página vai dizê-lo. Última atualização: 26 de dezembro de 2026.'],
      ],
    },
  },
};
