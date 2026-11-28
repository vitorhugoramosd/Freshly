// Moldura das telas principais: conteúdo + barra de abas embaixo + botão "+"
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { Home, Package, ChefHat, PiggyBank, Menu, Plus } from 'lucide-react'
import { useApp } from '../lib/useApp'
import { MODO_DEMO } from '../lib/db'

const ABAS = [
  { para: '/', rotulo: 'Início', Icone: Home },
  { para: '/alimentos', rotulo: 'Alimentos', Icone: Package },
  { para: '/receitas', rotulo: 'Receitas', Icone: ChefHat },
  { para: '/economia', rotulo: 'Economia', Icone: PiggyBank },
  { para: '/mais', rotulo: 'Mais', Icone: Menu },
]

// O + aparece só onde faz sentido cadastrar, para não cobrir conteúdo nas outras telas
const COM_BOTAO = ['/', '/alimentos']

export default function Layout() {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const comBotao = COM_BOTAO.includes(pathname)

  return (
    <div className="app">
      {MODO_DEMO && <div className="faixa-demo">Modo demonstração: os dados ficam só neste aparelho</div>}
      <main className={`conteudo ${comBotao ? 'com-fab' : ''}`}>
        <Outlet />
      </main>

      {comBotao && (
        <button className="fab" aria-label="Adicionar alimento" onClick={() => navigate('/alimentos/novo')}>
          <Plus size={28} strokeWidth={2.5} />
        </button>
      )}

      <nav className="abas" aria-label="Navegação principal">
        {ABAS.map(({ para, rotulo, Icone }) => (
          <NavLink key={para} to={para} end={para === '/'} className="aba">
            <span className="aba-icone"><Icone size={22} /></span>
            <span>{rotulo}</span>
          </NavLink>
        ))}
      </nav>

    </div>
  )
}

// Mensagem rápida no rodapé, com botão opcional (ex.: "Desfazer").
// Fica no App, para aparecer em todas as telas (inclusive as cheias).
export function Aviso() {
  const { aviso, fecharAviso: fechar } = useApp()
  if (!aviso) return null
  return (
    <div className={`toast ${aviso.tipo === 'festa' ? 'festa' : ''}`} role="status">
      {aviso.tipo === 'festa' && <span aria-hidden>🎉</span>}
      <span className="toast-texto">{aviso.texto}</span>
      {aviso.acao && (
        <button className="toast-acao" onClick={() => { fechar(); aviso.acao.fazer() }}>{aviso.acao.rotulo}</button>
      )}
    </div>
  )
}
