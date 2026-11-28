import { useEffect, useMemo, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Search } from 'lucide-react'
import { useApp } from '../lib/useApp'
import { useHoje } from '../lib/useHoje'
import { agruparPorPrioridade, ativos } from '../lib/calculos'
import { CATEGORIAS, LOCAIS, normalizar } from '../data/categorias'
import ItemAlimento from '../components/ItemAlimento'
import Esqueleto from '../components/Esqueleto'

const SECOES = [
  ['vencido', 'Vencidos', 'Passou do prazo. O mais seguro é descartar.'],
  ['agora', 'Consumir agora', 'Vencem em até 2 dias.'],
  ['breve', 'Em breve', 'Vencem nesta semana.'],
  ['depois', 'Depois', 'Ainda têm bastante tempo.'],
]

export default function Alimentos() {
  const { alimentos, carregando } = useApp()
  useHoje()
  const navigate = useNavigate()
  const { hash } = useLocation()
  const [local, setLocal] = useState('Todos')
  const [categoria, setCategoria] = useState('Todas')
  const [busca, setBusca] = useState('')

  // Categorias que existem em casa, para os chips não mostrarem filtros vazios
  const categorias = useMemo(() => {
    const emCasa = new Set(ativos(alimentos).map((a) => a.categoria))
    return CATEGORIAS.filter((c) => emCasa.has(c))
  }, [alimentos])

  const filtrados = useMemo(() => alimentos.filter((a) =>
    (local === 'Todos' || a.local === local)
    && (categoria === 'Todas' || a.categoria === categoria)
    && (!busca || normalizar(a.nome).includes(normalizar(busca)))), [alimentos, local, categoria, busca])
  // Recalculado a cada render: o useHoje faz a tela renderizar de novo à meia-noite
  const grupos = agruparPorPrioridade(filtrados)
  const total = Object.values(grupos).reduce((s, g) => s + g.length, 0)

  // Vindo do cartão "passaram do prazo" do Início (/alimentos#vencido), rola até o grupo
  useEffect(() => {
    if (!hash || !total) return
    document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [hash, total])

  const semNada = !carregando && !ativos(alimentos).length

  return (
    <>
      <p className="rotulo">Sua casa</p>
      <h1 className="titulo-tela">Alimentos</h1>
      <p className="suave">{total} {total === 1 ? 'item' : 'itens'} em casa</p>

      <label className="busca">
        <Search size={18} />
        <input type="search" value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar alimento…" aria-label="Buscar alimento" />
      </label>

      <div className="chips" role="group" aria-label="Filtrar por local">
        {['Todos', ...LOCAIS].map((l) => (
          <button key={l} aria-pressed={local === l} className={`chip ${local === l ? 'ativo' : ''}`} onClick={() => setLocal(l)}>{l}</button>
        ))}
      </div>
      {categorias.length > 1 && (
        <div className="chips" role="group" aria-label="Filtrar por categoria">
          {['Todas', ...categorias].map((c) => (
            <button key={c} aria-pressed={categoria === c} className={`chip leve ${categoria === c ? 'ativo' : ''}`} onClick={() => setCategoria(c)}>{c}</button>
          ))}
        </div>
      )}

      {carregando && !alimentos.length && <div className="cartao lista"><Esqueleto /></div>}

      {semNada && (
        <div className="cartao vazio">
          <span className="vazio-ilustracao" aria-hidden>🧺</span>
          <p><strong>Comece pelo que estraga.</strong> Frutas, verduras, carnes, laticínios e sobras são o que mais vai para o lixo.</p>
          <button className="botao pequeno" onClick={() => navigate('/alimentos/novo')}>Cadastrar alimento</button>
        </div>
      )}
      {!semNada && total === 0 && !carregando && <div className="cartao vazio"><p>Nenhum alimento com esse filtro.</p></div>}

      {SECOES.map(([chave, titulo, dica]) => grupos[chave].length > 0 && (
        <section key={chave} id={chave} className="secao">
          <h2 className={`secao-titulo ${chave}`}>{titulo} <span className="contador">{grupos[chave].length}</span></h2>
          <p className="suave pequeno">{dica}</p>
          <div className="cartao lista">
            {grupos[chave].map((a) => <ItemAlimento key={a.id} alimento={a} mostrarLocal={local === 'Todos'} />)}
          </div>
        </section>
      ))}
    </>
  )
}
