// Leitura de números digitados pela pessoa.

// Lê um preço em reais: "R$ 7,50", "1.234,56", "7.50", "10".
// Devolve null para vazio, um número com 2 casas para valor válido e NaN para inválido.
export function lerPreco(texto) {
  if (texto === null || texto === undefined) return null
  if (typeof texto === 'number') return Number.isFinite(texto) && texto >= 0 ? Math.round(texto * 100) / 100 : NaN
  let t = String(texto).replace(/R\$/gi, '').replace(/\s+/g, '')
  if (t === '') return null
  if (!/^[\d.,]+$/.test(t)) return NaN // negativo, letra ou outro símbolo
  const virgulas = (t.match(/,/g) || []).length
  if (virgulas > 1) return NaN
  if (virgulas === 1) {
    // Com vírgula, ela é a decimal e os pontos são milhar
    const [inteiro, decimal] = t.split(',')
    if (!/^\d{1,3}(\.\d{3})*$|^\d+$/.test(inteiro) || !/^\d{0,2}$/.test(decimal)) return NaN
    t = inteiro.replace(/\./g, '') + '.' + (decimal || '0')
  } else if (t.includes('.')) {
    // Só com ponto: "1.234" (3 dígitos no fim) é milhar; "7.50" é decimal
    if (/^\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, '')
    else if (!/^\d+\.\d{1,2}$/.test(t)) return NaN
  }
  const n = Number(t)
  return Number.isFinite(n) ? Math.round(n * 100) / 100 : NaN
}
