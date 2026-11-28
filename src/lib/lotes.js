// Alimentos repetidos: o mesmo alimento com a mesma validade é um "lote" só.
// - Mesmo nome e validade diferente: são registros separados.
// - Mesmo nome, mesma validade e mesma unidade: a quantidade (e o preço)
//   é somada no registro que já existe, em vez de criar outro.
import { normalizar } from '../data/categorias'

// Nome para comparar: sem acento, minúsculo, espaços únicos e no singular simples
// ("Tomates" e "tomate" são o mesmo alimento)
export function chaveNome(nome) {
  return normalizar(nome)
    .replace(/\s+/g, ' ')
    .split(' ')
    .map((p) => (p.length > 3 && p.endsWith('s') ? p.slice(0, -1) : p))
    .join(' ')
}

export const mesmoAlimento = (a, b) => chaveNome(a.nome) === chaveNome(b.nome)

// Ativos com o mesmo nome (para o aviso de repetido no cadastro)
export function mesmosAlimentos(lista, nome, ignorarId = null) {
  if (!String(nome || '').trim()) return []
  return lista.filter((a) => a.status === 'ativo' && a.id !== ignorarId && mesmoAlimento(a, { nome }))
}

// O registro ativo em que o novo cadastro deve ser somado, ou null
export function acharMesmoLote(lista, novo, ignorarId = null) {
  return mesmosAlimentos(lista, novo.nome, ignorarId)
    .find((a) => a.validade === novo.validade && a.unidade === novo.unidade) || null
}

// Junta o novo cadastro no lote existente: soma quantidade e preço
export function juntarLote(existente, novo) {
  const soma = (x, y) => Math.round(((Number(x) || 0) + (Number(y) || 0)) * 100) / 100
  const semPreco = (v) => v === null || v === undefined || v === ''
  return {
    quantidade: soma(existente.quantidade, novo.quantidade),
    preco: semPreco(existente.preco) && semPreco(novo.preco) ? null : soma(existente.preco, novo.preco),
  }
}
