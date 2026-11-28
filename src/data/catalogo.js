// =====================================================================
// Catálogo de alimentos do Freshly.
//
// Cada item tem:
//  - id: identificador fixo (vai para o banco em alimentos.catalogo_id)
//  - nome, sinonimos: o que a busca encontra (sem se importar com acento)
//  - categoria, emoji, local (onde costuma ficar), unidade
//  - dias: prazo estimado por local, em dias, a partir de hoje. Só existe
//    quando há uma referência de armazenamento caseiro para o alimento.
//    Sem o local na tabela, o app pede a data.
//  - embalagem: true quando tem data impressa (o app pede essa data)
//  - diasAberto: quantos dias dura depois de aberto (só quando conhecido)
//  - risco: 'alto' para carnes, peixes e sobras sem data impressa. Para eles
//    o app não deixa passar do prazo estimado.
//  - receita: a chave das receitas que este alimento satisfaz
//
// De onde vêm os prazos: tabela de armazenamento caseiro da Universidade
// de Nebraska–Lincoln, baseada no FoodKeeper (USDA). O app usa sempre o
// MENOR valor de cada faixa, porque a cozinha brasileira costuma ser mais
// quente do que a da tabela. A data aparece como "prazo estimado": a
// pessoa confere e ajusta.
// =====================================================================

const G = 'Geladeira'
const F = 'Freezer'
const D = 'Despensa'

const item = (id, nome, categoria, emoji, local, dias = {}, extra = {}) => ({
  id, nome, categoria, emoji, local, dias, unidade: 'un', sinonimos: [], embalagem: false, ...extra,
})

// Frutas, legumes e verduras: o que mais estraga e não tem data impressa
const FRUTAS = [
  item('banana', 'Banana', 'Frutas', '🍌', D, { [F]: 60 }, { sinonimos: ['banana prata', 'banana nanica'], receita: 'banana' }),
  item('maca', 'Maçã', 'Frutas', '🍎', G, { [D]: 7, [G]: 21 }, { receita: 'maca' }),
  item('laranja', 'Laranja', 'Frutas', '🍊', D, { [D]: 7, [G]: 14 }),
  item('limao', 'Limão', 'Frutas', '🍋', D, { [D]: 7, [G]: 14 }),
  item('tangerina', 'Tangerina', 'Frutas', '🍊', D, { [D]: 5, [G]: 10 }, { sinonimos: ['mexerica', 'bergamota', 'ponca'] }),
  item('uva', 'Uva', 'Frutas', '🍇', G, { [G]: 3 }),
  item('morango', 'Morango', 'Frutas', '🍓', G, { [G]: 3, [F]: 180 }, { unidade: 'pacote', receita: 'morango' }),
  item('abacaxi', 'Abacaxi', 'Frutas', '🍍', D, { [D]: 1, [G]: 5 }),
  item('mamao', 'Mamão', 'Frutas', '🥭', D, {}, { sinonimos: ['papaia', 'formosa'], receita: 'mamao' }),
  item('manga', 'Manga', 'Frutas', '🥭', D, {}, { receita: 'manga' }),
  item('melancia', 'Melancia', 'Frutas', '🍉', D, {}),
  item('melao', 'Melão', 'Frutas', '🍈', D, {}),
  item('abacate', 'Abacate', 'Frutas', '🥑', D, { [G]: 3 }, { sinonimos: ['avocado'] }),
  item('pera', 'Pera', 'Frutas', '🍐', D, { [D]: 3, [G]: 5 }),
  item('kiwi', 'Kiwi', 'Frutas', '🥝', G, { [D]: 3, [G]: 7 }),
  item('pessego', 'Pêssego', 'Frutas', '🍑', D, { [D]: 1, [G]: 3 }),
  item('ameixa', 'Ameixa', 'Frutas', '🍑', G, { [G]: 3 }),
  item('cereja', 'Cereja', 'Frutas', '🍒', G, { [G]: 4 }),
  item('goiaba', 'Goiaba', 'Frutas', '🍐', D, {}),
  item('maracuja', 'Maracujá', 'Frutas', '🍋', D, {}),
  item('caqui', 'Caqui', 'Frutas', '🍅', D, {}),
  item('coco', 'Coco', 'Frutas', '🥥', D, {}),
  item('polpa-fruta', 'Polpa de fruta', 'Congelados', '🧊', F, {}, { embalagem: true, sinonimos: ['polpa'] }),
]

