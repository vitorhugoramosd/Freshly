// Histórico: o que foi consumido ou descartado nos últimos 60 dias,
// com "Voltar para a lista" para desfazer um toque errado.
import { useMemo } from 'react'
import { ArrowLeft, Undo2 } from 'lucide-react'
import { useApp } from '../lib/useApp'
import { useVoltar } from '../lib/useVoltar'
import { historico } from '../lib/calculos'
import { dataLocalISO, hojeISO, somarDias, formatarData } from '../lib/datas'
import { emojiDo } from '../data/categorias'

function rotuloDia(iso) {
  const hoje = hojeISO()
  if (iso === hoje) return 'Hoje'
  if (iso === somarDias(hoje, -1)) return 'Ontem'
  return formatarData(iso)
}

export default function Historico() {
  const { alimentos, marcar, notificar } = useApp()
  const voltar = useVoltar('/mais')
  const grupos = useMemo(() => {
    const porDia = new Map()
    for (const a of historico(alimentos)) {
      const dia = dataLocalISO(a.finalizado_em)
      if (!porDia.has(dia)) porDia.set(dia, [])
      porDia.get(dia).push(a)
    }
    return [...porDia.entries()]
  }, [alimentos])

  async function devolver(a) {
    try {
      await marcar(a.id, 'ativo')
      notificar(`${a.nome} voltou para a lista`)
    } catch {
      notificar('Não deu para salvar. Tente de novo.')
    }
  }

  return (
    <div className="app tela-cheia">
      <header className="barra-voltar">
        <button className="icone-btn" onClick={voltar} aria-label="Voltar"><ArrowLeft size={22} /></button>
        <h1>Histórico</h1>
        <span />
      </header>
      <div className="conteudo">
        <p className="suave">O que você consumiu ou jogou fora nos últimos 60 dias.</p>
        {!grupos.length && (
          <div className="cartao vazio">
            <span className="vazio-ilustracao" aria-hidden>🗒️</span>
            <p>Nada registrado ainda. Quando você marcar Consumi ou Joguei fora, aparece aqui.</p>
          </div>
        )}
        {grupos.map(([dia, itens]) => (
          <section key={dia} className="secao">
            <h2 className="secao-titulo">{rotuloDia(dia)}</h2>
            <div className="cartao lista">
              {itens.map((a) => (
                <div key={a.id} className="item">
                  <span className="item-abrir estatico">
                    <span className="item-emoji" aria-hidden>{emojiDo(a)}</span>
                    <span className="item-texto">
                      <span className="item-nome">{a.nome}</span>
                      <span className="item-linha">
                        <span className={`pilula ${a.status === 'consumido' ? 'ok' : 'alerta'}`}>{a.status === 'consumido' ? 'Consumido' : 'Jogado fora'}</span>
                        <span className="item-local">{new Date(a.finalizado_em).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</span>
                      </span>
                    </span>
                  </span>
                  <button className="botao pequeno fantasma" onClick={() => devolver(a)} aria-label={`Voltar ${a.nome} para a lista`}>
                    <Undo2 size={16} /> Voltar
                  </button>
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  )
}
