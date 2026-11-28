import { useMemo, useState } from 'react'
import { Sprout, Trash2, CalendarCheck, ChevronLeft, ChevronRight, Share2 } from 'lucide-react'
import { useApp } from '../lib/useApp'
import { useHoje } from '../lib/useHoje'
import { resumoEconomia, desperdicioPorCategoria } from '../lib/calculos'
import { gerarCartaoMes, compartilharCartao } from '../lib/cartaoMes'
import { formatarReais } from '../lib/datas'

// O app carrega o histórico dos últimos 2 meses, então dá para ver o mês atual e o anterior
const MESES_CARREGADOS = 2

export default function Economia() {
  const { alimentos, notificar } = useApp()
  const hoje = useHoje()
  const [voltarMeses, setVoltarMeses] = useState(0)
  const [gerando, setGerando] = useState(false)

  const referencia = useMemo(() => {
    const [a, m] = hoje.split('-').map(Number)
    return new Date(a, m - 1 - voltarMeses, 15)
  }, [hoje, voltarMeses])
  const r = useMemo(() => resumoEconomia(alimentos, referencia), [alimentos, referencia])
  const porCategoria = useMemo(() => desperdicioPorCategoria(alimentos, referencia), [alimentos, referencia])
  const maiorCategoria = Math.max(...porCategoria.map((c) => c.valor), 1)
  const nomeMes = (d) => d.toLocaleDateString('pt-BR', { month: 'long' })
  const mes = nomeMes(referencia)
  const mesAnterior = nomeMes(new Date(referencia.getFullYear(), referencia.getMonth() - 1, 15))
  const temComparativo = voltarMeses < MESES_CARREGADOS - 1

  // Barras do comparativo: altura proporcional ao maior valor
  const maior = Math.max(r.perdidoMesAnterior, r.perdido, 1)
  const variacao = r.perdidoMesAnterior
    ? Math.round(((r.perdido - r.perdidoMesAnterior) / r.perdidoMesAnterior) * 100)
    : null

  async function compartilhar() {
    setGerando(true)
    try {
      const imagem = await gerarCartaoMes({ mes, ...r })
      const resultado = await compartilharCartao(imagem, mes)
      if (resultado === 'baixado') notificar('Imagem do seu mês baixada')
    } catch (e) {
      console.error(e)
      notificar('Não deu para gerar a imagem.')
    } finally {
      setGerando(false)
    }
  }

  return (
    <>
      <section className="topo-escuro centro">
        <div className="mes-nav">
          <button className="icone-btn claro" disabled={voltarMeses >= MESES_CARREGADOS - 1} onClick={() => setVoltarMeses((v) => v + 1)} aria-label="Mês anterior"><ChevronLeft size={22} /></button>
          <p className="rotulo claro">Seu mês de {mes}</p>
          <button className="icone-btn claro" disabled={voltarMeses === 0} onClick={() => setVoltarMeses((v) => v - 1)} aria-label="Próximo mês"><ChevronRight size={22} /></button>
        </div>
        <strong className="numero-grande">{r.salvos}</strong>
        <p className="topo-frase">{r.salvos === 1 ? 'alimento salvo do lixo' : 'alimentos salvos do lixo'}</p>
        <p className="topo-sub">
          {r.salvos ? `${formatarReais(r.valorSalvo)} que não foram para o lixo` : 'Consuma o que vence em até 3 dias para salvar do lixo.'}
          {r.salvosSemPreco > 0 && <><br />{r.salvosSemPreco} {r.salvosSemPreco === 1 ? 'item sem preço' : 'itens sem preço'}</>}
        </p>
      </section>

      <div className="numeros">
        <div className="cartao numero bom">
          <Sprout size={22} aria-hidden />
          <strong>{r.salvos}</strong>
          <small>salvos do desperdício</small>
        </div>
        <div className="cartao numero bom">
          <CalendarCheck size={22} aria-hidden />
          <strong>{r.percentualNoPrazo}%</strong>
          <small>consumidos no prazo ({r.consumidosNoPrazo})</small>
        </div>
        <div className="cartao numero ruim">
          <Trash2 size={22} aria-hidden />
          <strong>{formatarReais(r.perdido)}</strong>
          <small>{r.desperdicados} {r.desperdicados === 1 ? 'foi para o lixo' : 'foram para o lixo'}</small>
        </div>
      </div>

      {temComparativo && (
        <section className="cartao bloco">
          <h3>Desperdício em reais</h3>
          <div className="comparativo">
            <div className="barras">
              <div className="barra-col">
                <span className="barra-valor">{formatarReais(r.perdidoMesAnterior)}</span>
                <div className="barra antes" style={{ height: `${(r.perdidoMesAnterior / maior) * 100}%` }} />
                <small>{mesAnterior}</small>
              </div>
              <div className="barra-col">
                <span className="barra-valor">{formatarReais(r.perdido)}</span>
                <div className="barra agora" style={{ height: `${(r.perdido / maior) * 100}%` }} />
                <small>{mes}</small>
              </div>
            </div>
            <div className="variacao">
              {variacao === null ? <><strong>—</strong><small>sem dados do mês anterior</small></>
                : <><strong className={variacao <= 0 ? 'bom' : 'ruim'}>{variacao > 0 ? '+' : ''}{variacao}%</strong><small>de desperdício</small></>}
            </div>
          </div>
          {r.perdidoSemPreco > 0 && <p className="suave pequeno">{r.perdidoSemPreco} {r.perdidoSemPreco === 1 ? 'item descartado está sem preço' : 'itens descartados estão sem preço'} e não entram na soma.</p>}
        </section>
      )}

      {porCategoria.length > 0 && (
        <section className="cartao bloco">
          <h3>O que mais foi para o lixo</h3>
          <ul className="ranking">
            {porCategoria.map((c) => (
              <li key={c.categoria}>
                <span className="ranking-nome">{c.categoria} <small className="suave">· {c.itens} {c.itens === 1 ? 'item' : 'itens'}</small></span>
                <span className="ranking-barra" aria-hidden><span style={{ width: `${Math.max(4, (c.valor / maiorCategoria) * 100)}%` }} /></span>
                <strong>{formatarReais(c.valor)}</strong>
              </li>
            ))}
          </ul>
        </section>
      )}

      <button className="botao secundario" disabled={gerando} onClick={compartilhar}>
        <Share2 size={18} /> {gerando ? 'Gerando a imagem…' : 'Compartilhar meu mês'}
      </button>

      <p className="suave pequeno centro">
        "Salvo do lixo" é o alimento consumido no prazo, quando faltavam 3 dias ou menos para vencer.
      </p>
    </>
  )
}
