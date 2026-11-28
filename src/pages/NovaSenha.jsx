// Tela aberta pelo link de "esqueci minha senha" (evento PASSWORD_RECOVERY)
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../lib/useApp'
import * as db from '../lib/db'

export default function NovaSenha() {
  const { fimRecuperacao, notificar } = useApp()
  const navigate = useNavigate()
  const [senha, setSenha] = useState('')
  const [erro, setErro] = useState('')
  const [enviando, setEnviando] = useState(false)

  async function salvar(e) {
    e.preventDefault()
    setErro('')
    if (senha.length < 6) return setErro('A senha precisa ter pelo menos 6 caracteres.')
    setEnviando(true)
    try {
      await db.trocarSenha(senha)
      fimRecuperacao()
      notificar('Senha alterada!')
      navigate('/', { replace: true })
    } catch (err) {
      setErro(err.message)
      setEnviando(false)
    }
  }

  return (
    <div className="login">
      <div className="login-marca">
        <h1>Nova senha</h1>
        <p>Escolha uma senha nova para entrar no Freshly.</p>
      </div>
      <form className="cartao login-form" onSubmit={salvar} noValidate>
        <label className="campo">
          <span>Nova senha</span>
          <input type="password" value={senha} onChange={(e) => setSenha(e.target.value)} autoComplete="new-password" placeholder="Mínimo 6 caracteres" autoFocus />
        </label>
        {erro && <p className="msg erro" role="alert">{erro}</p>}
        <button className="botao" disabled={enviando}>{enviando ? 'Salvando…' : 'Salvar nova senha'}</button>
      </form>
    </div>
  )
}
