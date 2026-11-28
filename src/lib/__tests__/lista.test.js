// Testes da leitura de listas coladas ou ditadas (Fiz compras)
import { describe, expect, it } from 'vitest'
import { lerLista } from '../lista'

const resumo = (texto) => lerLista(texto).itens.map((i) => `${i.quantidade} ${i.unidade} ${i.item.id}${i.complemento ? ' +' + i.complemento : ''}`)

describe('Fiz compras: ler a lista', () => {
  it('CT-37: entende quantidade, unidade e "de"', () => {
    expect(resumo('2 kg de frango')).toEqual(['2 kg frango'])
    expect(resumo('500g de queijo mussarela')).toEqual(['500 g queijo-mussarela'])
    expect(resumo('1,5 kg de carne moída')).toEqual(['1.5 kg carne-moida'])
  })

  it('CT-37: entende número por extenso e dúzia', () => {
    expect(resumo('meia dúzia de ovos')).toEqual(['6 un ovo'])
    expect(resumo('dois quilos de carne moída')).toEqual(['2 kg carne-moida'])
    expect(resumo('3 bananas')).toEqual(['3 un banana'])
  })

  it('CT-37: lista do WhatsApp com marcadores e linhas', () => {
    const texto = `Lista do mercado:
- 2 kg de frango
- alface
• tomates
* sabão em pó
1) detergente
2) leite`
    const r = lerLista(texto)
    expect(r.itens.map((i) => i.item.id)).toEqual(['frango', 'alface', 'tomate', 'leite'])
    expect(r.ficouDeFora).toContain('sabão em pó')
    expect(r.ficouDeFora).toContain('detergente')
  })

  it('CT-37: texto ditado, sem vírgulas', () => {
    const r = lerLista('comprei banana maçã dois quilos de carne moída alface e leite')
    expect(r.itens.map((i) => `${i.quantidade} ${i.item.id}`)).toEqual(['1 banana', '1 maca', '2 carne-moida', '1 alface', '1 leite'])
  })

  it('CT-37: sinônimo mantém o nome escrito e complemento é guardado', () => {
    const r = lerLista('peito de frango, banana madura')
    expect(r.itens[0]).toMatchObject({ nome: 'Peito de frango' })
    expect(r.itens[1]).toMatchObject({ nome: 'Banana', complemento: 'madura' })
  })

  it('CT-37: repetidos se juntam', () => {
    expect(resumo('banana\n2 bananas')).toEqual(['3 un banana'])
  })

  it('CT-37: nada de comida, tudo fica de fora', () => {
    const r = lerLista('mesa, cadeira')
    expect(r.itens).toEqual([])
    expect(r.ficouDeFora).toEqual(['mesa', 'cadeira'])
  })
})
