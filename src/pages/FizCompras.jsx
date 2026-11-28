// Fiz compras: cadastrar a compra inteira de uma vez.
// 1) "Você costuma comprar"  2) colar ou ditar a lista  3) grade dos alimentos
// sem data impressa. Depois, uma revisão com os prazos e "Salvar tudo".
import { useMemo, useState } from 'react'
import { ArrowLeft, Check, ClipboardList, Mic, Minus, Plus, X } from 'lucide-react'
import { useApp } from '../lib/useApp'
import { useVoltar } from '../lib/useVoltar'
import { useHoje } from '../lib/useHoje'
import { useSalvarNovos } from '../lib/useSalvar'
import { SEM_DATA_IMPRESSA, itemDoAlimento, limiteValidade, prazoSugerido } from '../lib/catalogo'
import { lerLista } from '../lib/lista'
import { formatarData, somarDias, textoVencimento } from '../lib/datas'
import { LOCAIS } from '../data/categorias'

const chave = (item, complemento = '') => `${item.id}|${complemento}`

// Ditar: reconhecimento de voz do navegador. No iPhone com o app instalado não funciona.
const Reconhecimento = typeof window !== 'undefined' ? (window.SpeechRecognition || window.webkitSpeechRecognition) : null
const ehIphoneInstalado = typeof window !== 'undefined' && /iphone|ipad|ipod/i.test(navigator.userAgent)
  && (window.navigator.standalone || window.matchMedia?.('(display-mode: standalone)').matches)
const podeDitar = Boolean(Reconhecimento) && !ehIphoneInstalado

