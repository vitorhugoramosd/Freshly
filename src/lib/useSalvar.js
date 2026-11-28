// Salvar alimentos novos respeitando a regra de repetidos:
// o mesmo alimento com a mesma validade (e unidade) soma no registro que já existe.
import { useCallback } from 'react'
import { useApp } from './useApp'
import { acharMesmoLote, juntarLote } from './lotes'

export function useSalvarNovos() {
  const { alimentos, atualizar, adicionarVarios } = useApp()
  // Devolve quantos foram somados e quantos foram criados
  return useCallback(async (lista) => {
    let base = alimentos
    const criar = []
    let somados = 0
    for (const dados of lista) {
      const lote = acharMesmoLote(base, dados) || acharMesmoLote(criar.map((c, i) => ({ ...c, id: `novo-${i}`, status: 'ativo' })), dados)
      if (lote && !String(lote.id).startsWith('novo-')) {
        const salvo = await atualizar(lote.id, juntarLote(lote, dados))
        base = base.map((a) => (a.id === salvo.id ? salvo : a))
        somados++
      } else if (lote) {
        const i = Number(String(lote.id).slice(5))
        criar[i] = { ...criar[i], ...juntarLote(criar[i], dados) }
      } else {
        criar.push(dados)
      }
    }
    const novos = criar.length ? await adicionarVarios(criar) : []
    return { somados, criados: novos.length, novos }
  }, [alimentos, atualizar, adicionarVarios])
}
