// Receitas simples do Freshly.
// - principais: a receita só é sugerida se a pessoa tiver pelo menos um destes alimentos.
// - ingredientes: tudo que o modo de preparo usa. O que não estiver cadastrado
//   aparece em "Você também vai precisar de".
// - seTiver: ingredientes opcionais, que deixam a receita melhor mas não são obrigatórios.
// Cada ingrediente tem um nome (o que aparece na tela) e "chaves": palavras sem
// acento usadas para achar o alimento cadastrado (ex.: "Peito de frango" acha "frango").
import { normalizar } from './categorias'

const i = (nome, chaves = [normalizar(nome)]) => ({ nome, chaves })

const FRUTAS = ['banana', 'morango', 'maca', 'manga', 'mamao']
const LEGUMES_SOPA = ['cenoura', 'batata', 'abobrinha', 'chuchu', 'mandioquinha']
const LEGUMES_SALTEADO = ['brocolis', 'cenoura', 'pimentao', 'abobrinha']

export const RECEITAS = [
  {
    id: 'molho-tomate', nome: 'Molho de tomate caseiro', emoji: '🍅', minutos: 20, dificuldade: 'Fácil', tags: ['Saudáveis'],
    principais: ['tomate'],
    ingredientes: [i('tomate'), i('cebola'), i('alho'), i('azeite'), i('sal')],
    seTiver: [i('manjericão')],
    passos: [
      'Pique os tomates, a cebola e o alho.',
      'Refogue a cebola e o alho no azeite até dourar.',
      'Junte os tomates, tempere com sal e cozinhe em fogo baixo por 15 minutos, amassando com a colher.',
      'Se tiver manjericão, junte no final. O molho dura 5 dias na geladeira ou 3 meses no freezer.',
    ],
  },
  {
    id: 'salada-folhas', nome: 'Salada de folhas', emoji: '🥗', minutos: 10, dificuldade: 'Fácil', tags: ['Rápidas', 'Saudáveis'],
    principais: ['alface', 'rucula'],
    ingredientes: [i('alface ou rúcula', ['alface', 'rucula']), i('azeite'), i('limão'), i('sal')],
    seTiver: [i('tomate'), i('pepino'), i('cenoura')],
    passos: [
      'Lave e seque bem as folhas.',
      'Se tiver tomate, pepino ou cenoura, corte em fatias (ou rale a cenoura) e junte às folhas.',
      'Tempere só na hora de servir, com azeite, limão e sal.',
    ],
  },
  {
    id: 'omelete', nome: 'Omelete de legumes', emoji: '🍳', minutos: 15, dificuldade: 'Fácil', tags: ['Rápidas'],
    principais: ['ovo'],
    ingredientes: [i('ovos', ['ovo']), i('sal'), i('óleo ou manteiga', ['oleo', 'manteiga'])],
    seTiver: [i('tomate'), i('cebola'), i('pimentão'), i('espinafre'), i('queijo'), i('presunto')],
    passos: [
      'Bata 2 ou 3 ovos com uma pitada de sal.',
      'Pique o que tiver entre tomate, cebola, pimentão, espinafre, queijo e presunto, e misture aos ovos.',
      'Despeje numa frigideira untada com óleo ou manteiga, tampe e cozinhe em fogo baixo até firmar.',
    ],
  },
  {
    id: 'vitamina', nome: 'Vitamina de frutas', emoji: '🥤', minutos: 5, dificuldade: 'Fácil', tags: ['Rápidas', 'Saudáveis'],
    principais: FRUTAS,
    ingredientes: [i('frutas (banana, morango, maçã, manga ou mamão)', FRUTAS), i('leite ou iogurte', ['leite', 'iogurte'])],
    seTiver: [i('aveia'), i('mel')],
    passos: [
      'Descasque e corte as frutas maduras.',
      'Bata no liquidificador com 1 copo de leite ou iogurte.',
      'Se quiser, junte 1 colher de aveia ou de mel e bata de novo.',
      'Dica: banana muito madura pode ir para o freezer e virar vitamina depois.',
    ],
  },
  {
    id: 'sopa-legumes', nome: 'Sopa de legumes', emoji: '🥣', minutos: 35, dificuldade: 'Fácil', tags: ['Saudáveis'],
    principais: LEGUMES_SOPA,
    ingredientes: [i('legumes (cenoura, batata, abobrinha, chuchu ou mandioquinha)', LEGUMES_SOPA), i('cebola'), i('azeite'), i('sal')],
    seTiver: [i('frango')],
    passos: [
      'Pique a cebola e os legumes em cubos.',
      'Refogue a cebola no azeite, junte os legumes, cubra com água e tempere com sal.',
      'Se tiver frango, corte em cubos pequenos e cozinhe junto.',
      'Cozinhe por 25 minutos, até os legumes ficarem macios. Bata metade no liquidificador para engrossar.',
    ],
  },
  {
    id: 'arroz-forno', nome: 'Arroz de forno', emoji: '🍚', minutos: 35, dificuldade: 'Fácil', tags: [],
    principais: ['arroz'],
    ingredientes: [i('arroz cozido', ['arroz']), i('creme de leite', ['creme']), i('queijo', ['queijo', 'mussarela'])],
    seTiver: [i('frango'), i('presunto'), i('tomate'), i('milho'), i('ervilha')],
    passos: [
      'Separe cerca de 3 xícaras de arroz já cozido (a sobra do dia anterior é perfeita).',
      'Se tiver, junte frango cozido e desfiado, presunto e tomate picados, milho ou ervilha.',
      'Misture tudo com o creme de leite e coloque num refratário.',
      'Cubra com o queijo e leve ao forno a 200°C por 20 minutos, até gratinar.',
    ],
  },
  {
    id: 'frango-legumes', nome: 'Frango salteado com legumes', emoji: '🍗', minutos: 25, dificuldade: 'Média', tags: ['Saudáveis'],
    principais: ['frango'],
    ingredientes: [i('frango'), i('legumes (brócolis, cenoura, pimentão ou abobrinha)', LEGUMES_SALTEADO), i('alho'), i('shoyu'), i('sal'), i('óleo', ['oleo'])],
    seTiver: [i('cebola')],
    passos: [
      'Corte o frango em tiras e tempere com sal e alho amassado.',
      'Doure o frango numa frigideira bem quente com um fio de óleo e reserve.',
      'Na mesma frigideira, salteie os legumes picados por 5 minutos (junte a cebola em pétalas, se tiver).',
      'Volte o frango para a frigideira, junte 2 colheres de shoyu e misture.',
    ],
  },
  {
    id: 'pao-rabanada', nome: 'Rabanada de pão amanhecido', emoji: '🍞', minutos: 15, dificuldade: 'Fácil', tags: ['Rápidas'],
    principais: ['pao'],
    ingredientes: [i('pão', ['pao']), i('leite'), i('ovo'), i('açúcar'), i('canela'), i('óleo', ['oleo'])],
    seTiver: [],
    passos: [
      'Corte o pão amanhecido em fatias grossas.',
      'Passe cada fatia rapidamente no leite e depois no ovo batido.',
      'Frite em óleo quente até dourar dos dois lados (ou asse a 200°C).',
      'Passe as fatias no açúcar misturado com canela.',
    ],
  },
  {
    id: 'macarrao-alho', nome: 'Macarrão alho e óleo com legumes', emoji: '🍝', minutos: 20, dificuldade: 'Fácil', tags: ['Rápidas'],
    principais: ['macarrao'],
    ingredientes: [i('macarrão'), i('alho'), i('azeite'), i('sal')],
    seTiver: [i('brócolis'), i('tomate'), i('abobrinha'), i('cogumelo')],
    passos: [
      'Cozinhe o macarrão em água fervente com sal e escorra.',
      'Doure 3 dentes de alho fatiados no azeite.',
      'Se tiver brócolis, tomate, abobrinha ou cogumelo, pique e refogue junto com o alho por 3 minutos.',
      'Misture o macarrão e sirva.',
    ],
  },
  {
    id: 'bolo-banana', nome: 'Bolo de banana madura', emoji: '🍌', minutos: 45, dificuldade: 'Média', tags: [],
    principais: ['banana'],
    ingredientes: [i('banana'), i('ovos', ['ovo']), i('farinha de trigo ou aveia', ['farinha', 'aveia']), i('açúcar'), i('óleo', ['oleo']), i('fermento')],
    seTiver: [],
    passos: [
      'Amasse 3 bananas bem maduras.',
      'Misture com 2 ovos, meia xícara de óleo, meia de açúcar e 1 xícara de farinha de trigo ou aveia.',
      'Junte 1 colher de sopa de fermento por último, mexendo devagar.',
      'Asse em forma untada a 180°C por cerca de 35 minutos.',
    ],
  },
  {
    id: 'iogurte-frutas', nome: 'Pote de iogurte com frutas', emoji: '🍓', minutos: 5, dificuldade: 'Fácil', tags: ['Rápidas', 'Saudáveis'],
    principais: ['iogurte', ...FRUTAS],
    ingredientes: [i('iogurte'), i('frutas (banana, morango, maçã, manga ou mamão)', FRUTAS)],
    seTiver: [i('aveia ou granola', ['aveia', 'granola']), i('mel')],
    passos: [
      'Pique as frutas.',
      'Monte num pote em camadas: iogurte, frutas e, se tiver, aveia ou granola.',
      'Finalize com um fio de mel, se quiser.',
    ],
  },
  {
    id: 'mexido-carne', nome: 'Mexidão de arroz e feijão', emoji: '🍲', minutos: 20, dificuldade: 'Fácil', tags: ['Rápidas'],
    principais: ['arroz', 'feijao'],
    ingredientes: [i('arroz cozido', ['arroz']), i('feijão cozido', ['feijao']), i('cebola'), i('óleo', ['oleo']), i('farinha de mandioca', ['mandioca'])],
    seTiver: [i('carne'), i('linguiça'), i('couve'), i('ovo')],
    passos: [
      'Pique a cebola e refogue no óleo. Se tiver carne ou linguiça, pique e doure junto.',
      'Junte o arroz e o feijão já cozidos e mexa bem.',
      'Se tiver couve, corte em tiras finas e misture. Se tiver ovo, abra um espaço na panela e mexa o ovo ali.',
      'Desligue o fogo e finalize com farinha de mandioca aos poucos, até ficar no ponto que você gosta.',
    ],
  },
]
