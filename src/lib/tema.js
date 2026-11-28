// Tema do app: 'auto' (segue o celular), 'claro' ou 'escuro'.
// A escolha fica salva só neste aparelho.
const CHAVE = 'freshly-tema'
export const TEMAS = [['auto', 'Automático'], ['claro', 'Claro'], ['escuro', 'Escuro']]

export function lerTema() {
  try {
    const t = localStorage.getItem(CHAVE)
    return t === 'claro' || t === 'escuro' ? t : 'auto'
  } catch {
    return 'auto'
  }
}

export function aplicarTema(tema) {
  const raiz = document.documentElement
  if (tema === 'auto') delete raiz.dataset.tema
  else raiz.dataset.tema = tema
  try {
    if (tema === 'auto') localStorage.removeItem(CHAVE)
    else localStorage.setItem(CHAVE, tema)
  } catch { /* sem localStorage: vale só até fechar */ }
}
