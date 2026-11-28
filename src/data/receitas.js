// Receitas simples.
// - principais: pelo menos um precisa estar em casa para a receita ser sugerida.
// - opcionais: entram na conta se estiverem em casa, mas sozinhos não sugerem a receita.
// - extras: básicos de casa ou de despensa (quase nunca vencem) e não entram no cruzamento.
// As chaves ficam sem acento e em minúsculas; o nome para mostrar vem de NOME_INGREDIENTE.
export const RECEITAS = [
  {
    id: 'molho-tomate', nome: 'Molho de tomate caseiro', emoji: '🍅', minutos: 20, dificuldade: 'Fácil', tags: ['Saudáveis'],
    principais: ['tomate'], opcionais: ['cebola', 'alho'], extras: ['azeite', 'sal', 'manjericão'],
    passos: ['Pique os tomates, a cebola e o alho.', 'Refogue a cebola e o alho no azeite até dourar.', 'Junte os tomates, tempere com sal e cozinhe em fogo baixo por 15 minutos, amassando.', 'Finalize com manjericão. Dura 5 dias na geladeira ou 3 meses no freezer.'],
  },
  {
    id: 'salada-folhas', nome: 'Salada de folhas', emoji: '🥗', minutos: 10, dificuldade: 'Fácil', tags: ['Rápidas', 'Saudáveis'],
    principais: ['alface', 'rucula'], opcionais: ['tomate', 'pepino', 'cenoura'], extras: ['azeite', 'limão', 'sal'],
    passos: ['Lave e seque bem as folhas.', 'Corte os legumes que tiver em casa.', 'Tempere na hora com azeite, limão e sal.'],
  },
  {
    id: 'omelete', nome: 'Omelete de legumes', emoji: '🍳', minutos: 15, dificuldade: 'Fácil', tags: ['Rápidas'],
    principais: ['ovo'], opcionais: ['tomate', 'cebola', 'queijo', 'espinafre', 'pimentao', 'presunto'], extras: ['sal', 'óleo'],
    passos: ['Bata 2 ou 3 ovos com sal.', 'Pique os legumes que estão perto de vencer e misture.', 'Despeje numa frigideira untada, tampe e cozinhe em fogo baixo até firmar.'],
  },
  {
    id: 'vitamina', nome: 'Vitamina de frutas', emoji: '🥤', minutos: 5, dificuldade: 'Fácil', tags: ['Rápidas', 'Saudáveis'],
    principais: ['banana', 'morango', 'maca', 'manga', 'mamao'], opcionais: ['leite', 'iogurte'], extras: ['mel', 'aveia'],
    passos: ['Corte as frutas maduras.', 'Bata no liquidificador com leite ou iogurte.', 'Dica: banana muito madura pode ir para o freezer e virar vitamina depois.'],
  },
  {
    id: 'sopa-legumes', nome: 'Sopa de legumes', emoji: '🥣', minutos: 35, dificuldade: 'Fácil', tags: ['Saudáveis'],
    principais: ['cenoura', 'batata', 'abobrinha', 'chuchu', 'mandioquinha'], opcionais: ['cebola', 'frango'], extras: ['sal', 'caldo'],
    passos: ['Pique todos os legumes em cubos.', 'Refogue a cebola, junte o resto e cubra com água.', 'Cozinhe por 25 minutos. Bata metade no liquidificador para engrossar.'],
  },
  {
    id: 'arroz-forno', nome: 'Arroz de forno com sobras', emoji: '🍚', minutos: 30, dificuldade: 'Fácil', tags: [],
    principais: ['arroz'], opcionais: ['frango', 'queijo', 'presunto', 'milho', 'ervilha', 'tomate'], extras: ['creme de leite'],
    passos: ['Misture o arroz pronto com as sobras desfiadas ou picadas.', 'Coloque num refratário e cubra com queijo.', 'Leve ao forno a 200°C por 20 minutos.'],
  },
  {
    id: 'frango-legumes', nome: 'Frango salteado com legumes', emoji: '🍗', minutos: 25, dificuldade: 'Média', tags: ['Saudáveis'],
    principais: ['frango'], opcionais: ['brocolis', 'cenoura', 'pimentao', 'cebola', 'abobrinha'], extras: ['shoyu', 'alho'],
    passos: ['Corte o frango em tiras e tempere.', 'Doure o frango em fogo alto e reserve.', 'Salteie os legumes na mesma panela e junte o frango no final com um pouco de shoyu.'],
  },
  {
    id: 'pao-rabanada', nome: 'Rabanada de pão amanhecido', emoji: '🍞', minutos: 15, dificuldade: 'Fácil', tags: ['Rápidas'],
    principais: ['pao'], opcionais: ['leite', 'ovo'], extras: ['açúcar', 'canela'],
    passos: ['Corte o pão em fatias.', 'Passe no leite e depois no ovo batido.', 'Frite ou asse até dourar e passe no açúcar com canela.'],
  },
  {
    id: 'macarrao-alho', nome: 'Macarrão alho e óleo com legumes', emoji: '🍝', minutos: 20, dificuldade: 'Fácil', tags: ['Rápidas'],
    principais: ['brocolis', 'tomate', 'abobrinha', 'cogumelo'], opcionais: ['alho'], extras: ['macarrão', 'azeite', 'sal'],
    passos: ['Cozinhe o macarrão em água com sal.', 'Doure o alho no azeite e junte os legumes picados.', 'Misture o macarrão escorrido e sirva.'],
  },
  {
    id: 'bolo-banana', nome: 'Bolo de banana madura', emoji: '🍌', minutos: 45, dificuldade: 'Média', tags: [],
    principais: ['banana'], opcionais: ['ovo', 'leite'], extras: ['farinha ou aveia', 'açúcar', 'fermento'],
    passos: ['Amasse 3 bananas bem maduras.', 'Misture com 2 ovos, 1 xícara de farinha ou aveia, meia de açúcar e 1 colher de fermento.', 'Asse a 180°C por cerca de 35 minutos.'],
  },
  {
    id: 'iogurte-frutas', nome: 'Pote de iogurte com frutas', emoji: '🍓', minutos: 5, dificuldade: 'Fácil', tags: ['Rápidas', 'Saudáveis'],
    principais: ['iogurte'], opcionais: ['banana', 'morango', 'maca', 'manga'], extras: ['granola ou aveia', 'mel'],
    passos: ['Pique as frutas.', 'Monte em camadas com iogurte e aveia.', 'Finalize com um fio de mel.'],
  },
  {
    id: 'mexido-carne', nome: 'Mexidão de sobras', emoji: '🍲', minutos: 20, dificuldade: 'Fácil', tags: ['Rápidas'],
    principais: ['arroz', 'feijao', 'carne'], opcionais: ['ovo', 'linguica', 'couve', 'cebola'], extras: ['farinha de mandioca'],
    passos: ['Refogue a cebola e a carne ou linguiça picada.', 'Junte o feijão, o arroz e a couve.', 'Abra espaço, mexa um ovo na panela e finalize com farinha.'],
  },
]

