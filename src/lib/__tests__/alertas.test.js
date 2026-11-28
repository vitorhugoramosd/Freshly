// Testes do texto da notificação: vencido nunca recebe "consumir"
import { describe, expect, it } from 'vitest'
import { montarTexto } from '../alertas'

describe('Segurança dos prazos: texto do alerta', () => {
  it('CT-28: só com vencidos, o texto manda descartar e não fala em consumir', () => {
    const { titulo, corpo } = montarTexto([], [{ nome: 'Iogurte' }])
    expect(`${titulo} ${corpo}`.toLowerCase()).not.toContain('consum')
    expect(corpo).toContain('O mais seguro é descartar')
  })

  it('CT-28: o que vence logo continua com "consumir primeiro"', () => {
    const { corpo } = montarTexto([{ nome: 'Alface' }, { nome: 'Leite' }], [])
    expect(corpo).toBe('Alface, Leite. Que tal consumir primeiro?')
  })

  it('CT-28: com os dois, o vencido não entra na lista de consumir', () => {
    const { corpo } = montarTexto([{ nome: 'Alface' }], [{ nome: 'Iogurte' }])
    expect(corpo).not.toContain('Iogurte')
    expect(corpo).toContain('1 já passou do prazo')
  })
})
