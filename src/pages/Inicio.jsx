import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ChevronRight, Search, TriangleAlert, ShoppingBasket, CookingPot, Flame } from 'lucide-react'
import { useApp } from '../lib/useApp'
import { useHoje } from '../lib/useHoje'
import { agruparPorPrioridade, resumoEconomia, ativos, emRisco, sequencia } from '../lib/calculos'
import { formatarReais } from '../lib/datas'
import { normalizar } from '../data/categorias'
import ItemAlimento from '../components/ItemAlimento'
import Cabecalho from '../components/Cabecalho'
import Esqueleto from '../components/Esqueleto'

export default function Inicio() {
  const { nome, alimentos, carregando, erro } = useApp()
  const hoje = useHoje()
  const navigate = useNavigate()
  const [busca, setBusca] = useState('')

  // Tudo recalculado a cada render: o useHoje renderiza de novo à meia-noite
  const grupos = agruparPorPrioridade(alimentos)
  const economia = useMemo(() => resumoEconomia(alimentos), [alimentos])
  const risco = emRisco(alimentos)
  const dias = sequencia(alimentos, hoje)
  // "Consumir primeiro" só mostra o que ainda está no prazo. Vencido vai para o cartão vermelho.
  const primeiro = [...grupos.agora, ...grupos.breve]
  const atencao = grupos.vencido.length + primeiro.length
  const dataLonga = new Date(`${hoje}T12:00:00`).toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })
  const dataHoje = dataLonga.charAt(0).toUpperCase() + dataLonga.slice(1)

  const resultados = busca
    ? ativos(alimentos).filter((a) => normalizar(a.nome).includes(normalizar(busca)))
    : null

  return (
    <>
      <section className="topo-escuro">
        <Cabecalho />
        <p className="topo-data">{dataHoje}</p>
        <h1 className="saudacao">Olá, {primeiroNome(nome)}!</h1>
        <p className="topo-frase">
          {atencao
            ? <><strong>{atencao}</strong> {atencao === 1 ? 'alimento pede' : 'alimentos pedem'} atenção esta semana</>
            : 'Nada vencendo esta semana. Tudo em dia!'}
        </p>
        <label className="busca escura">
          <Search size={18} />
          <input type="search" value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar alimento…" aria-label="Buscar alimento" />
        </label>
      </section>

      {erro && <p className="msg erro">{erro}</p>}

      {resultados ? (
        <section className="cartao lista">
          {resultados.length ? resultados.map((a) => <ItemAlimento key={a.id} alimento={a} mostrarLocal />)
            : <p className="vazio">Nenhum alimento com esse nome.</p>}
        </section>
      ) : (
        <>
          {grupos.vencido.length > 0 && (
            <div className="cartao aviso-vencido">
              <TriangleAlert size={22} aria-hidden />
              <span>
                <strong>{grupos.vencido.length} {grupos.vencido.length === 1 ? 'passou' : 'passaram'} do prazo</strong>
                <small>O mais seguro é descartar.</small>
              </span>
              <Link to="/alimentos#vencido" className="botao pequeno perigoso">Registrar descarte</Link>
            </div>
          )}

          <div className="atalhos">
            <Link to="/alimentos/compras" className="atalho"><ShoppingBasket size={20} aria-hidden /> Fiz compras</Link>
            <Link to="/alimentos/sobra" className="atalho"><CookingPot size={20} aria-hidden /> Guardar sobra</Link>
          </div>

          {dias >= 2 && (
            <p className="sequencia"><Flame size={18} aria-hidden /> <strong>{dias} dias seguidos</strong> cuidando da geladeira</p>
          )}

          <div className="dupla">
            <Link to="/alimentos" className="cartao mini risco">
              <small>Vence esta semana</small>
              <strong>{formatarReais(risco.valor)}</strong>
              {risco.semPreco > 0 && <small>{risco.semPreco} {risco.semPreco === 1 ? 'item sem preço' : 'itens sem preço'}</small>}
            </Link>
            <Link to="/economia" className="cartao mini salvo">
              <small>Salvos no mês</small>
              <strong>{economia.salvos}</strong>
              <small>{formatarReais(economia.valorSalvo)} longe do lixo</small>
            </Link>
          </div>

          <div className="linha-titulo">
            <p className="rotulo">Consumir primeiro</p>
            <Link to="/alimentos" className="link">Ver todos</Link>
          </div>
          <section className="cartao lista">
            {carregando && !alimentos.length && <Esqueleto />}
            {primeiro.slice(0, 5).map((a) => <ItemAlimento key={a.id} alimento={a} />)}
            {!carregando && ativos(alimentos).length > 0 && !primeiro.length && (
              <p className="vazio">Nada vencendo nos próximos 7 dias 🎉</p>
            )}
            {!carregando && !ativos(alimentos).length && (
              <div className="vazio">
                <span className="vazio-ilustracao" aria-hidden>🧺</span>
                <p>Sua geladeira ainda está vazia por aqui. Comece pelo que estraga: frutas, verduras, carnes e sobras.</p>
                <button className="botao pequeno" onClick={() => navigate('/alimentos/compras')}>Cadastrar minha última compra</button>
              </div>
            )}
          </section>

          <Link to="/economia" className="cartao economia-resumo">
            <span>
              <small>Seu mês no Freshly</small>
              <strong>{economia.salvos} {economia.salvos === 1 ? 'alimento salvo' : 'alimentos salvos'}</strong>
              <small>do lixo · {formatarReais(economia.perdido)} descartados</small>
            </span>
            <ChevronRight size={20} />
          </Link>
        </>
      )}
    </>
  )
}

function primeiroNome(nome) {
  const n = (nome || '').split(' ')[0]
  return n ? n.charAt(0).toUpperCase() + n.slice(1) : 'tudo bem'
}
