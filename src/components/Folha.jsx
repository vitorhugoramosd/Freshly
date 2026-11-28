// Painel que sobe de baixo ("bottom sheet"), acessível:
// role="dialog" + aria-modal, foco preso dentro dele, fecha com Esc ou tocando
// no fundo, devolve o foco a quem abriu e trava a rolagem da página de trás.
import { useEffect, useId, useRef } from 'react'
import { X } from 'lucide-react'

const FOCAVEIS = 'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

export default function Folha({ aberta = true, aoFechar, titulo, subtitulo, icone, children }) {
  const painel = useRef(null)
  const idTitulo = useId()
  // Guarda o aoFechar mais recente sem refazer o efeito (que roubaria o foco a cada render)
  const fecharRef = useRef(aoFechar)
  useEffect(() => { fecharRef.current = aoFechar })

  useEffect(() => {
    if (!aberta) return
    const quemAbriu = document.activeElement
    const rolagem = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const primeiro = painel.current?.querySelector(FOCAVEIS)
    primeiro?.focus()

    function teclado(e) {
      if (e.key === 'Escape') { e.preventDefault(); fecharRef.current(); return }
      if (e.key !== 'Tab' || !painel.current) return
      const itens = [...painel.current.querySelectorAll(FOCAVEIS)]
      if (!itens.length) return
      const [inicio, fim] = [itens[0], itens[itens.length - 1]]
      if (e.shiftKey && document.activeElement === inicio) { e.preventDefault(); fim.focus() }
      else if (!e.shiftKey && document.activeElement === fim) { e.preventDefault(); inicio.focus() }
    }
    document.addEventListener('keydown', teclado)
    return () => {
      document.removeEventListener('keydown', teclado)
      document.body.style.overflow = rolagem
      if (quemAbriu && document.contains(quemAbriu)) quemAbriu.focus()
    }
  }, [aberta])

  if (!aberta) return null
  return (
    <div className="sheet-fundo" onClick={aoFechar}>
      <div ref={painel} className="sheet" role="dialog" aria-modal="true" aria-labelledby={idTitulo} onClick={(e) => e.stopPropagation()}>
        <div className="sheet-topo">
          {icone && <span className="item-emoji grande" aria-hidden>{icone}</span>}
          <div>
            <h3 id={idTitulo}>{titulo}</h3>
            {subtitulo && <p className="suave">{subtitulo}</p>}
          </div>
          <button className="icone-btn" aria-label="Fechar" onClick={aoFechar}><X size={20} /></button>
        </div>
        {children}
      </div>
    </div>
  )
}

// Confirmação no estilo do app, no lugar do window.confirm
export function Confirmar({ aberta = true, titulo, texto, rotulo = 'Confirmar', perigo = false, aoConfirmar, aoFechar, children }) {
  return (
    <Folha aberta={aberta} aoFechar={aoFechar} titulo={titulo}>
      {texto && <p className="suave">{texto}</p>}
      {children}
      <button className={`botao ${perigo ? 'perigoso' : ''}`} onClick={aoConfirmar}>{rotulo}</button>
      <button className="botao fantasma" onClick={aoFechar}>Cancelar</button>
    </Folha>
  )
}
