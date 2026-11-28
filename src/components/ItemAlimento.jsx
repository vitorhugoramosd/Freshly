// Uma linha da lista de alimentos (emoji, nome, vencimento, barra de frescor)
// com o painel de ações
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronRight, Check, Trash2, Pencil, Scissors, PackageOpen, Snowflake, Minus, Plus } from 'lucide-react'
import { emojiDo } from '../data/categorias'
import { classeVencimento, diasAte, hojeISO, somarDias, textoVencimento } from '../lib/datas'
import { frescor } from '../lib/calculos'
import { itemDoAlimento } from '../lib/catalogo'
import { useMarcar } from '../lib/useMarcar'
import { useApp } from '../lib/useApp'
import Folha from './Folha'

export default function ItemAlimento({ alimento, mostrarLocal = false }) {
  const [aberto, setAberto] = useState(false)
  const [salvando, setSalvando] = useState(false)
  const marcarCom = useMarcar()
  const { notificar } = useApp()
  const d = diasAte(alimento.validade)
  // ✓ rápido só para o que vence de hoje a 7 dias. Vencido nunca ganha o ✓.
  const consumoRapido = d >= 0 && d <= 7
  const vida = frescor(alimento)

  async function consumirRapido() {
    if (salvando) return
    setSalvando(true)
    try {
      await marcarCom(alimento, 'consumido')
    } catch {
      notificar('Não deu para salvar. Tente de novo.')
      setSalvando(false)
    }
  }

  return (
    <>
      <div className="item">
        <button className="item-abrir" onClick={() => setAberto(true)}>
          <span className="item-emoji" aria-hidden>{emojiDo(alimento)}</span>
          <span className="item-texto">
            <span className="item-nome">{alimento.nome}</span>
            <span className="item-linha">
              <span className={`pilula ${classeVencimento(alimento.validade)}`}>{textoVencimento(alimento.validade)}</span>
              {mostrarLocal && <span className="item-local">{alimento.local}</span>}
            </span>
            {d >= 0 && (
              <span className={`frescor ${classeVencimento(alimento.validade)}`} aria-hidden>
                <span style={{ width: `${Math.round(vida * 100)}%` }} />
              </span>
            )}
          </span>
          {!consumoRapido && <ChevronRight size={20} className="item-seta" aria-hidden />}
        </button>
        {consumoRapido && (
          <button className="item-check" onClick={consumirRapido} disabled={salvando} aria-label={`Consumi ${alimento.nome}`}>
            <Check size={20} strokeWidth={2.6} />
          </button>
        )}
      </div>
      {aberto && <MenuAcoes alimento={alimento} fechar={() => setAberto(false)} />}
    </>
  )
}

