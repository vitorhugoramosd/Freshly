// Guarda a escolha de visão (computador ou celular) neste navegador.
// A classe "visao-celular" no <html> faz o CSS voltar ao layout de celular.
const CHAVE = 'freshly-visao'

export function lerVisao() {
  try { return localStorage.getItem(CHAVE) || 'computador' } catch { return 'computador' }
}

export function aplicarVisao(visao) {
  document.documentElement.classList.toggle('visao-celular', visao === 'celular')
  try { localStorage.setItem(CHAVE, visao) } catch { /* navegador sem armazenamento: só não lembra a escolha */ }
}
