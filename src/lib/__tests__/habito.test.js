// Testes do hábito: barra de frescor, sequência de dias, ranking e receitas pelo catálogo
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { desperdicioPorCategoria, frescor, sequencia, sugerirReceitas } from '../calculos'

beforeEach(() => {
  vi.useFakeTimers()
  vi.setSystemTime(new Date(2026, 10, 10, 12, 0))
})
afterEach(() => vi.useRealTimers())

const HOJE = '2026-11-10'

describe('Barra de frescor', () => {
  it('CT-38: vai de 1 (recém-cadastrado) a 0,04 (vence hoje)', () => {
    expect(frescor({ criado_em: '2026-11-10T09:00:00', validade: '2026-11-20' }, HOJE)).toBe(1)
    expect(frescor({ criado_em: '2026-11-05T09:00:00', validade: '2026-11-15' }, HOJE)).toBe(0.5)
    expect(frescor({ criado_em: '2026-11-01T09:00:00', validade: '2026-11-10' }, HOJE)).toBe(0.04)
  })
})

describe('Sequência de dias', () => {
  const registro = (dia, campo = 'criado_em') => ({ [campo]: `${dia}T10:00:00` })

  it('CT-39: conta dias seguidos com qualquer registro, inclusive descarte', () => {
    const lista = [registro('2026-11-10'), registro('2026-11-09', 'finalizado_em'), registro('2026-11-08'), registro('2026-11-06')]
    expect(sequencia(lista, HOJE)).toBe(3)
  })

  it('CT-39: sem registro hoje, conta a partir de ontem', () => {
    expect(sequencia([registro('2026-11-09'), registro('2026-11-08')], HOJE)).toBe(2)
    expect(sequencia([registro('2026-11-07')], HOJE)).toBe(0)
  })
})

describe('Desperdício por categoria', () => {
  it('CT-40: ordena as categorias pelo valor jogado fora no mês', () => {
    const lista = [
      { categoria: 'Frutas', preco: 6, status: 'descartado', finalizado_em: '2026-11-03T10:00:00' },
      { categoria: 'Carnes', preco: 22, status: 'descartado', finalizado_em: '2026-11-04T10:00:00' },
      { categoria: 'Frutas', preco: 4, status: 'descartado', finalizado_em: '2026-11-05T10:00:00' },
      { categoria: 'Carnes', preco: 99, status: 'descartado', finalizado_em: '2026-10-05T10:00:00' }, // mês passado
      { categoria: 'Frutas', preco: 50, status: 'consumido', finalizado_em: '2026-11-05T10:00:00' }, // não é lixo
    ]
    expect(desperdicioPorCategoria(lista)).toEqual([
      { categoria: 'Carnes', valor: 22, itens: 1 },
      { categoria: 'Frutas', valor: 10, itens: 2 },
    ])
  })
})

describe('Receitas pelo catálogo', () => {
  it('CT-41: alimento do catálogo casa pelo código, mesmo com nome diferente', () => {
    const lista = [{ id: 'x', nome: 'Coxa e sobrecoxa', catalogo_id: 'frango', status: 'ativo', validade: '2026-11-11' }]
    expect(sugerirReceitas(lista).map((r) => r.id)).toContain('frango-legumes')
  })
})