// Painel com as ações do alimento
function MenuAcoes({ alimento, fechar }) {
  const { notificar, atualizar, consumirParte } = useApp()
  const marcarCom = useMarcar()
  const navigate = useNavigate()
  const [salvando, setSalvando] = useState(false)
  const [parte, setParte] = useState(null) // quantidade usada, quando "Usei uma parte" está aberto
  const vencido = diasAte(alimento.validade) < 0
  const item = itemDoAlimento(alimento)
  const hoje = hojeISO()
  const total = Number(alimento.quantidade)
  const passo = alimento.unidade === 'g' || alimento.unidade === 'ml' ? 50 : alimento.unidade === 'kg' || alimento.unidade === 'L' ? 0.1 : 1

  async function executar(acao) {
    setSalvando(true)
    try {
      await acao()
      fechar()
    } catch {
      notificar('Não deu para salvar. Tente de novo.')
      setSalvando(false)
    }
  }

  const finalizar = (status) => executar(() => marcarCom(alimento, status))

  // "Abri a embalagem": encurta o prazo (nunca para depois da data impressa)
  const podeAbrir = !vencido && item?.embalagem && item.diasAberto
  const abrir = () => executar(async () => {
    const aberto = somarDias(hoje, item.diasAberto)
    const nova = aberto < alimento.validade ? aberto : alimento.validade
    await atualizar(alimento.id, { validade: nova })
    notificar(`Depois de aberto, ${alimento.nome.toLowerCase()} dura menos: agora ${textoVencimento(nova).toLowerCase()}`)
  })

  // "Mover para o freezer": troca o local e recalcula pelo prazo de freezer do catálogo
  const podeCongelar = !vencido && alimento.local !== 'Freezer'
  const congelar = () => executar(async () => {
    const dias = item?.dias?.Freezer
    const mudancas = { local: 'Freezer' }
    if (dias) mudancas.validade = somarDias(hoje, dias)
    await atualizar(alimento.id, mudancas)
    notificar(dias ? `No freezer: agora ${textoVencimento(mudancas.validade).toLowerCase()}` : 'Movido para o freezer. Confira a data em Editar.')
  })

  // "Usei uma parte": diminui a quantidade e registra a parte como consumida
  const podeParte = !vencido && total > passo
  const usarParte = () => executar(async () => {
    await consumirParte(alimento, parte)
    notificar(`Registrado: usou ${parte.toLocaleString('pt-BR')} ${alimento.unidade}`)
  })
  const ajustarParte = (delta) => setParte((p) => {
    const novo = Math.round((p + delta) * 100) / 100
    return Math.min(Math.max(novo, passo), Math.round((total - passo) * 100) / 100)
  })

  const detalhes = `${total.toLocaleString('pt-BR')} ${alimento.unidade} · ${alimento.local} · ${textoVencimento(alimento.validade)}`

  if (parte !== null) {
    return (
      <Folha aoFechar={fechar} titulo={`Quanto usou de ${alimento.nome.toLowerCase()}?`} subtitulo={`Tinha ${total.toLocaleString('pt-BR')} ${alimento.unidade}. O resto continua na lista.`} icone={emojiDo(alimento)}>
        <div className="prazo-linha">
          <button type="button" className="icone-btn redondo" onClick={() => ajustarParte(-passo)} aria-label="Menos"><Minus size={18} /></button>
          <span className="prazo-data"><strong>{parte.toLocaleString('pt-BR')} {alimento.unidade}</strong><small>resta {(Math.round((total - parte) * 100) / 100).toLocaleString('pt-BR')} {alimento.unidade}</small></span>
          <button type="button" className="icone-btn redondo" onClick={() => ajustarParte(passo)} aria-label="Mais"><Plus size={18} /></button>
        </div>
        <button className="botao" disabled={salvando} onClick={usarParte}>Registrar</button>
        <button className="botao fantasma" onClick={() => setParte(null)}>Voltar</button>
      </Folha>
    )
  }

  const consumi = (
    <button key="c" className={`botao ${vencido ? 'fantasma' : ''}`} disabled={salvando} onClick={() => finalizar('consumido')}>
      <Check size={20} /> {vencido ? 'Já tinha consumido' : 'Consumi tudo'}
    </button>
  )
  const joguei = (
    <button key="j" className={`botao ${vencido ? '' : 'secundario'}`} disabled={salvando} onClick={() => finalizar('descartado')}>
      <Trash2 size={20} /> Joguei fora
    </button>
  )

  return (
    <Folha aoFechar={fechar} titulo={alimento.nome} subtitulo={detalhes} icone={emojiDo(alimento)}>
      {vencido && <p className="msg alerta-vencido">Passou do prazo. O mais seguro é descartar.</p>}
      {vencido ? [joguei, consumi] : [consumi, joguei]}
      {(podeParte || podeAbrir || podeCongelar) && (
        <div className="acoes-extras">
          {podeParte && <button className="acao-extra" disabled={salvando} onClick={() => setParte(Math.round((Math.round(total / 2 / passo) * passo || passo) * 100) / 100)}><Scissors size={18} /> Usei uma parte</button>}
          {podeAbrir && <button className="acao-extra" disabled={salvando} onClick={abrir}><PackageOpen size={18} /> Abri a embalagem</button>}
          {podeCongelar && <button className="acao-extra" disabled={salvando} onClick={congelar}><Snowflake size={18} /> Mover para o freezer</button>}
        </div>
      )}
      <button className="botao fantasma" onClick={() => navigate(`/alimentos/${alimento.id}`)}>
        <Pencil size={18} /> Editar
      </button>
    </Folha>
  )
}
