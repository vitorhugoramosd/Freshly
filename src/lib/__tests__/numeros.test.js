// Testes da leitura de preço (B5) e da validação do cadastro
import { describe, expect, it } from 'vitest'
import { lerPreco } from '../numeros'
import { validarAlimento } from '../validacao'

describe('B5: lerPreco', () => {
  it.each([
    ['R$ 7,50', 7.5],
    ['1.234,56', 1234.56],
    ['7.50', 7.5],
    ['1.234', 1234],
    ['10', 10],
    ['R$1.234,5', 1234.5],
  ])('CT-26: "%s" vira %s', (texto, esperado) => {
    expect(lerPreco(texto)).toBe(esperado)
  })

  it('CT-26: vazio vira null', () => {
    expect(lerPreco('')).toBeNull()
    expect(lerPreco('   ')).toBeNull()
  })

  it.each(['-3', 'abc', '1,2,3', '7,505'])('CT-26: "%s" é inválido', (texto) => {
    expect(lerPreco(texto)).toBeNaN()
  })
})

describe('validarAlimento', () => {
  const ok = { nome: ' Tomate ', quantidade: '2', validade: '2026-11-20', preco: 'R$ 7,50' }

  it('CT-27: aceita um alimento válido e já converte os campos', () => {
    const r = validarAlimento(ok)
    expect(r.ok).toBe(true)
    expect(r.dados).toMatchObject({ nome: 'Tomate', quantidade: 2, preco: 7.5 })
  })

  it('CT-27: recusa preço negativo com mensagem clara', () => {
    const r = validarAlimento({ ...ok, preco: '-3' })
    expect(r.ok).toBe(false)
    expect(r.erros.preco).toMatch(/Preço inválido/)
  })

  it('CT-27: pede nome e validade', () => {
    const r = validarAlimento({ nome: '', quantidade: 1, validade: '' })
    expect(Object.keys(r.erros)).toEqual(['nome', 'validade'])
  })
})
