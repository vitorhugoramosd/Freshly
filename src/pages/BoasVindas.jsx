// Boas-vindas: 3 telas na primeira vez, que dá para pular.
// A última diz o que vale cadastrar e leva direto para a primeira compra.
import { useState } from 'react'
import { marcarBoasVindasVistas } from '../lib/boasVindas'

const TELAS = [
  {
    emoji: '🥬🍅🥛',
    titulo: 'Saiba o que consumir primeiro',
    texto: 'Cadastre o que você tem em casa e o Freshly organiza do que vence antes ao que vence depois.',
  },
  {
    emoji: '✅💚',
    titulo: 'Salve comida e dinheiro',
    texto: 'Toque no ✓ quando consumir. No fim do mês, você vê quanto deixou de ir para o lixo.',
  },
  {
    emoji: '🍌🥩🍲',
    titulo: 'Comece pelo que estraga',
    texto: 'Frutas, verduras, carnes, laticínios e sobras. Arroz, café e enlatados duram meses: não precisa cadastrar.',
    seguranca: true,
  },
]

export default function BoasVindas({ aoTerminar }) {
  const [tela, setTela] = useState(0)
  const atual = TELAS[tela]
  const ultima = tela === TELAS.length - 1

  function terminar(destino) {
    marcarBoasVindasVistas()
    aoTerminar(destino)
  }

  return (
    <div className="boas-vindas">
      <button className="link pular" onClick={() => terminar('/')}>Pular</button>
      <div className="boas-vindas-corpo" key={tela}>
        <span className="boas-vindas-emoji" aria-hidden>{atual.emoji}</span>
        <h1>{atual.titulo}</h1>
        <p>{atual.texto}</p>
        {atual.seguranca && <p className="pequeno nota">O Freshly organiza prazos. Ele não avalia se um alimento está bom para comer.</p>}
      </div>
      <div className="pontos" aria-label={`Tela ${tela + 1} de ${TELAS.length}`}>
        {TELAS.map((_, i) => <span key={i} className={i === tela ? 'ativo' : ''} />)}
      </div>
      {ultima ? (
        <div className="boas-vindas-botoes">
          <button className="botao claro" onClick={() => terminar('/alimentos/compras')}>Cadastrar minha última compra</button>
          <button className="link" onClick={() => terminar('/')}>Agora não</button>
        </div>
      ) : (
        <button className="botao claro" onClick={() => setTela((t) => t + 1)}>Continuar</button>
      )}
    </div>
  )
}
