import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Clock, Gauge } from 'lucide-react'
import { useApp } from '../lib/useApp'
import { sugerirReceitas } from '../lib/calculos'
import { diasAte } from '../lib/datas'

const FILTROS = ['Todas', 'Usa o que vence hoje', 'Rápidas', 'Saudáveis']

export default function Receitas() {
  const { alimentos } = useApp()
  const [filtro, setFiltro] = useState('Todas')
  const sugestoes = useMemo(() => sugerirReceitas(alimentos), [alimentos])

  const lista = sugestoes.filter((r) => {
    if (filtro === 'Todas') return true
    if (filtro === 'Usa o que vence hoje') return r.usados.some((a) => diasAte(a.validade) === 0)
    return r.tags.includes(filtro)
  })

  return (
    <>
      <p className="rotulo">Sugestões de hoje</p>
      <h1 className="titulo-tela">Receitas com o que vence primeiro</h1>

      <div className="chips">
        {FILTROS.map((f) => <button key={f} className={`chip ${filtro === f ? 'ativo' : ''}`} onClick={() => setFiltro(f)}>{f}</button>)}
      </div>

      {!lista.length && (
        <div className="cartao vazio">
          {!sugestoes.length && <span className="vazio-ilustracao" aria-hidden>🍳</span>}
          <p>{sugestoes.length ? 'Nenhuma receita nesse filtro.' : 'Nenhuma receita com o que você tem em casa agora. Cadastre frutas, verduras, ovos ou sobras para receber sugestões.'}</p>
        </div>
      )}

      <div className="receitas">
        {lista.map((r) => (
          <Link key={r.id} to={`/receitas/${r.id}`} className="cartao receita">
            <span className="receita-emoji" aria-hidden>{r.emoji}</span>
            <span className="receita-texto">
              <strong>{r.nome}</strong>
              <span className="receita-meta"><Clock size={14} /> {r.minutos} min <Gauge size={14} /> {r.dificuldade}</span>
              <span className="receita-pilulas">
                {r.usados.slice(0, 3).map((a) => <span key={a.id} className="pilula ok">{a.nome}</span>)}
                {r.usados.length > 3 && <span className="pilula neutra">+{r.usados.length - 3}</span>}
              </span>
            </span>
          </Link>
        ))}
      </div>
    </>
  )
}
