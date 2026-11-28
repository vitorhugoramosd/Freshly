// Alertas de validade usando as notificações do próprio celular.
//
// Como funciona: quando o app é aberto, ele confere se há alimentos
// vencendo e, no máximo uma vez por dia, mostra uma notificação.
// (Notificação com o app totalmente fechado exige um servidor de "push";
// fica como próximo passo, ver README.)
import { urgentes, vencidos } from './calculos'
import { hojeISO } from './datas'

const CHAVE = 'freshly-ultimo-alerta'

export function notificacoesSuportadas() {
  return typeof window !== 'undefined' && 'Notification' in window
}

export function permissaoAtual() {
  return notificacoesSuportadas() ? Notification.permission : 'unsupported'
}

export async function pedirPermissao() {
  if (!notificacoesSuportadas()) return 'unsupported'
  return Notification.requestPermission()
}

async function mostrar(titulo, corpo) {
  const opcoes = { body: corpo, icon: '/pwa-192.png', badge: '/favicon.png', tag: 'freshly-validade' }
  try {
    const reg = await navigator.serviceWorker?.getRegistration()
    if (reg) return reg.showNotification(titulo, opcoes)
  } catch { /* segue para o modo simples */ }
  new Notification(titulo, opcoes)
}

// Monta o texto da notificação. Só o que ainda está no prazo recebe
// "Que tal consumir primeiro?"; vencido nunca entra nessa frase.
export function montarTexto(proximos, passados = []) {
  if (proximos.length) {
    const nomes = proximos.slice(0, 3).map((a) => a.nome).join(', ')
    const resto = proximos.length > 3 ? ` e mais ${proximos.length - 3}` : ''
    const extra = passados.length ? ` ${passados.length} já ${passados.length === 1 ? 'passou' : 'passaram'} do prazo.` : ''
    return {
      titulo: proximos.length === 1 ? 'Um alimento vence logo' : `${proximos.length} alimentos vencem logo`,
      corpo: `${nomes}${resto}. Que tal consumir primeiro?${extra}`,
    }
  }
  const n = passados.length
  return {
    titulo: n === 1 ? 'Um alimento passou do prazo' : `${n} alimentos passaram do prazo`,
    corpo: `${n === 1 ? passados[0].nome + ' passou' : n + ' passaram'} do prazo. O mais seguro é descartar.`,
  }
}

// Chamado quando a lista carrega. "forcar" ignora o limite de 1 por dia (botão de teste).
export async function verificarAlertas(lista, forcar = false) {
  if (permissaoAtual() !== 'granted') return false
  const proximos = urgentes(lista)
  const passados = vencidos(lista)
  if (!proximos.length && !passados.length) return false
  try {
    if (!forcar && localStorage.getItem(CHAVE) === hojeISO()) return false
    localStorage.setItem(CHAVE, hojeISO())
  } catch { /* sem localStorage: mostra mesmo assim */ }
  const { titulo, corpo } = montarTexto(proximos, passados)
  await mostrar(titulo, corpo)
  return true
}
