// Lê uma lista de compras colada (WhatsApp, bloco de notas) ou ditada.
// Entende quantidades ("2 kg de frango", "meia dúzia de ovos", "1,5 kg",
// "500g", "dois quilos"), plural, marcadores de lista e complementos
// ("tomate cereja"). O que não é alimento do catálogo fica em "ficouDeFora".
import { CATALOGO } from '../data/catalogo'
import { palavras } from './catalogo'
import { normalizar } from '../data/categorias'

const NUMEROS = {
  um: 1, uma: 1, dois: 2, duas: 2, tres: 3, quatro: 4, cinco: 5, seis: 6,
  sete: 7, oito: 8, nove: 9, dez: 10, doze: 12, meio: 0.5, meia: 0.5,
}
const UNIDADES = {
  kg: 'kg', quilo: 'kg', kilo: 'kg', g: 'g', grama: 'g', gr: 'g',
  l: 'L', litro: 'L', ml: 'ml', pacote: 'pacote', pct: 'pacote', caixa: 'un',
  un: 'un', unidade: 'un', bandeja: 'un', maco: 'un', pe: 'un', lata: 'un', pote: 'un',
}
// Palavras que não dizem nada sozinhas
const VAZIAS = new Set(['de', 'do', 'da', 'e', 'com', 'comprei', 'compra', 'comprar', 'mais', 'o', 'a', 'os', 'as', 'pra', 'para', 'um', 'uns', 'umas'])

// Frases do catálogo (nome e sinônimos), da mais longa para a mais curta,
// para "carne moida" ganhar de "carne"
const FRASES = CATALOGO
  .filter((i) => !i.sobra)
  .flatMap((item) => [item.nome, ...item.sinonimos].map((n) => ({ item, p: palavras(n) })))
  .sort((a, b) => b.p.length - a.p.length)

// Divide o texto em pedaços: linhas, vírgulas, ponto e vírgula e marcadores
function pedacos(texto) {
  return String(texto || '')
    .split(/\n+|;+|,(?!\d)|\s+-\s+|•/) // a vírgula de "1,5 kg" não separa
    .map((l) => l.replace(/^\s*([-*•▪◦·]|\d+[.)])\s+/, '').trim())
    .filter(Boolean)
}

// Separa número e unidade grudados: "500g" → "500 g", "1,5kg" → "1,5 kg"
const descolar = (t) => t.replace(/(\d)([a-zA-Z]+)/g, '$1 $2')
const singular = (p) => (p.length > 3 && p.endsWith('s') ? p.slice(0, -1) : p)

// Palavras do pedaço, em duas formas alinhadas: como foi escrito e normalizada
function tokenizar(pedaco) {
  const brutos = descolar(pedaco).split(/[\s-]+/).filter(Boolean)
  const pares = brutos
    .map((b) => {
      const limpo = b.replace(/[^\p{L}\d.,]/gu, '')
      const n = normalizar(limpo).replace(/[^a-z0-9.,]/g, '')
      const palavra = n.replace(/[.,]/g, '')
      // Números por extenso ("dois", "tres") não passam pela regra do plural
      return { bruto: limpo, p: /^\d/.test(n) ? n : NUMEROS[palavra] !== undefined ? palavra : singular(palavra) }
    })
    .filter((x) => x.p)
  return { tokens: pares.map((x) => x.bruto), ps: pares.map((x) => x.p) }
}
const capitalizar = (t) => t.charAt(0).toUpperCase() + t.slice(1)

export function lerLista(texto) {
  const itens = []
  const ficouDeFora = []

  for (const pedaco of pedacos(texto)) {
    const { tokens, ps } = tokenizar(pedaco)
    let qtd = null
    let unidade = null
    let i = 0
    const sobras = []
    let achouAlgo = false

    while (i < ps.length) {
      const p = ps[i]
      // Quantidade em número ("2", "1,5") ou por extenso ("dois", "meia")
      const numero = /^\d+([.,]\d+)?$/.test(p) ? Number(p.replace(',', '.')) : NUMEROS[p]
      if (numero !== undefined && !Number.isNaN(numero)) {
        // "meia duzia" = 6; "uma duzia" = 12
        if (ps[i + 1] === 'duzia') { qtd = numero * 12; unidade = 'un'; i += 2; continue }
        qtd = numero; i++; continue
      }
      if (p === 'duzia') { qtd = 12; unidade = 'un'; i++; continue }
      if (UNIDADES[p] && qtd !== null) { unidade = UNIDADES[p]; i++; continue }

      // Procura a frase mais longa do catálogo que começa aqui
      const achado = FRASES.find(({ p: frase }) => frase.every((w, k) => ps[i + k] === w))
      if (achado) {
        // Nome: o do catálogo; se veio por um sinônimo ("peito de frango"), usa o que a pessoa escreveu
        const porSinonimo = achado.p.join(' ') !== palavras(achado.item.nome).join(' ')
        const nome = porSinonimo ? capitalizar(tokens.slice(i, i + achado.p.length).join(' ').toLowerCase()) : achado.item.nome
        i += achado.p.length
        // Complemento: palavras seguintes que não são outro alimento nem quantidade ("tomate cereja")
        const complemento = []
        while (i < ps.length && !VAZIAS.has(ps[i]) && NUMEROS[ps[i]] === undefined && !/^\d/.test(ps[i])
          && !FRASES.some(({ p: frase }) => frase.every((w, k) => ps[i + k] === w))) {
          complemento.push(tokens[i].toLowerCase()); i++
        }
        itens.push({
          item: achado.item,
          nome,
          quantidade: qtd ?? 1,
          unidade: unidade || (qtd !== null && !unidade ? 'un' : achado.item.unidade),
          complemento: complemento.join(' '),
        })
        achouAlgo = true
        qtd = null; unidade = null
        continue
      }
      if (!VAZIAS.has(p)) sobras.push(tokens[i] || p)
      i++
    }
    // O que sobrou sem casar com nada vira "ficou de fora" (ex.: "sabão em pó")
    if (!achouAlgo) ficouDeFora.push(pedaco)
    else if (sobras.length) ficouDeFora.push(sobras.join(' '))
  }

  // Junta repetidos do mesmo alimento e mesma unidade
  const juntos = []
  for (const it of itens) {
    const igual = juntos.find((j) => j.item.id === it.item.id && j.unidade === it.unidade && j.complemento === it.complemento)
    if (igual) igual.quantidade += it.quantidade
    else juntos.push({ ...it })
  }
  return { itens: juntos, ficouDeFora }
}
