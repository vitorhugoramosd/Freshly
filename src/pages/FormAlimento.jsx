// Tela de cadastrar (rota /alimentos/novo) e de editar (rota /alimentos/:id)
import { useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, ChevronDown, Minus, Plus, Trash2 } from 'lucide-react'
import { useApp } from '../lib/useApp'
import { useVoltar } from '../lib/useVoltar'
import { useHoje } from '../lib/useHoje'
import { CATEGORIAS, LOCAIS, UNIDADES, emojiDo } from '../data/categorias'
import { FONTE_PRAZOS } from '../data/catalogo'
import { diasEntre, formatarData, somarDias, textoVencimento, formatarReais } from '../lib/datas'
import { validarAlimento } from '../lib/validacao'
import { acharMesmoLote, juntarLote, mesmosAlimentos } from '../lib/lotes'
import { buscarCatalogo, itemDoAlimento, itemPorNome, limiteValidade, palavras, prazoSugerido } from '../lib/catalogo'
import * as db from '../lib/db'
import NaoEncontrado from '../components/NaoEncontrado'
import Esqueleto from '../components/Esqueleto'
import { Confirmar } from '../components/Folha'

const VAZIO = { nome: '', quantidade: 1, unidade: 'un', categoria: 'Legumes e verduras', local: 'Geladeira', validade: '', preco: '', catalogo_id: null }

// Atalhos de validade para quando não há prazo estimado
const ATALHOS = [['Amanhã', 1], ['3 dias', 3], ['1 semana', 7], ['1 mês', 30]]

// Escolhe o que mostrar: esqueleto enquanto carrega, "não encontrado" ou o formulário
export default function FormAlimento() {
  const { id } = useParams()
  const { alimentos, carregando } = useApp()
  const voltar = useVoltar('/alimentos')

  if (!id) return <Formulario key="novo" inicial={VAZIO} />

  const item = alimentos.find((a) => a.id === id)
  if (item) {
    const preco = item.preco === null || item.preco === undefined ? '' : formatarReais(Number(item.preco)).replace(/R\$\s?/, '')
    return <Formulario key={id} id={id} inicial={{ ...VAZIO, ...item, preco, catalogo_id: item.catalogo_id || itemDoAlimento(item)?.id || null }} />
  }
  if (carregando) {
    return (
      <div className="app tela-cheia">
        <header className="barra-voltar">
          <button className="icone-btn" onClick={voltar} aria-label="Voltar"><ArrowLeft size={22} /></button>
          <h1>Editar alimento</h1><span />
        </header>
        <div className="conteudo"><div className="cartao lista"><Esqueleto linhas={3} /></div></div>
      </div>
    )
  }
  return <NaoEncontrado titulo="Alimento não encontrado" texto="Ele pode ter sido excluído." destino="/alimentos" rotulo="Ver alimentos" emoji="🧺" />
}

