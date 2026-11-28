// Tratador de erro geral (error boundary): se uma tela quebrar, mostra uma
// mensagem com botão para recarregar, em vez de deixar a página em branco.
import { Component } from 'react'

export default class ErroGeral extends Component {
  state = { erro: null }

  static getDerivedStateFromError(erro) {
    return { erro }
  }

  componentDidCatch(erro, info) {
    console.error(erro, info)
  }

  render() {
    if (!this.state.erro) return this.props.children
    return (
      <div className="app tela-cheia">
        <div className="conteudo nao-encontrado">
          <span className="vazio-ilustracao" aria-hidden>🥴</span>
          <h1 className="titulo-tela">Algo deu errado</h1>
          <p className="suave">Seus dados estão salvos. Recarregue para continuar.</p>
          <button className="botao" onClick={() => window.location.reload()}>Toque para recarregar</button>
        </div>
      </div>
    )
  }
}