const VERDURAS = [
  item('alface', 'Alface', 'Legumes e verduras', '🥬', G, { [G]: 3 }, { sinonimos: ['alface americana', 'alface crespa'], receita: 'alface' }),
  item('rucula', 'Rúcula', 'Legumes e verduras', '🥬', G, { [G]: 3 }, { receita: 'rucula' }),
  item('espinafre', 'Espinafre', 'Legumes e verduras', '🥬', G, { [G]: 3 }, { receita: 'espinafre' }),
  item('couve', 'Couve', 'Legumes e verduras', '🥬', G, { [G]: 3 }, { sinonimos: ['couve manteiga'], receita: 'couve' }),
  item('agriao', 'Agrião', 'Legumes e verduras', '🥬', G, { [G]: 3 }),
  item('cheiro-verde', 'Cheiro-verde', 'Legumes e verduras', '🌿', G, { [G]: 5 }, { sinonimos: ['salsinha', 'salsa', 'cebolinha', 'coentro'] }),
  item('manjericao', 'Manjericão', 'Legumes e verduras', '🌿', G, { [G]: 3 }),
  item('tomate', 'Tomate', 'Legumes e verduras', '🍅', D, { [D]: 7, [G]: 1 }, { sinonimos: ['tomate cereja', 'tomate italiano'], receita: 'tomate' }),
  item('cebola', 'Cebola', 'Legumes e verduras', '🧅', D, { [D]: 30 }, { sinonimos: ['cebola roxa'], receita: 'cebola' }),
  item('alho', 'Alho', 'Legumes e verduras', '🧄', D, {}, { receita: 'alho' }),
  item('batata', 'Batata', 'Legumes e verduras', '🥔', D, { [D]: 14 }, { sinonimos: ['batata inglesa'], receita: 'batata' }),
  item('batata-doce', 'Batata-doce', 'Legumes e verduras', '🍠', D, { [D]: 14 }),
  item('mandioca', 'Mandioca', 'Legumes e verduras', '🥔', D, {}, { sinonimos: ['aipim', 'macaxeira'] }),
  item('mandioquinha', 'Mandioquinha', 'Legumes e verduras', '🥕', G, { [G]: 5 }, { sinonimos: ['batata baroa', 'batata salsa'], receita: 'mandioquinha' }),
  item('inhame', 'Inhame', 'Legumes e verduras', '🥔', D, { [D]: 7 }, { sinonimos: ['cara'] }),
  item('cenoura', 'Cenoura', 'Legumes e verduras', '🥕', G, { [G]: 14 }, { receita: 'cenoura' }),
  item('beterraba', 'Beterraba', 'Legumes e verduras', '🥕', G, { [G]: 14 }),
  item('abobrinha', 'Abobrinha', 'Legumes e verduras', '🥒', G, { [G]: 4 }, { receita: 'abobrinha' }),
  item('abobora', 'Abóbora', 'Legumes e verduras', '🎃', D, { [D]: 30 }, { sinonimos: ['jerimum', 'moranga', 'cabotia'] }),
  item('pepino', 'Pepino', 'Legumes e verduras', '🥒', G, { [G]: 4 }, { receita: 'pepino' }),
  item('pimentao', 'Pimentão', 'Legumes e verduras', '🫑', G, {}, { receita: 'pimentao' }),
  item('berinjela', 'Berinjela', 'Legumes e verduras', '🍆', G, { [G]: 4 }),
  item('chuchu', 'Chuchu', 'Legumes e verduras', '🥒', G, { [G]: 7 }, { receita: 'chuchu' }),
  item('brocolis', 'Brócolis', 'Legumes e verduras', '🥦', G, { [G]: 3 }, { receita: 'brocolis' }),
  item('couve-flor', 'Couve-flor', 'Legumes e verduras', '🥦', G, { [G]: 7 }),
  item('repolho', 'Repolho', 'Legumes e verduras', '🥬', G, { [G]: 14 }),
  item('vagem', 'Vagem', 'Legumes e verduras', '🫛', G, { [G]: 3 }),
  item('quiabo', 'Quiabo', 'Legumes e verduras', '🫛', G, { [G]: 2 }),
  item('milho-verde', 'Milho verde', 'Legumes e verduras', '🌽', G, { [G]: 1 }, { sinonimos: ['espiga de milho'], receita: 'milho' }),
  item('cogumelo', 'Cogumelo', 'Legumes e verduras', '🍄', G, {}, { sinonimos: ['champignon', 'shimeji', 'shitake'], receita: 'cogumelo' }),
  item('gengibre', 'Gengibre', 'Legumes e verduras', '🫚', G, { [D]: 7, [G]: 21 }),
  item('ervilha-fresca', 'Ervilha fresca', 'Legumes e verduras', '🫛', G, { [G]: 3 }, { receita: 'ervilha' }),
]

