import { useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'
import { ArrowLeft, Check, Clock, Gauge, X, CookingPot } from 'lucide-react'
import { useApp } from '../lib/useApp'
import { useVoltar } from '../lib/useVoltar'
import { RECEITAS } from '../data/receitas'
import { ingredientesDaReceita, salvoDoLixo } from '../lib/calculos'
import { classeVencimento, textoVencimento } from '../lib/datas'
import NaoEncontrado from '../components/NaoEncontrado'
import Folha from '../components/Folha'

export default function DetalheReceita() {
  const { id } = useParams()
  const voltar = useVoltar('/receitas')
  const { alimentos } = useApp()
  const receita = RECEITAS.find((r) => r.id === id)
  const ingredientes = useMemo(() => (receita ? ingredientesDaReceita(receita, alimentos) : []), [receita, alimentos])
  const [cozinhando, setCozinhando] = useState(false)

  if (!receita) {
    return <NaoEncontrado titulo="Receita não encontrada" texto="Ela pode ter saído da lista." destino="/receitas" rotulo="Ver receitas" emoji="🍳" />
  }

  const emCasa = ingredientes.filter((i) => i.tem)

  return (
    <div className="app tela-cheia">
      <header className="barra-voltar">
        <button className="icone-btn" onClick={voltar} aria-label="Voltar"><ArrowLeft size={22} /></button>
        <h1>Receita</h1>
        <span />
      </header>
      <div className="conteudo">
        <div className="receita-capa" aria-hidden><span>{receita.emoji}</span></div>
        <h2 className="titulo-tela">{receita.nome}</h2>
        <p className="receita-meta grande"><Clock size={16} /> {receita.minutos} min <Gauge size={16} /> {receita.dificuldade}</p>

        <section className="cartao bloco">
          <h3>Ingredientes</h3>
          <ul className="ingredientes">
            {ingredientes.map((i) => (
              <li key={i.chave} className={i.tem ? 'tem' : 'falta'}>
                <span className="marca-ingrediente" aria-hidden>{i.tem ? <Check size={16} strokeWidth={3} /> : <X size={16} strokeWidth={3} />}</span>
                <span className="ingrediente-nome">
                  {i.nome}
                  <span className="sr-only">{i.tem ? ' (tem em casa)' : ' (falta)'}</span>
                </span>
                {i.tem
                  ? <span className={`pilula ${classeVencimento(i.alimento.validade)}`}>{textoVencimento(i.alimento.validade)}</span>
                  : <span className="suave pequeno" aria-hidden>falta</span>}
              </li>
            ))}
          </ul>
          <p className="suave pequeno"><strong>Básicos de casa:</strong> {receita.extras.join(', ')}</p>
        </section>

        <section className="cartao bloco">
          <h3>Modo de preparo</h3>
          <ol className="passos">{receita.passos.map((p, i) => <li key={i}>{p}</li>)}</ol>
        </section>

        {emCasa.length > 0 && (
          <button className="botao" onClick={() => setCozinhando(true)}><CookingPot size={20} /> Cozinhei esta receita</button>
        )}
      </div>
      {cozinhando && <Cozinhei ingredientes={emCasa} fechar={() => setCozinhando(false)} />}
    </div>
  )
}

// Registra de uma vez os ingredientes usados como consumidos
function Cozinhei({ ingredientes, fechar }) {
  const { marcarVarios, notificar } = useApp()
  const itens = ingredientes.map((i) => i.alimento)
  const [marcados, setMarcados] = useState(() => new Set(itens.map((a) => a.id)))
  const [salvando, setSalvando] = useState(false)

  const alternar = (idItem) => setMarcados((m) => {
    const novo = new Set(m)
    if (novo.has(idItem)) novo.delete(idItem)
    else novo.add(idItem)
    return novo
  })

  async function confirmar() {
    const ids = [...marcados]
    if (!ids.length) return fechar()
    setSalvando(true)
    try {
      const salvos = await marcarVarios(ids, 'consumido')
      const desfazer = { rotulo: 'Desfazer', fazer: () => marcarVarios(ids, 'ativo').catch(() => notificar('Não deu para desfazer.')) }
      const n = ids.length
      const salvouAlgo = salvos.some(salvoDoLixo)
      notificar(`${n} ${n === 1 ? 'ingrediente registrado' : 'ingredientes registrados'}. Bom apetite!`, { acao: desfazer, tipo: salvouAlgo ? 'festa' : undefined })
      fechar()
    } catch {
      notificar('Não deu para salvar. Tente de novo.')
      setSalvando(false)
    }
  }

  return (
    <Folha aoFechar={fechar} titulo="O que você usou?" subtitulo="Os marcados saem da lista como consumidos.">
      <div className="checklist">
        {itens.map((a) => (
          <label key={a.id} className="check-linha">
            <input type="checkbox" checked={marcados.has(a.id)} onChange={() => alternar(a.id)} />
            <span>{a.nome}</span>
            <span className={`pilula ${classeVencimento(a.validade)}`}>{textoVencimento(a.validade)}</span>
          </label>
        ))}
      </div>
      <button className="botao" disabled={salvando} onClick={confirmar}>{salvando ? 'Salvando…' : 'Registrar como consumidos'}</button>
    </Folha>
  )
}
