// Boas-vindas: aparecem só na primeira vez neste aparelho
export const CHAVE_BOAS_VINDAS = 'freshly-boas-vindas-v1'

export function viuBoasVindas() {
  try { return localStorage.getItem(CHAVE_BOAS_VINDAS) === 'sim' } catch { return true }
}

export function marcarBoasVindasVistas() {
  try { localStorage.setItem(CHAVE_BOAS_VINDAS, 'sim') } catch { /* segue mesmo assim */ }
}
