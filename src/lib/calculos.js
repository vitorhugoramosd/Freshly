// Regras de negócio do Freshly: o que priorizar, quais receitas sugerir
// e quanto o usuário salvou do lixo. Ficam separadas das telas para ficar
// fácil de entender e de testar.
import { RECEITAS, APELIDOS, nomeIngrediente } from '../data/receitas'
import { normalizar } from '../data/categorias'
import { diasAte, prioridade, mesmoMes, diasEntre, dataLocalISO, hojeISO } from './datas'
import { itemDoAlimento } from './catalogo'

export const ativos = (lista) => lista.filter((a) => a.status === 'ativo')

// Pedem atenção e AINDA estão no prazo: vencem hoje, amanhã ou depois de amanhã.
// Vencido nunca entra aqui, para o app não sugerir consumir algo fora do prazo.
export function urgentes(lista) {
  return ativos(lista).filter((a) => {
    const d = diasAte(a.validade)
    return d >= 0 && d <= 2
  })
}

// Passaram do prazo: o mais seguro é descartar
export function vencidos(lista) {
  return ativos(lista).filter((a) => diasAte(a.validade) < 0)
}

// Agrupa os ativos nas faixas "vencido", "agora", "breve" e "depois"
export function agruparPorPrioridade(lista) {
  const grupos = { vencido: [], agora: [], breve: [], depois: [] }
  for (const a of ativos(lista)) grupos[prioridade(a.validade)].push(a)
  return grupos
}

// Dinheiro em risco: soma do preço dos ativos que vencem de hoje a 7 dias
export function emRisco(lista) {
  const itens = ativos(lista).filter((a) => {
    const d = diasAte(a.validade)
    return d >= 0 && d <= 7
  })
  return { valor: somaPreco(itens), itens: itens.length, semPreco: contarSemPreco(itens) }
}

// ---------------------------------------------------------------------
// Receitas
// Um alimento casa com uma chave quando o nome inteiro (sem acento) é a
// chave, o plural dela ou um dos apelidos ("Peito de frango" → frango).
// Assim "Pão de queijo" não puxa receitas de pão nem de queijo.
// ---------------------------------------------------------------------
const PESO = { agora: 3, breve: 2, depois: 1 }
const BONUS_PRINCIPAL = 2

export function casaComChave(nomeAlimento, chave) {
  const nome = normalizar(nomeAlimento).replace(/\s+/g, ' ')
  if (nome === chave || nome === chave + 's' || nome === chave + 'es') return true
  return (APELIDOS[chave] || []).some((apelido) => nome === apelido || nome === apelido + 's')
}

// Pelo catálogo (código do alimento) e, nos cadastros antigos, pelo nome
export function alimentoCasaComChave(alimento, chave) {
  if (itemDoAlimento(alimento)?.receita === chave) return true
  return casaComChave(alimento.nome, chave)
}

// Ativos que ainda não venceram, do que vence primeiro ao que vence depois
function emCasaNoPrazo(lista) {
  return ativos(lista)
    .filter((a) => diasAte(a.validade) >= 0)
    .sort((a, b) => a.validade.localeCompare(b.validade))
}

// Lista única de ingredientes da receita, com o que tem em casa e o que falta
export function ingredientesDaReceita(receita, lista) {
  const emCasa = emCasaNoPrazo(lista)
  const linha = (chave, principal) => {
    const alimento = emCasa.find((a) => alimentoCasaComChave(a, chave)) || null
    return { chave, nome: nomeIngrediente(chave), tem: Boolean(alimento), alimento, principal }
  }
  return [
    ...receita.principais.map((c) => linha(c, true)),
    ...receita.opcionais.map((c) => linha(c, false)),
  ]
}

export function sugerirReceitas(lista) {
  const emCasa = emCasaNoPrazo(lista)
  return RECEITAS.map((receita) => {
    const usa = (chaves) => emCasa.filter((a) => chaves.some((c) => alimentoCasaComChave(a, c)))
    const principaisEmCasa = usa(receita.principais)
    const usados = usa([...receita.principais, ...receita.opcionais])
    const pontos = usados.reduce((soma, a) => soma + PESO[prioridade(a.validade)], 0)
      + principaisEmCasa.length * BONUS_PRINCIPAL
    const vencendo = usados.filter((a) => diasAte(a.validade) <= 7)
    return { ...receita, usados, vencendo, pontos, temPrincipal: principaisEmCasa.length > 0 }
  })
    .filter((r) => r.temPrincipal)
    .sort((a, b) => b.pontos - a.pontos || b.usados.length - a.usados.length)
}