// Com data impressa: o app pede a data da embalagem
const LATICINIOS = [
  item('leite', 'Leite', 'Laticínios', '🥛', G, {}, { embalagem: true, diasAberto: 3, unidade: 'L', sinonimos: ['leite integral', 'leite desnatado', 'leite semidesnatado'], receita: 'leite' }),
  item('iogurte', 'Iogurte', 'Laticínios', '🥣', G, {}, { embalagem: true, sinonimos: ['iogurte natural', 'iogurte grego', 'danone'], receita: 'iogurte' }),
  item('queijo-mussarela', 'Queijo mussarela', 'Laticínios', '🧀', G, {}, { embalagem: true, unidade: 'g', sinonimos: ['mussarela', 'muçarela'], receita: 'queijo' }),
  item('queijo-minas', 'Queijo minas', 'Laticínios', '🧀', G, {}, { embalagem: true, sinonimos: ['queijo frescal', 'queijo branco'], receita: 'queijo' }),
  item('queijo-prato', 'Queijo prato', 'Laticínios', '🧀', G, {}, { embalagem: true, unidade: 'g', receita: 'queijo' }),
  item('queijo-parmesao', 'Queijo parmesão', 'Laticínios', '🧀', G, {}, { embalagem: true, sinonimos: ['parmesao', 'queijo ralado'], receita: 'queijo' }),
  item('requeijao', 'Requeijão', 'Laticínios', '🧀', G, {}, { embalagem: true, sinonimos: ['catupiry'] }),
  item('ricota', 'Ricota', 'Laticínios', '🧀', G, {}, { embalagem: true }),
  item('manteiga', 'Manteiga', 'Laticínios', '🧈', G, {}, { embalagem: true }),
  item('margarina', 'Margarina', 'Laticínios', '🧈', G, {}, { embalagem: true }),
  item('creme-de-leite', 'Creme de leite', 'Laticínios', '🥛', D, {}, { embalagem: true, diasAberto: 3 }),
  item('leite-condensado', 'Leite condensado', 'Laticínios', '🥛', D, {}, { embalagem: true }),
  item('ovo', 'Ovos', 'Outros', '🥚', G, {}, { embalagem: true, unidade: 'un', sinonimos: ['ovo', 'ovos caipira', 'duzia de ovos'], receita: 'ovo' }),
]

