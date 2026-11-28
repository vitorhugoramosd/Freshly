// Testes dos alimentos repetidos: mesma validade soma, validade diferente separa
import { describe, expect, it } from 'vitest'
import { acharMesmoLote, chaveNome, juntarLote, mesmosAlimentos } from '../lotes'

const leite = { id: 'l1', nome: 'Leite', unidade: 'L', quantidade: 1, preco: 5.9, validade: '2026-11-20', status: 'ativo' }
const lista = [
  leite,
  { id: 'l2', nome: 'Leite', unidade: 'L', quantidade: 2, preco: null, validade: '2026-12-05', status: 'ativo' },
  { id: 'l3', nome: 'Leite', unidade: 'L', quantidade: 1, preco: 5, validade: '2026-11-20', status: 'consumido' },
  { id: 't1', nome: 'Tomates', unidade: 'un', quantidade: 3, preco: 6, validade: '2026-11-15', status: 'ativo' },
]

describe('Alimentos repetidos', () => {
  it('CT-32: o nome ignora acento, maiúscula, espaços e plural', () => {
    expect(chaveNome('  Tomates ')).toBe(chaveNome('tomate'))
    expect(chaveNome('Feijão  preto')).toBe(chaveNome('feijao preto'))
    expect(chaveNome('Alface')).not.toBe(chaveNome('Alho'))
  })

  it('CT-32: mesmo alimento e mesma validade acha o registro ativo para somar', () => {
    expect(acharMesmoLote(lista, { nome: 'leite', unidade: 'L', validade: '2026-11-20' })?.id).toBe('l1')
    expect(acharMesmoLote(lista, { nome: 'Tomate', unidade: 'un', validade: '2026-11-15' })?.id).toBe('t1')
  })

  it('CT-32: validade diferente fica separado', () => {
    expect(acharMesmoLote(lista, { nome: 'Leite', unidade: 'L', validade: '2026-11-25' })).toBeNull()
  })

  it('CT-32: unidade diferente fica separado, mesmo com a mesma validade', () => {
    expect(acharMesmoLote(lista, { nome: 'Leite', unidade: 'ml', validade: '2026-11-20' })).toBeNull()
  })

  it('CT-32: consumido ou descartado não recebe soma', () => {
    const soConsumido = lista.filter((a) => a.id === 'l3')
    expect(acharMesmoLote(soConsumido, { nome: 'Leite', unidade: 'L', validade: '2026-11-20' })).toBeNull()
  })

  it('CT-32: lista os ativos com o mesmo nome para o aviso', () => {
    expect(mesmosAlimentos(lista, 'LEITE').map((a) => a.id)).toEqual(['l1', 'l2'])
    expect(mesmosAlimentos(lista, '')).toEqual([])
  })

  it('CT-33: soma quantidade e preço; sem preço nos dois, continua sem preço', () => {
    expect(juntarLote(leite, { quantidade: 2, preco: 11.8 })).toEqual({ quantidade: 3, preco: 17.7 })
    expect(juntarLote(leite, { quantidade: 0.5, preco: null })).toEqual({ quantidade: 1.5, preco: 5.9 })
    expect(juntarLote({ quantidade: 1, preco: null }, { quantidade: 1, preco: null })).toEqual({ quantidade: 2, preco: null })
  })
})
