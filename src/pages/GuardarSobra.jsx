// Guardar sobra: escolhe o prato, o lugar e guarda. 3 toques a partir do Início.
// O prazo é curto (3 dias na geladeira, 2 meses no freezer) e o + não passa dele.
import { useState } from 'react'
import { ArrowLeft, Minus, Plus } from 'lucide-react'
import { useApp } from '../lib/useApp'
import { useVoltar } from '../lib/useVoltar'
import { useHoje } from '../lib/useHoje'
import { useSalvarNovos } from '../lib/useSalvar'
import { SOBRAS } from '../data/catalogo'
import { limiteValidade, prazoSugerido } from '../lib/catalogo'
import { formatarData, somarDias, textoVencimento } from '../lib/datas'

export default function GuardarSobra() {
  const voltar = useVoltar('/')
  const hoje = useHoje()
  const { notificar } = useApp()
  const salvarNovos = useSalvarNovos()
  const [tipo, setTipo] = useState(null)
  const [local, setLocal] = useState('Geladeira')
  const [validade, setValidade] = useState('')
  const [salvando, setSalvando] = useState(false)

  const limite = tipo ? limiteValidade(tipo, local, hoje) : null

  function escolher(t) {
    setTipo(t)
    setValidade(prazoSugerido(t, local, hoje))
  }
  function trocarLocal(l) {
    setLocal(l)
    if (tipo) setValidade(prazoSugerido(tipo, l, hoje))
  }
  const ajustar = (delta) => setValidade((v) => {
    const nova = somarDias(v, delta)
    if (nova < hoje) return hoje
    return limite && nova > limite ? limite : nova
  })

  async function guardar() {
    setSalvando(true)
    try {
      const { somados } = await salvarNovos([{
        nome: tipo.nome, catalogo_id: tipo.id, categoria: 'Sobras', local, validade,
        quantidade: 1, unidade: 'un', preco: null,
      }])
      notificar(somados ? `Somado à ${tipo.nome.toLowerCase()} que já estava guardada` : `${tipo.nome} guardada. Vence ${textoVencimento(validade).replace('Vence ', '')}.`)
      voltar()
    } catch {
      notificar('Não deu para salvar. Tente de novo.')
      setSalvando(false)
    }
  }

  return (
    <div className="app tela-cheia">
      <header className="barra-voltar">
        <button className="icone-btn" onClick={voltar} aria-label="Voltar"><ArrowLeft size={22} /></button>
        <h1>Guardar sobra</h1>
        <span />
      </header>
      <div className="conteudo">
        <p className="suave">Qual é a sobra?</p>
        <div className="grade" role="group" aria-label="Tipo de sobra">
          {SOBRAS.map((s) => (
            <button key={s.id} className={`grade-item ${tipo?.id === s.id ? 'ativo' : ''}`} aria-pressed={tipo?.id === s.id} onClick={() => escolher(s)}>
              <span aria-hidden>{s.emoji}</span>
              {s.nome.replace('Sobra de ', '')}
            </button>
          ))}
        </div>

        {tipo && (
          <>
            <div className="segmentado">
              {['Geladeira', 'Freezer'].map((l) => (
                <button type="button" key={l} aria-pressed={local === l} className={local === l ? 'ativo' : ''} onClick={() => trocarLocal(l)}>{l}</button>
              ))}
            </div>
            <section className="cartao bloco prazo">
              <p className="prazo-titulo">Prazo estimado</p>
              <div className="prazo-linha">
                <button type="button" className="icone-btn redondo" onClick={() => ajustar(-1)} aria-label="Um dia a menos"><Minus size={18} /></button>
                <span className="prazo-data">
                  <strong>{formatarData(validade)}</strong>
                  <small>{textoVencimento(validade)}</small>
                </span>
                <button type="button" className="icone-btn redondo" onClick={() => ajustar(1)} aria-label="Um dia a mais" disabled={Boolean(limite && validade >= limite)}><Plus size={18} /></button>
              </div>
              <p className="suave pequeno">Sobras duram pouco: o app não passa do prazo estimado. Na dúvida, jogue fora.</p>
            </section>
            <button className="botao" disabled={salvando} onClick={guardar}>{salvando ? 'Guardando…' : `Guardar ${tipo.nome.toLowerCase()}`}</button>
          </>
        )}
      </div>
    </div>
  )
}
