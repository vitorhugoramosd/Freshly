// Tela de "não encontrado": endereço inválido, receita ou alimento que não existe
import { Link } from 'react-router-dom'

export default function NaoEncontrado({ titulo = 'Página não encontrada', texto, destino = '/', rotulo = 'Ir para o início', emoji = '🔍' }) {
  return (
    <div className="app tela-cheia">
      <div className="conteudo nao-encontrado">
        <span className="vazio-ilustracao" aria-hidden>{emoji}</span>
        <h1 className="titulo-tela">{titulo}</h1>
        {texto && <p className="suave">{texto}</p>}
        <Link to={destino} replace className="botao">{rotulo}</Link>
      </div>
    </div>
  )
}