export default function FizCompras() {
  const voltar = useVoltar('/')
  const hoje = useHoje()
  const { alimentos, notificar } = useApp()
  const salvarNovos = useSalvarNovos()
  const [marcados, setMarcados] = useState(() => new Map())
  const [texto, setTexto] = useState('')
  const [deFora, setDeFora] = useState([])
  const [ouvindo, setOuvindo] = useState(false)
  const [revisando, setRevisando] = useState(false)
  const [salvando, setSalvando] = useState(false)

  // Os 8 alimentos do catálogo que a pessoa mais cadastrou
  const costuma = useMemo(() => {
    const contagem = new Map()
    for (const a of alimentos) {
      const it = itemDoAlimento(a)
      if (!it || it.sobra) continue
      contagem.set(it.id, { item: it, n: (contagem.get(it.id)?.n || 0) + 1 })
    }
    return [...contagem.values()].sort((a, b) => b.n - a.n).slice(0, 8).map((c) => c.item)
  }, [alimentos])

  const novoMarcado = (item, extra = {}) => ({
    item,
    nome: extra.nome || item.nome,
    complemento: extra.complemento || '',
    quantidade: extra.quantidade || 1,
    unidade: extra.unidade || item.unidade,
    local: item.local,
    validade: prazoSugerido(item, item.local, hoje) || '',
  })

  const alternar = (item) => setMarcados((m) => {
    const novo = new Map(m)
    const k = chave(item)
    if (novo.has(k)) novo.delete(k)
    else novo.set(k, novoMarcado(item))
    return novo
  })
  const marcarTodos = (itens) => setMarcados((m) => {
    const novo = new Map(m)
    for (const it of itens) if (!novo.has(chave(it))) novo.set(chave(it), novoMarcado(it))
    return novo
  })

  function adicionarTexto(t = texto) {
    const { itens, ficouDeFora } = lerLista(t)
    setMarcados((m) => {
      const novo = new Map(m)
      for (const it of itens) {
        const k = chave(it.item, it.complemento)
        const atual = novo.get(k)
        if (atual && atual.unidade === it.unidade) novo.set(k, { ...atual, quantidade: atual.quantidade + it.quantidade })
        else novo.set(k, novoMarcado(it.item, it))
      }
      return novo
    })
    setDeFora(ficouDeFora)
    setTexto('')
    if (itens.length) notificar(`${itens.length} ${itens.length === 1 ? 'alimento marcado' : 'alimentos marcados'}`)
    else if (ficouDeFora.length) notificar('Nenhum alimento reconhecido nessa lista')
  }

  function ditar() {
    const rec = new Reconhecimento()
    rec.lang = 'pt-BR'
    rec.interimResults = false
    rec.onresult = (e) => {
      const falado = [...e.results].map((r) => r[0].transcript).join(' ')
      setTexto((t) => (t ? `${t}\n${falado}` : falado))
      adicionarTexto(falado)
    }
    rec.onerror = () => notificar('Não deu para ouvir. Confira a permissão do microfone.')
    rec.onend = () => setOuvindo(false)
    setOuvindo(true)
    rec.start()
  }

  const lista = [...marcados.entries()]
  const atualizar = (k, mudancas) => setMarcados((m) => new Map(m).set(k, { ...m.get(k), ...mudancas }))
  const remover = (k) => setMarcados((m) => { const novo = new Map(m); novo.delete(k); return novo })
  const faltaData = lista.filter(([, v]) => !v.validade)

  async function salvarTudo() {
    if (faltaData.length) return notificar(`Falta a data de ${faltaData.length === 1 ? faltaData[0][1].nome : `${faltaData.length} alimentos`}`)
    setSalvando(true)
    try {
      const { somados, criados } = await salvarNovos(lista.map(([, v]) => ({
        nome: v.complemento ? `${v.nome} ${v.complemento}` : v.nome,
        catalogo_id: v.item.id,
        categoria: v.item.categoria,
        local: v.local,
        validade: v.validade,
        quantidade: v.quantidade,
        unidade: v.unidade,
        preco: null,
      })))
      const total = somados + criados
      notificar(`${total} ${total === 1 ? 'alimento salvo' : 'alimentos salvos'}${somados ? ` (${somados} somado${somados > 1 ? 's' : ''} ao que já tinha)` : ''}`)
      voltar()
    } catch {
      notificar('Não deu para salvar. Tente de novo.')
      setSalvando(false)
    }
  }

  if (revisando) {
    return (
      <div className="app tela-cheia">
        <header className="barra-voltar">
          <button className="icone-btn" onClick={() => setRevisando(false)} aria-label="Voltar para a escolha"><ArrowLeft size={22} /></button>
          <h1>Conferir compras</h1>
          <span />
        </header>
        <div className="conteudo com-barra">
          <p className="suave">Confira o lugar e o prazo de cada um. Itens com data impressa pedem a data da embalagem.</p>
          <div className="cartao lista">
            {lista.map(([k, v]) => (
              <LinhaRevisao key={k} v={v} hoje={hoje} mudar={(m) => atualizar(k, m)} remover={() => remover(k)} />
            ))}
          </div>
          {!lista.length && <p className="vazio">Nada marcado.</p>}
        </div>
        <div className="barra-inferior">
          <button className="botao" disabled={salvando || !lista.length} onClick={salvarTudo}>
            {salvando ? 'Salvando…' : `Salvar ${lista.length} ${lista.length === 1 ? 'alimento' : 'alimentos'}`}
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="app tela-cheia">
      <header className="barra-voltar">
        <button className="icone-btn" onClick={voltar} aria-label="Voltar"><ArrowLeft size={22} /></button>
        <h1>Fiz compras</h1>
        <span />
      </header>
      <div className="conteudo com-barra">
        {costuma.length > 0 && (
          <section className="secao">
            <div className="linha-titulo">
              <p className="rotulo">Você costuma comprar</p>
              <button className="link" onClick={() => marcarTodos(costuma)}>Marcar todos</button>
            </div>
            <Grade itens={costuma} marcados={marcados} alternar={alternar} />
          </section>
        )}

        <section className="cartao bloco">
          <h3><ClipboardList size={18} /> Colar a lista do mercado</h3>
          <textarea className="area-texto" rows={4} value={texto} onChange={(e) => setTexto(e.target.value)}
            placeholder={'Ex.:\n2 kg de frango\nmeia dúzia de ovos\nalface, tomate'} aria-label="Lista de compras" />
          <div className="linha">
            <button className="botao" disabled={!texto.trim()} onClick={() => adicionarTexto()}>Adicionar</button>
            {podeDitar && (
              <button className="botao secundario" disabled={ouvindo} onClick={ditar} aria-label="Ditar a lista">
                <Mic size={18} /> {ouvindo ? 'Ouvindo…' : 'Ditar'}
              </button>
            )}
          </div>
          {deFora.length > 0 && <p className="suave pequeno"><strong>Ficou de fora</strong> (não é alimento da lista): {deFora.join(', ')}</p>}
        </section>

        <section className="secao">
          <p className="rotulo">Sem data impressa</p>
          <p className="suave pequeno">Toque em tudo o que você trouxe. O prazo vem estimado.</p>
          <Grade itens={SEM_DATA_IMPRESSA} marcados={marcados} alternar={alternar} />
        </section>
      </div>
      <div className="barra-inferior">
        <button className="botao" disabled={!lista.length} onClick={() => setRevisando(true)}>
          {lista.length ? `Conferir ${lista.length} ${lista.length === 1 ? 'alimento' : 'alimentos'}` : 'Marque o que você comprou'}
        </button>
      </div>
    </div>
  )
}

function Grade({ itens, marcados, alternar }) {
  return (
    <div className="grade" role="group">
      {itens.map((it) => {
        const ativo = marcados.has(chave(it))
        return (
          <button key={it.id} className={`grade-item ${ativo ? 'ativo' : ''}`} aria-pressed={ativo} onClick={() => alternar(it)}>
            {ativo && <Check size={14} className="grade-check" aria-hidden />}
            <span aria-hidden>{it.emoji}</span>
            {it.nome}
          </button>
        )
      })}
    </div>
  )
}

// Uma linha da revisão: lugar, prazo (com − e +) ou data da embalagem
function LinhaRevisao({ v, hoje, mudar, remover }) {
  const limite = limiteValidade(v.item, v.local, hoje)
  const prazo = prazoSugerido(v.item, v.local, hoje)
  const trocarLocal = (local) => mudar({ local, validade: prazoSugerido(v.item, local, hoje) || (v.item.embalagem ? v.validade : '') })
  const ajustar = (d) => {
    const nova = somarDias(v.validade || hoje, d)
    mudar({ validade: limite && nova > limite ? limite : nova < hoje ? hoje : nova })
  }
  return (
    <div className="revisao-linha">
      <div className="revisao-topo">
        <span className="item-emoji" aria-hidden>{v.item.emoji}</span>
        <span className="item-texto">
          <span className="item-nome">{v.complemento ? `${v.nome} ${v.complemento}` : v.nome}</span>
          <small className="suave">{Number(v.quantidade).toLocaleString('pt-BR')} {v.unidade}</small>
        </span>
        <button className="icone-btn" onClick={remover} aria-label={`Tirar ${v.nome}`}><X size={18} /></button>
      </div>
      <select className="revisao-local" value={v.local} onChange={(e) => trocarLocal(e.target.value)} aria-label={`Onde guardar ${v.nome}`}>
        {LOCAIS.map((l) => <option key={l}>{l}</option>)}
      </select>
      {prazo && v.validade ? (
        <div className="prazo-linha pequena">
          <button type="button" className="icone-btn redondo" onClick={() => ajustar(-1)} aria-label="Um dia a menos"><Minus size={16} /></button>
          <span className="prazo-data"><strong>{formatarData(v.validade)}</strong><small>{textoVencimento(v.validade)}</small></span>
          <button type="button" className="icone-btn redondo" onClick={() => ajustar(1)} aria-label="Um dia a mais" disabled={Boolean(limite && v.validade >= limite)}><Plus size={16} /></button>
        </div>
      ) : (
        <label className="campo">
          <span className={v.validade ? '' : 'erro-campo'}>{v.item.embalagem ? 'Data da embalagem' : 'Informe a data'}</span>
          <input type="date" value={v.validade} max={limite || undefined} onChange={(e) => mudar({ validade: e.target.value })} />
        </label>
      )}
    </div>
  )
}
