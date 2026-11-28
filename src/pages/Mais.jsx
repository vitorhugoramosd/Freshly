import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Bell, LogOut, Smartphone, RotateCcw, Share, History, FileText, ChevronRight, Pencil, Palette } from 'lucide-react'
import { TEMAS, aplicarTema, lerTema } from '../lib/tema'
import { Confirmar } from '../components/Folha'
import { useApp } from '../lib/useApp'
import * as db from '../lib/db'
import { pedirPermissao, permissaoAtual, verificarAlertas } from '../lib/alertas'

export default function Mais() {
  const { sessao, nome, alimentos, notificar, recarregar } = useApp()
  const [permissao, setPermissao] = useState(permissaoAtual())
  const [instalar, setInstalar] = useState(null)
  const [editandoNome, setEditandoNome] = useState(false)
  const [novoNome, setNovoNome] = useState('')
  const [confirmarExemplos, setConfirmarExemplos] = useState(false)
  const [tema, setTema] = useState(lerTema)
  const escolherTema = (t) => { aplicarTema(t); setTema(t) }

  // No Android/Chrome o navegador avisa que o app pode ser instalado
  useEffect(() => {
    const guardar = (e) => { e.preventDefault(); setInstalar(e) }
    window.addEventListener('beforeinstallprompt', guardar)
    return () => window.removeEventListener('beforeinstallprompt', guardar)
  }, [])

  const instalado = window.matchMedia?.('(display-mode: standalone)').matches || window.navigator.standalone
  const ehIphone = /iphone|ipad|ipod/i.test(navigator.userAgent)

  // Só existe no modo demonstração: numa conta real, gravaria dados falsos na Economia
  async function carregarExemplos() {
    setConfirmarExemplos(false)
    try {
      await db.carregarExemplos()
      await recarregar()
      notificar('Alimentos de exemplo adicionados')
    } catch {
      notificar('Não foi possível adicionar os exemplos.')
    }
  }

  async function ativarAlertas() {
    const p = await pedirPermissao()
    setPermissao(p)
    if (p === 'granted') {
      const mostrou = await verificarAlertas(alimentos, true)
      notificar(mostrou ? 'Alertas ativados!' : 'Alertas ativados. Nada vencendo agora 🎉')
    } else if (p === 'denied') {
      notificar('As notificações foram bloqueadas no navegador.')
    }
  }

  async function salvarNome(e) {
    e.preventDefault()
    const n = novoNome.trim()
    if (!n) return
    try {
      await db.atualizarNome(n)
      setEditandoNome(false)
      notificar('Nome atualizado')
    } catch {
      notificar('Não foi possível salvar o nome.')
    }
  }

  return (
    <>
      <h1 className="titulo-tela">Mais</h1>

      <section className="cartao bloco perfil">
        <span className="avatar grande">{(nome || '?').charAt(0).toUpperCase()}</span>
        {editandoNome ? (
          <form className="perfil-form" onSubmit={salvarNome}>
            <input value={novoNome} onChange={(e) => setNovoNome(e.target.value)} aria-label="Seu nome" maxLength={40} autoFocus autoComplete="given-name" />
            <button className="botao pequeno">Salvar</button>
          </form>
        ) : (
          <>
            <div>
              <strong>{nome}</strong>
              <p className="suave">{sessao?.user?.email}</p>
            </div>
            <button className="icone-btn" aria-label="Editar nome" onClick={() => { setNovoNome(nome); setEditandoNome(true) }}><Pencil size={18} /></button>
          </>
        )}
      </section>

      <nav className="cartao lista">
        <Link to="/historico" className="linha-link"><History size={20} /> <span>Histórico</span> <ChevronRight size={18} /></Link>
        <Link to="/termos" className="linha-link"><FileText size={20} /> <span>Termos de uso e privacidade</span> <ChevronRight size={18} /></Link>
      </nav>

      <section className="cartao bloco">
        <h3><Palette size={18} /> Tema</h3>
        <div className="segmentado" role="group" aria-label="Tema do app">
          {TEMAS.map(([valor, rotulo]) => (
            <button key={valor} type="button" aria-pressed={tema === valor} className={tema === valor ? 'ativo' : ''} onClick={() => escolherTema(valor)}>{rotulo}</button>
          ))}
        </div>
        <p className="suave pequeno">Automático segue o modo claro ou escuro do celular.</p>
      </section>

      <section className="cartao bloco">
        <h3><Bell size={18} /> Alertas de validade</h3>
        <p className="suave">Avisamos quando um alimento vence em até 2 dias, uma vez por dia, ao abrir o app.</p>
        {permissao === 'granted' && <p className="msg info">Alertas ativados neste aparelho.</p>}
        {permissao === 'denied' && <p className="msg erro">Bloqueados. Libere as notificações nas configurações do navegador.</p>}
        {permissao === 'unsupported' && <p className="msg erro">{ehIphone && !instalado ? 'No iPhone, instale o app na tela inicial primeiro para ativar os alertas.' : 'Este navegador não suporta notificações.'}</p>}
        {permissao === 'default' && <button className="botao" onClick={ativarAlertas}>Ativar alertas</button>}
        {permissao === 'granted' && <button className="botao secundario" onClick={() => verificarAlertas(alimentos, true).then((ok) => !ok && notificar('Nada vencendo agora 🎉'))}>Testar alerta agora</button>}
      </section>

      {!instalado && (
        <section className="cartao bloco">
          <h3><Smartphone size={18} /> Instalar o app</h3>
          {instalar ? (
            <button className="botao" onClick={async () => { instalar.prompt(); await instalar.userChoice; setInstalar(null) }}>Instalar Freshly</button>
          ) : ehIphone ? (
            <p className="suave">No Safari, toque em <Share size={14} /> <strong>Compartilhar</strong> e depois em <strong>Adicionar à Tela de Início</strong>.</p>
          ) : (
            <p className="suave">No menu do navegador (⋮), toque em <strong>Instalar app</strong> ou <strong>Adicionar à tela inicial</strong>.</p>
          )}
        </section>
      )}

      {db.MODO_DEMO && (
        <button className="botao secundario" onClick={() => setConfirmarExemplos(true)}>
          <RotateCcw size={18} /> Restaurar dados de exemplo
        </button>
      )}
      <Confirmar
        aberta={confirmarExemplos}
        titulo="Restaurar os dados de exemplo?"
        texto="A lista deste aparelho volta para os alimentos de exemplo."
        rotulo="Restaurar"
        aoConfirmar={carregarExemplos}
        aoFechar={() => setConfirmarExemplos(false)}
      />

      <button className="botao fantasma perigo" onClick={db.sair}><LogOut size={18} /> Sair da conta</button>
      <p className="suave pequeno centro">Freshly {import.meta.env.VITE_APP_VERSION} · Mais organização. Menos desperdício.</p>
    </>
  )
}
