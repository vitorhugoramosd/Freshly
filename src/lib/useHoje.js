// Data de hoje ("AAAA-MM-DD") que se atualiza sozinha: à meia-noite e
// quando o app volta a ficar visível. Assim "Vence amanhã" vira "Vence hoje".
import { useEffect, useState } from 'react'
import { hojeISO } from './datas'

export function useHoje() {
  const [hoje, setHoje] = useState(hojeISO)
  useEffect(() => {
    const conferir = () => setHoje(hojeISO())
    const agora = new Date()
    const meiaNoite = new Date(agora.getFullYear(), agora.getMonth(), agora.getDate() + 1, 0, 0, 1)
    const timer = setTimeout(conferir, meiaNoite - agora)
    const aoVoltar = () => document.visibilityState === 'visible' && conferir()
    document.addEventListener('visibilitychange', aoVoltar)
    return () => { clearTimeout(timer); document.removeEventListener('visibilitychange', aoVoltar) }
  }, [hoje])
  return hoje
}
