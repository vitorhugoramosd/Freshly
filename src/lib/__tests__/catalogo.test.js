// Testes do catálogo: busca, prazos e limite de segurança
import { describe, expect, it } from 'vitest'
import { CATALOGO, CATALOGO_POR_ID } from '../../data/catalogo'
import { CATEGORIAS, LOCAIS, UNIDADES } from '../../data/categorias'
import { buscarCatalogo, itemDoAlimento, itemPorNome, limiteValidade, prazoSugerido } from '../catalogo'

const HOJE = '2026-11-10'
const nomes = (lista) => lista.map((i) => i.nome)

describe('Catálogo: dados', () => {
  it('CT-34: todo item tem id único e valores que o banco aceita', () => {
    const ids = CATALOGO.map((i) => i.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const i of CATALOGO) {
      expect(CATEGORIAS).toContain(i.categoria)
      expect(LOCAIS).toContain(i.local)
      expect(UNIDADES).toContain(i.unidade)
    }
  })
})

describe('Catálogo: busca', () => {
  it('CT-35: "tom" acha Tomate primeiro', () => {
    expect(buscarCatalogo('tom')[0].nome).toBe('Tomate')
  })

  it('CT-35: "mesa" não acha nada (nem "parmesão")', () => {
    expect(buscarCatalogo('mesa')).toEqual([])
    expect(buscarCatalogo('cadeira')).toEqual([])
  })

  it('CT-35: ignora acento e plural, e acha por sinônimo', () => {
    expect(nomes(buscarCatalogo('feijao'))).toContain('Feijão')
    expect(nomes(buscarCatalogo('tomates'))).toContain('Tomate')
    expect(nomes(buscarCatalogo('aipim'))).toContain('Mandioca')
    expect(nomes(buscarCatalogo('macaxeira'))).toContain('Mandioca')
    expect(nomes(buscarCatalogo('peito de frango'))).toContain('Frango')
  })

  it('CT-35: "maca" acha Maçã e não Macarrão em primeiro', () => {
    expect(buscarCatalogo('maca')[0].nome).toBe('Maçã')
  })

  it('CT-35: reconhece o nome exato e alimentos antigos sem catálogo', () => {
    expect(itemPorNome('Ovos').id).toBe('ovo')
    expect(itemPorNome('mesa')).toBeNull()
    expect(itemDoAlimento({ nome: 'Peito de frango' }).id).toBe('frango')
    expect(itemDoAlimento({ catalogo_id: 'alface', nome: 'Alface crespa' }).id).toBe('alface')
  })
})

describe('Segurança dos prazos', () => {
  const item = (id) => CATALOGO_POR_ID[id]

  it('CT-36: prazo estimado acompanha o local', () => {
    expect(prazoSugerido(item('tomate'), 'Despensa', HOJE)).toBe('2026-11-17')
    expect(prazoSugerido(item('tomate'), 'Geladeira', HOJE)).toBe('2026-11-11')
    expect(prazoSugerido(item('mamao'), 'Despensa', HOJE)).toBeNull() // sem referência: pede a data
    expect(prazoSugerido(item('leite'), 'Geladeira', HOJE)).toBeNull() // data impressa
  })

  it('CT-36: limiteValidade trava carnes e sobras, e não trava o resto', () => {
    expect(limiteValidade(item('frango'), 'Geladeira', HOJE)).toBe('2026-11-11')
    expect(limiteValidade(item('sobra-arroz'), 'Geladeira', HOJE)).toBe('2026-11-13')
    expect(limiteValidade(item('sobra-arroz'), 'Freezer', HOJE)).toBe('2027-01-09')
    expect(limiteValidade(item('leite'), 'Geladeira', HOJE)).toBeNull()
    expect(limiteValidade(item('tomate'), 'Despensa', HOJE)).toBeNull()
  })
})