// Nome para exibir das chaves que têm acento. Sem entrada aqui, vale a chave com a 1ª letra maiúscula.
export const NOME_INGREDIENTE = {
  pimentao: 'Pimentão', rucula: 'Rúcula', maca: 'Maçã', mamao: 'Mamão', brocolis: 'Brócolis',
  feijao: 'Feijão', linguica: 'Linguiça', pao: 'Pão',
}

export function nomeIngrediente(chave) {
  return NOME_INGREDIENTE[chave] || chave.charAt(0).toUpperCase() + chave.slice(1)
}

// Nomes de alimentos que casam com uma chave de receita, além do singular/plural da própria chave.
// Assim "Peito de frango" vira frango e "Sobra de arroz" vira arroz, mas "Pão de queijo" não vira pão.
export const APELIDOS = {
  frango: ['peito de frango', 'coxa de frango', 'sobrecoxa', 'file de frango', 'sobra de frango', 'frango desfiado'],
  carne: ['carne moida', 'carne bovina', 'carne de porco', 'bife', 'patinho', 'acem', 'sobra de carne'],
  pao: ['pao frances', 'pao de forma', 'pao integral', 'baguete', 'pao amanhecido'],
  arroz: ['sobra de arroz', 'arroz branco', 'arroz integral', 'arroz cozido'],
  feijao: ['sobra de feijao', 'feijao preto', 'feijao carioca', 'feijao cozido'],
  ovo: ['ovo caipira', 'ovos caipira'],
  tomate: ['tomate cereja', 'tomate italiano'],
  queijo: ['queijo mussarela', 'mussarela', 'queijo prato', 'queijo minas', 'queijo ralado'],
  iogurte: ['iogurte natural', 'iogurte grego'],
  leite: ['leite integral', 'leite desnatado', 'leite semidesnatado'],
  banana: ['banana prata', 'banana nanica', 'banana madura'],
  maca: ['maca verde', 'maca fuji', 'maca gala'],
  alface: ['alface americana', 'alface crespa'],
  linguica: ['linguica calabresa', 'linguica toscana'],
  presunto: ['presunto fatiado'],
  cogumelo: ['champignon'],
  mandioquinha: ['batata baroa', 'batata salsa'],
}