// Carnes e peixes sem embalagem: risco alto, o app não passa do prazo estimado
const CARNES = [
  item('carne-moida', 'Carne moída', 'Carnes', '🥩', G, { [G]: 1, [F]: 90 }, { risco: 'alto', unidade: 'kg', receita: 'carne' }),
  item('carne-bovina', 'Carne bovina', 'Carnes', '🥩', G, { [G]: 3, [F]: 120 }, { risco: 'alto', unidade: 'kg', sinonimos: ['bife', 'patinho', 'acem', 'alcatra', 'contrafile', 'picanha', 'musculo', 'coxao mole'], receita: 'carne' }),
  item('frango', 'Frango', 'Carnes', '🍗', G, { [G]: 1, [F]: 180 }, { risco: 'alto', unidade: 'kg', sinonimos: ['peito de frango', 'coxa de frango', 'sobrecoxa', 'file de frango', 'asa de frango', 'frango inteiro'], receita: 'frango' }),
  item('carne-porco', 'Carne de porco', 'Carnes', '🥩', G, { [G]: 3, [F]: 120 }, { risco: 'alto', unidade: 'kg', sinonimos: ['lombo', 'bisteca', 'costelinha', 'pernil'] }),
  item('peixe', 'Peixe', 'Carnes', '🐟', G, { [G]: 1, [F]: 60 }, { risco: 'alto', unidade: 'kg', sinonimos: ['tilapia', 'salmao', 'merluza', 'pescada', 'file de peixe', 'sardinha fresca'] }),
  item('camarao', 'Camarão', 'Carnes', '🍤', G, { [G]: 1, [F]: 90 }, { risco: 'alto', unidade: 'kg' }),
  item('linguica', 'Linguiça', 'Carnes', '🌭', G, { [G]: 1, [F]: 30 }, { risco: 'alto', unidade: 'kg', sinonimos: ['linguica toscana', 'linguica calabresa'], receita: 'linguica' }),
  item('figado', 'Fígado', 'Carnes', '🥩', G, { [G]: 1, [F]: 90 }, { risco: 'alto', unidade: 'kg' }),
  // Industrializados: data impressa
  item('presunto', 'Presunto', 'Carnes', '🥓', G, {}, { embalagem: true, unidade: 'g', receita: 'presunto' }),
  item('peito-peru', 'Peito de peru', 'Carnes', '🥓', G, {}, { embalagem: true, unidade: 'g' }),
  item('mortadela', 'Mortadela', 'Carnes', '🥓', G, {}, { embalagem: true, unidade: 'g' }),
  item('salame', 'Salame', 'Carnes', '🥓', G, {}, { embalagem: true, unidade: 'g' }),
  item('bacon', 'Bacon', 'Carnes', '🥓', G, {}, { embalagem: true, unidade: 'g' }),
  item('salsicha', 'Salsicha', 'Carnes', '🌭', G, {}, { embalagem: true }),
  item('hamburguer', 'Hambúrguer', 'Congelados', '🍔', F, {}, { embalagem: true }),
  item('nuggets', 'Nuggets', 'Congelados', '🍗', F, {}, { embalagem: true }),
]

