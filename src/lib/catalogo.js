// Busca no catálogo e cálculo dos prazos.
import { CATALOGO, CATALOGO_POR_ID } from '../data/catalogo'
import { normalizar } from '../data/categorias'
import { somarDias } from './datas'

// Palavra no singular simples: "tomates" → "tomate", "ovos" → "ovo", "paes" → "pae"
const singular = (p) => (p.length > 3 && p.endsWith('s') ? p.slice(0, -1) : p)
export const palavras = (texto) => normalizar(texto).replace(/[^a-z0-9\s-]/g, ' ').split(/[\s-]+/).filter(Boolean).map(singular)

// Pré-calcula as palavras de cada nome e sinônimo
const INDICE = CATALOGO.map((item) => ({
  item,
  nomes: [item.nome, ...item.sinonimos].map((n) => palavras(n)),
}))

// Busca pelo começo das palavras (assim "mesa" não acha "parmesão").
// Cada palavra digitada precisa ser o começo de alguma palavra do nome.
export function buscarCatalogo(texto, limite = 8) {
  const termos = palavras(texto)
  if (!termos.length) return []
  const achados = []
  for (const { item, nomes } of INDICE) {
    let melhor = null
    for (const nome of nomes) {
      const casa = termos.every((t) => nome.some((p) => p.startsWith(t)))
      if (!casa) continue
      // Pontua: nome exato > começa pelo termo > contém o termo no começo de outra palavra
      const exato = nome.join(' ') === termos.join(' ')
      const comeca = nome[0].startsWith(termos[0])
      const pontos = (exato ? 100 : 0) + (comeca ? 10 : 0) + (nome === nomes[0] ? 2 : 0) - nome.length * 0.1
      melhor = melhor === null ? pontos : Math.max(melhor, pontos)
    }
    if (melhor !== null) achados.push({ item, pontos: melhor })
  }
  return achados.sort((a, b) => b.pontos - a.pontos).slice(0, limite).map((a) => a.item)
}

// Item do catálogo cujo nome ou sinônimo é exatamente o texto (singular, sem acento)
export function itemPorNome(texto) {
  const alvo = palavras(texto).join(' ')
  if (!alvo) return null
  const achado = INDICE.find(({ nomes }) => nomes.some((n) => n.join(' ') === alvo))
  return achado ? achado.item : null
}

// O item do catálogo de um alimento cadastrado (pelo id ou, nos cadastros antigos, pelo nome)
export function itemDoAlimento(alimento) {
  return CATALOGO_POR_ID[alimento?.catalogo_id] || itemPorNome(alimento?.nome || '') || null
}

// Prazo estimado para o local, a partir de hoje. null = o app pede a data.
export function prazoSugerido(item, local, hoje) {
  if (!item || item.embalagem) return null
  const dias = item.dias?.[local]
  return dias ? somarDias(hoje, dias) : null
}

// Para carnes, peixes e sobras sem data impressa, o app não passa do prazo estimado.
// Devolve a data máxima, ou null quando não há limite.
export function limiteValidade(item, local, hoje) {
  if (!item || item.risco !== 'alto' || item.embalagem) return null
  return prazoSugerido(item, local, hoje)
}

// Os alimentos sem data impressa, para a grade do "Fiz compras"
export const SEM_DATA_IMPRESSA = CATALOGO.filter((i) => !i.embalagem && !i.sobra)