// ---------------------------------------------------------------------
// Economia do mês
// "No prazo" = consumido no dia da validade ou antes.
// "Salvo do lixo" = no prazo e consumido quando faltavam 3 dias ou menos.
// ---------------------------------------------------------------------
const somaPreco = (itens) => itens.reduce((s, a) => s + (Number(a.preco) || 0), 0)
const contarSemPreco = (itens) => itens.filter((a) => a.preco === null || a.preco === undefined || a.preco === '').length

// Dias de folga entre o consumo e a validade (negativo = consumido depois de vencer)
function folga(a) {
  return diasEntre(dataLocalISO(a.finalizado_em), a.validade)
}
export const consumidoNoPrazo = (a) => a.status === 'consumido' && a.finalizado_em && folga(a) >= 0
export const salvoDoLixo = (a) => consumidoNoPrazo(a) && folga(a) <= 3

export function resumoEconomia(lista, referencia = new Date()) {
  const anterior = new Date(referencia.getFullYear(), referencia.getMonth() - 1, 15)
  const doMes = (status, ref) => lista.filter((a) => a.status === status && a.finalizado_em && mesmoMes(a.finalizado_em, ref))

  const consumidos = doMes('consumido', referencia)
  const descartados = doMes('descartado', referencia)
  const descartadosAntes = doMes('descartado', anterior)
  const noPrazo = consumidos.filter(consumidoNoPrazo)
  const salvos = consumidos.filter(salvoDoLixo)

  const total = consumidos.length + descartados.length
  return {
    salvos: salvos.length,
    valorSalvo: somaPreco(salvos),
    salvosSemPreco: contarSemPreco(salvos),
    economizado: somaPreco(noPrazo),
    consumidosNoPrazo: noPrazo.length,
    percentualNoPrazo: total ? Math.round((noPrazo.length / total) * 100) : 0,
    desperdicados: descartados.length,
    perdido: somaPreco(descartados),
    perdidoSemPreco: contarSemPreco(descartados),
    desperdicadosMesAnterior: descartadosAntes.length,
    perdidoMesAnterior: somaPreco(descartadosAntes),
  }
}

// Histórico: consumidos e descartados, do mais recente ao mais antigo
export function historico(lista, dias = 60) {
  const limite = Date.now() - dias * 86400000
  return lista
    .filter((a) => a.status !== 'ativo' && a.finalizado_em && new Date(a.finalizado_em).getTime() >= limite)
    .sort((a, b) => b.finalizado_em.localeCompare(a.finalizado_em))
}

// ---------------------------------------------------------------------
// Hábito
// ---------------------------------------------------------------------

// Quanto da vida do alimento ainda resta, do cadastro até a validade (0,04 a 1)
export function frescor(alimento, hoje = hojeISO()) {
  const inicio = alimento.criado_em ? dataLocalISO(alimento.criado_em) : hoje
  const total = Math.max(1, diasEntre(inicio, alimento.validade))
  const resta = diasEntre(hoje, alimento.validade)
  return Math.min(1, Math.max(0.04, resta / total))
}

// Dias seguidos com algum registro (cadastro, consumo ou descarte).
// Se hoje ainda não houve registro, conta a partir de ontem.
export function sequencia(lista, hoje = hojeISO()) {
  const dias = new Set()
  for (const a of lista) {
    if (a.criado_em) dias.add(dataLocalISO(a.criado_em))
    if (a.finalizado_em) dias.add(dataLocalISO(a.finalizado_em))
  }
  const anterior = (iso) => {
    const [y, m, d] = iso.split('-').map(Number)
    const dt = new Date(y, m - 1, d - 1)
    return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`
  }
  let dia = dias.has(hoje) ? hoje : anterior(hoje)
  let total = 0
  while (dias.has(dia)) { total++; dia = anterior(dia) }
  return total
}

// O que mais foi para o lixo no mês, por categoria, em reais
export function desperdicioPorCategoria(lista, referencia = new Date()) {
  const porCategoria = new Map()
  for (const a of lista) {
    if (a.status !== 'descartado' || !a.finalizado_em || !mesmoMes(a.finalizado_em, referencia)) continue
    const atual = porCategoria.get(a.categoria) || { categoria: a.categoria, valor: 0, itens: 0 }
    atual.valor += Number(a.preco) || 0
    atual.itens++
    porCategoria.set(a.categoria, atual)
  }
  return [...porCategoria.values()].sort((a, b) => b.valor - a.valor || b.itens - a.itens)
}