const DESPENSA = [
  item('pao-frances', 'Pão francês', 'Grãos e massas', '🥖', D, { [D]: 2, [F]: 60 }, { sinonimos: ['pao', 'pao de sal', 'cacetinho', 'paes'], receita: 'pao' }),
  item('pao-forma', 'Pão de forma', 'Grãos e massas', '🍞', D, {}, { embalagem: true, sinonimos: ['pao integral'], receita: 'pao' }),
  item('pao-queijo', 'Pão de queijo', 'Congelados', '🧀', F, {}, { embalagem: true }),
  item('bolo', 'Bolo', 'Grãos e massas', '🍰', D, { [D]: 3, [G]: 5 }),
  item('torrada', 'Torrada', 'Grãos e massas', '🍞', D, {}, { embalagem: true }),
  item('biscoito', 'Biscoito', 'Grãos e massas', '🍪', D, {}, { embalagem: true, sinonimos: ['bolacha'] }),
  item('arroz', 'Arroz', 'Grãos e massas', '🍚', D, {}, { embalagem: true, unidade: 'kg', sinonimos: ['arroz branco', 'arroz integral'] }),
  item('feijao', 'Feijão', 'Grãos e massas', '🫘', D, {}, { embalagem: true, unidade: 'kg', sinonimos: ['feijao preto', 'feijao carioca'] }),
  item('macarrao', 'Macarrão', 'Grãos e massas', '🍝', D, {}, { embalagem: true, unidade: 'pacote', sinonimos: ['massa', 'espaguete', 'penne', 'lasanha seca'] }),
  item('farinha-trigo', 'Farinha de trigo', 'Grãos e massas', '🌾', D, {}, { embalagem: true, unidade: 'kg', sinonimos: ['farinha'] }),
  item('farinha-mandioca', 'Farinha de mandioca', 'Grãos e massas', '🌾', D, {}, { embalagem: true, unidade: 'kg', sinonimos: ['farofa pronta'] }),
  item('fuba', 'Fubá', 'Grãos e massas', '🌽', D, {}, { embalagem: true, unidade: 'kg' }),
  item('aveia', 'Aveia', 'Grãos e massas', '🥣', D, {}, { embalagem: true, sinonimos: ['granola'] }),
  item('cafe', 'Café', 'Bebidas', '☕', D, {}, { embalagem: true }),
  item('acucar', 'Açúcar', 'Outros', '🧂', D, {}, { embalagem: true, unidade: 'kg' }),
  item('oleo', 'Óleo', 'Outros', '🫗', D, {}, { embalagem: true, sinonimos: ['oleo de soja'] }),
  item('azeite', 'Azeite', 'Outros', '🫒', D, {}, { embalagem: true }),
  item('molho-tomate', 'Molho de tomate', 'Outros', '🥫', D, {}, { embalagem: true, diasAberto: 3, sinonimos: ['extrato de tomate', 'polpa de tomate'] }),
  item('milho-lata', 'Milho em lata', 'Outros', '🥫', D, {}, { embalagem: true, sinonimos: ['milho enlatado'], receita: 'milho' }),
  item('ervilha-lata', 'Ervilha em lata', 'Outros', '🥫', D, {}, { embalagem: true, receita: 'ervilha' }),
  item('atum', 'Atum em lata', 'Outros', '🥫', D, {}, { embalagem: true, sinonimos: ['atum', 'sardinha em lata'] }),
  item('maionese', 'Maionese', 'Outros', '🥫', G, {}, { embalagem: true }),
  item('ketchup', 'Ketchup', 'Outros', '🥫', G, {}, { embalagem: true, sinonimos: ['mostarda'] }),
  item('azeitona', 'Azeitona', 'Outros', '🫒', G, {}, { embalagem: true }),
  item('geleia', 'Geleia', 'Outros', '🍯', G, {}, { embalagem: true }),
  item('mel', 'Mel', 'Outros', '🍯', D, {}, { embalagem: true }),
  item('chocolate', 'Chocolate', 'Outros', '🍫', D, {}, { embalagem: true, sinonimos: ['achocolatado', 'nescau', 'toddy'] }),
  item('tofu', 'Tofu', 'Outros', '🧈', G, {}, { embalagem: true }),
  item('suco-natural', 'Suco natural', 'Bebidas', '🧃', G, { [G]: 2 }, { unidade: 'L', sinonimos: ['suco de laranja natural'] }),
  item('suco-caixa', 'Suco de caixinha', 'Bebidas', '🧃', D, {}, { embalagem: true, unidade: 'L', sinonimos: ['suco'] }),
  item('refrigerante', 'Refrigerante', 'Bebidas', '🥤', D, {}, { embalagem: true, unidade: 'L' }),
  item('cerveja', 'Cerveja', 'Bebidas', '🍺', G, {}, { embalagem: true }),
  item('vinho', 'Vinho', 'Bebidas', '🍷', D, {}, { embalagem: true }),
  item('agua-coco', 'Água de coco', 'Bebidas', '🥥', G, {}, { embalagem: true, unidade: 'L' }),
  item('pizza-congelada', 'Pizza congelada', 'Congelados', '🍕', F, {}, { embalagem: true, sinonimos: ['pizza'] }),
  item('lasanha-congelada', 'Lasanha congelada', 'Congelados', '🍝', F, {}, { embalagem: true }),
  item('sorvete', 'Sorvete', 'Congelados', '🍨', F, {}, { embalagem: true }),
  item('legumes-congelados', 'Legumes congelados', 'Congelados', '🥦', F, {}, { embalagem: true, sinonimos: ['seleta de legumes'] }),
]

// Sobras: risco alto, 3 dias na geladeira ou 2 meses no freezer
const sobra = (id, nome, emoji, receita) =>
  item(`sobra-${id}`, `Sobra de ${nome}`, 'Sobras', emoji, G, { [G]: 3, [F]: 60 }, { risco: 'alto', unidade: 'un', sobra: true, receita })

export const SOBRAS = [
  sobra('arroz', 'arroz', '🍚', 'arroz'),
  sobra('feijao', 'feijão', '🫘', 'feijao'),
  sobra('macarrao', 'macarrão', '🍝'),
  sobra('carne', 'carne', '🥩', 'carne'),
  sobra('frango', 'frango', '🍗', 'frango'),
  sobra('legumes', 'legumes', '🥕'),
  sobra('sopa', 'sopa', '🥣'),
  sobra('prato', 'prato pronto', '🍲'),
]

export const CATALOGO = [...FRUTAS, ...VERDURAS, ...LATICINIOS, ...CARNES, ...DESPENSA, ...SOBRAS]

export const CATALOGO_POR_ID = Object.fromEntries(CATALOGO.map((i) => [i.id, i]))

export const FONTE_PRAZOS = {
  texto: 'Fonte: tabela de armazenamento caseiro da Univ. de Nebraska, baseada no FoodKeeper (USDA)',
  url: 'https://www.foodsafety.gov/keep-food-safe/foodkeeper-app',
}