function Formulario({ id, inicial }) {
  const editando = Boolean(id)
  const navigate = useNavigate()
  const voltar = useVoltar('/alimentos')
  const hoje = useHoje()
  const { alimentos, adicionar, atualizar, excluir, restaurar, notificar } = useApp()
  const [form, setForm] = useState(inicial)
  const [erros, setErros] = useState({})
  const [erroGeral, setErroGeral] = useState('')
  const [salvando, setSalvando] = useState(false)
  const [confirmarExclusao, setConfirmarExclusao] = useState(false)
  const [confirmarForaCatalogo, setConfirmarForaCatalogo] = useState(false)
  const [mostrarSugestoes, setMostrarSugestoes] = useState(false)
  const [detalhes, setDetalhes] = useState(editando)
  const [escolherData, setEscolherData] = useState(editando)
  // A data foi digitada à mão? Então trocar o local não recalcula
  const [dataManual, setDataManual] = useState(editando)

  const item = form.catalogo_id ? itemDoAlimento({ catalogo_id: form.catalogo_id }) : null
  // O limite de segurança vale no cadastro e quando o local muda na edição
  const limite = !editando || form.local !== inicial.local ? limiteValidade(item, form.local, hoje) : null
  const sugestoes = useMemo(() => (form.nome.trim().length >= 2 ? buscarCatalogo(form.nome, 6) : []), [form.nome])
  const nomeExato = sugestoes.length === 1 && palavras(sugestoes[0].nome).join(' ') === palavras(form.nome).join(' ')

  const mudar = (campo) => (e) => setForm((f) => ({ ...f, [campo]: e.target.value }))
  const passo = form.unidade === 'g' || form.unidade === 'ml' ? 50 : 1
  const alterarQtd = (delta) => setForm((f) => ({ ...f, quantidade: Math.max(passo, Number(f.quantidade || 0) + delta) }))

  // Escolher um alimento do catálogo preenche o resto
  function escolher(it) {
    setMostrarSugestoes(false)
    setErros((e) => ({ ...e, nome: undefined }))
    setDataManual(false)
    setEscolherData(false)
    setForm((f) => ({
      ...f,
      nome: it.nome,
      catalogo_id: it.id,
      categoria: it.categoria,
      unidade: editando ? f.unidade : it.unidade,
      local: editando ? f.local : it.local,
      validade: editando ? f.validade : (prazoSugerido(it, it.local, hoje) || ''),
    }))
  }

  // Digitar no nome: mantém o item do catálogo se o texto continua começando por ele
  // ("Tomate" + "cereja"); senão, procura o nome exato; senão, fica fora do catálogo
  function digitarNome(e) {
    const nome = e.target.value
    setMostrarSugestoes(true)
    setForm((f) => {
      const atual = f.catalogo_id ? itemDoAlimento({ catalogo_id: f.catalogo_id }) : null
      const base = atual ? palavras(atual.nome) : []
      const digitado = palavras(nome)
      const continua = atual && base.every((p, i) => digitado[i] === p)
      const exato = continua ? atual : itemPorNome(nome)
      return { ...f, nome, catalogo_id: exato ? exato.id : null }
    })
  }

  // Trocar o local recalcula o prazo (se a data não foi digitada à mão)
  function trocarLocal(local) {
    setForm((f) => {
      const novo = { ...f, local }
      if (!dataManual && item) {
        const prazo = prazoSugerido(item, local, hoje)
        if (prazo) novo.validade = prazo
      }
      return novo
    })
  }

  // − e + do prazo estimado. O + para no limite de segurança; o − é livre.
  const ajustarPrazo = (delta) => {
    setDataManual(true)
    setForm((f) => {
      const nova = somarDias(f.validade || hoje, delta)
      return { ...f, validade: limite && nova > limite ? limite : nova }
    })
  }

  const prazo = prazoSugerido(item, form.local, hoje)
  const semPrazoConfiavel = item && !item.embalagem && !prazo

  // Repetidos: mesmo alimento com a mesma validade (e unidade) soma no registro existente
  const iguais = editando ? [] : mesmosAlimentos(alimentos, form.nome)
  const loteIgual = editando || !form.validade ? null : acharMesmoLote(alimentos, form)
  const qtd = (a) => `${Number(a.quantidade).toLocaleString('pt-BR')} ${a.unidade}`
  let avisoRepetido = ''
  if (loteIgual) {
    avisoRepetido = `Você já tem ${qtd(loteIgual)} de ${loteIgual.nome} com essa validade. Ao salvar, a quantidade é somada nele.`
  } else if (iguais.length) {
    const outro = iguais[0]
    avisoRepetido = form.validade && outro.validade === form.validade
      ? `Você já tem ${outro.nome} com essa validade, mas em ${outro.unidade}. Este fica separado.`
      : `Você já tem ${outro.nome}, que ${textoVencimento(outro.validade).toLowerCase()}. Este fica separado, com a validade dele.`
  }

  async function salvar(e, confirmado = false) {
    e?.preventDefault()
    setErroGeral('')
    const { ok, erros: novosErros, dados } = validarAlimento(form)
    if (ok && limite && form.validade > limite) {
      novosErros.validade = `Para carnes, peixes e sobras, o app não passa do prazo estimado (${formatarData(limite)}). Na dúvida, jogue fora.`
    }
    setErros(novosErros)
    if (Object.keys(novosErros).length) {
      if (novosErros.preco || novosErros.quantidade) setDetalhes(true)
      return
    }
    // Nome fora do catálogo: confirma antes (e guarda como sugestão)
    if (!editando && !form.catalogo_id && !confirmado) {
      setConfirmarForaCatalogo(true)
      return
    }

    setSalvando(true)
    try {
      if (confirmado) db.sugerirAlimento(dados.nome)
      const lote = editando ? null : acharMesmoLote(alimentos, dados)
      if (editando) {
        await atualizar(id, dados)
        notificar('Alimento atualizado')
      } else if (lote) {
        const salvo = await atualizar(lote.id, juntarLote(lote, dados))
        notificar(`Somado ao registro de ${salvo.nome} que você já tinha (agora ${qtd(salvo)})`)
      } else {
        await adicionar(dados)
        notificar('Alimento salvo!')
      }
      voltar()
    } catch (err) {
      console.error(err)
      setErroGeral('Não foi possível salvar. Confira sua internet e tente de novo.')
      setSalvando(false)
    }
  }

  async function apagar() {
    setConfirmarExclusao(false)
    const copia = alimentos.find((a) => a.id === id)
    try {
      await excluir(id)
      notificar('Alimento excluído', {
        acao: { rotulo: 'Desfazer', fazer: () => restaurar(copia).then(() => notificar(`${copia.nome} voltou para a lista`)).catch(() => notificar('Não deu para desfazer.')) },
      })
      navigate('/alimentos', { replace: true })
    } catch {
      setErroGeral('Não foi possível excluir.')
    }
  }

  const diasRestantes = form.validade ? diasEntre(hoje, form.validade) : null
  const listaAberta = mostrarSugestoes && sugestoes.length > 0 && !nomeExato

  return (
    <div className="app tela-cheia">
      <header className="barra-voltar">
        <button className="icone-btn" onClick={voltar} aria-label="Voltar"><ArrowLeft size={22} /></button>
        <h1>{editando ? 'Editar alimento' : 'Adicionar alimento'}</h1>
        {editando ? <button className="icone-btn perigo" onClick={() => setConfirmarExclusao(true)} aria-label="Excluir"><Trash2 size={20} /></button> : <span />}
      </header>

      <form className="conteudo form" onSubmit={salvar} noValidate>
        <div className="emoji-preview" aria-hidden>{item?.emoji || emojiDo(form)}</div>

        <div className="campo autocompletar">
          <label htmlFor="nome-alimento">Nome do alimento</label>
          <input id="nome-alimento" value={form.nome} onChange={digitarNome} placeholder="Ex.: Tomate" autoFocus={!editando} maxLength={80}
            autoComplete="off" role="combobox" aria-expanded={listaAberta} aria-controls="sugestoes-alimento" aria-autocomplete="list"
            aria-invalid={Boolean(erros.nome)} onFocus={() => setMostrarSugestoes(true)} />
          {listaAberta && (
            <ul id="sugestoes-alimento" className="sugestoes" role="listbox">
              {sugestoes.map((it) => (
                <li key={it.id} role="option" aria-selected={form.catalogo_id === it.id}>
                  <button type="button" onClick={() => escolher(it)}>
                    <span aria-hidden>{it.emoji}</span> {it.nome}
                    <small>{it.categoria}</small>
                  </button>
                </li>
              ))}
            </ul>
          )}
          {!editando && form.nome.trim().length >= 3 && !form.catalogo_id && !sugestoes.length && (
            <small className="dica-campo">Não encontramos "{form.nome.trim()}" na lista de alimentos. Confira o nome.</small>
          )}
          {erros.nome && <small className="erro-campo">{erros.nome}</small>}
        </div>

        <div className="campo">
          <span>Onde está guardado</span>
          <div className="segmentado">
            {LOCAIS.map((l) => (
              <button type="button" key={l} aria-pressed={form.local === l} className={form.local === l ? 'ativo' : ''} onClick={() => trocarLocal(l)}>{l}</button>
            ))}
          </div>
        </div>

        {/* Prazo: estimado pelo catálogo, data da embalagem ou atalhos */}
        <section className="cartao bloco prazo">
          {item?.embalagem && <p className="prazo-titulo">Use a data impressa na embalagem</p>}
          {semPrazoConfiavel && <p className="prazo-titulo">Não temos um prazo confiável para {item.nome.toLowerCase()}. Informe a data.</p>}
          {prazo && !escolherData && form.validade && (
            <>
              <p className="prazo-titulo">Prazo estimado</p>
              <div className="prazo-linha">
                <button type="button" className="icone-btn redondo" onClick={() => ajustarPrazo(-1)} aria-label="Um dia a menos"><Minus size={18} /></button>
                <span className="prazo-data">
                  <strong>{formatarData(form.validade)}</strong>
                  <small>{textoVencimento(form.validade)}</small>
                </span>
                <button type="button" className="icone-btn redondo" onClick={() => ajustarPrazo(1)} aria-label="Um dia a mais"
                  disabled={Boolean(limite && form.validade >= limite)}><Plus size={18} /></button>
              </div>
              <button type="button" className="link" onClick={() => setEscolherData(true)}>Escolher outra data</button>
            </>
          )}
          {(!prazo || escolherData || !form.validade) && (
            <>
              <label className="campo">
                <span>{item?.embalagem ? 'Data da embalagem' : 'Data de validade'}</span>
                <input type="date" value={form.validade} max={limite || undefined}
                  onChange={(e) => { setDataManual(true); mudar('validade')(e) }} aria-invalid={Boolean(erros.validade)} />
              </label>
              {!item?.embalagem && (
                <div className="chips">
                  {(semPrazoConfiavel ? ATALHOS.slice(1, 3) : ATALHOS).map(([rotulo, dias]) => {
                    const data = somarDias(hoje, dias)
                    const bloqueado = Boolean(limite && data > limite)
                    return (
                      <button type="button" key={rotulo} className="chip" disabled={bloqueado}
                        onClick={() => { setDataManual(true); setForm((f) => ({ ...f, validade: data })) }}>{rotulo}</button>
                    )
                  })}
                </div>
              )}
            </>
          )}
          {erros.validade && <small className="erro-campo">{erros.validade}</small>}
          {limite && <p className="suave pequeno">Para carnes, peixes e sobras, o app não passa do prazo estimado. Na dúvida, jogue fora.</p>}
          {prazo && (
            <p className="suave pequeno">
              <a className="link" href={FONTE_PRAZOS.url} target="_blank" rel="noreferrer">{FONTE_PRAZOS.texto}</a>. É uma estimativa: confira o alimento.
            </p>
          )}
          {diasRestantes !== null && diasRestantes < 0 && !editando && (
            <p className="msg alerta-vencido">Esta data já passou. Alimento vencido não deve ser consumido.</p>
          )}
        </section>

        {avisoRepetido && <p className={`msg ${loteIgual ? 'info' : 'aviso-repetido'}`} role="status">{avisoRepetido}</p>}

        <button type="button" className="detalhes-botao" aria-expanded={detalhes} onClick={() => setDetalhes((d) => !d)}>
          Mais detalhes <small>quantidade, categoria e preço</small> <ChevronDown size={18} />
        </button>
        {detalhes && (
          <>
            <div className="campo">
              <span>Quantidade</span>
              <div className="linha">
                <input type="number" inputMode="decimal" min="0" step="any" value={form.quantidade} onChange={mudar('quantidade')} aria-label="Quantidade" aria-invalid={Boolean(erros.quantidade)} />
                <select value={form.unidade} onChange={mudar('unidade')} aria-label="Unidade" className="curto">
                  {UNIDADES.map((u) => <option key={u}>{u}</option>)}
                </select>
                <div className="contador-btns">
                  <button type="button" onClick={() => alterarQtd(-passo)} aria-label="Diminuir"><Minus size={18} /></button>
                  <button type="button" onClick={() => alterarQtd(passo)} aria-label="Aumentar"><Plus size={18} /></button>
                </div>
              </div>
              {erros.quantidade && <small className="erro-campo">{erros.quantidade}</small>}
            </div>

            <label className="campo">
              <span>Categoria</span>
              <select value={form.categoria} onChange={mudar('categoria')}>
                {CATEGORIAS.map((c) => <option key={c}>{c}</option>)}
              </select>
            </label>

            <label className="campo">
              <span>Quanto pagou? <em>(opcional, usado na Economia)</em></span>
              <input inputMode="decimal" value={form.preco} onChange={mudar('preco')} placeholder="R$ 0,00" aria-invalid={Boolean(erros.preco)} />
              {erros.preco && <small className="erro-campo">{erros.preco}</small>}
            </label>
          </>
        )}

        {erroGeral && <p className="msg erro">{erroGeral}</p>}
        <button className="botao" disabled={salvando}>{salvando ? 'Salvando…' : 'Salvar'}</button>
      </form>

      <Confirmar
        aberta={confirmarForaCatalogo}
        titulo={`Não encontramos "${form.nome.trim()}" na lista de alimentos`}
        texto="Confira se é mesmo um alimento e se o nome está certo. Se estiver, salve assim mesmo: vamos considerar incluir na lista."
        rotulo="Salvar assim mesmo"
        aoConfirmar={() => { setConfirmarForaCatalogo(false); salvar(null, true) }}
        aoFechar={() => setConfirmarForaCatalogo(false)}
      >
        {sugestoes.length > 0 && <p className="suave pequeno">Você quis dizer: {sugestoes.slice(0, 3).map((s) => s.nome).join(', ')}?</p>}
      </Confirmar>
      <Confirmar
        aberta={confirmarExclusao}
        titulo={`Excluir ${form.nome || 'este alimento'}?`}
        texto="Ele some também das estatísticas."
        rotulo="Excluir"
        perigo
        aoConfirmar={apagar}
        aoFechar={() => setConfirmarExclusao(false)}
      />
    </div>
  )
}
