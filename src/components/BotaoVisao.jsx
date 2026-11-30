// Botão que alterna entre a visão de computador (tela inteira) e a de celular.
// Só aparece em telas largas; no celular de verdade ele fica escondido pelo CSS.
import { useState } from 'react'
import { Monitor, Smartphone } from 'lucide-react'
import { aplicarVisao, lerVisao } from '../lib/visao'

export default function BotaoVisao() {
  const [visao, setVisao] = useState(lerVisao)
  const celular = visao === 'celular'
  function trocar() {
    const nova = celular ? 'computador' : 'celular'
    aplicarVisao(nova)
    setVisao(nova)
  }
  return (
    <button className="botao-visao" onClick={trocar}>
      {celular ? <Monitor size={18} /> : <Smartphone size={18} />}
      {celular ? 'Ver em tela cheia' : 'Ver como celular'}
    </button>
  )
}
