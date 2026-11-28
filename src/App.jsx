// Define qual tela aparece em cada endereço (rota) do app.
import { useState } from 'react'
import { Route, Routes, useNavigate } from 'react-router-dom'
import { useApp } from './lib/useApp'
import Layout, { Aviso } from './components/Layout'
import ErroGeral from './components/ErroGeral'
import NaoEncontrado from './components/NaoEncontrado'
import Login from './pages/Login'
import Inicio from './pages/Inicio'
import Alimentos from './pages/Alimentos'
import FormAlimento from './pages/FormAlimento'
import Receitas from './pages/Receitas'
import DetalheReceita from './pages/DetalheReceita'
import Economia from './pages/Economia'
import Mais from './pages/Mais'
import Historico from './pages/Historico'
import Termos from './pages/Termos'
import NovaSenha from './pages/NovaSenha'
import GuardarSobra from './pages/GuardarSobra'
import FizCompras from './pages/FizCompras'
import BoasVindas from './pages/BoasVindas'
import { viuBoasVindas } from './lib/boasVindas'

export default function App() {
  const { sessao, recuperandoSenha } = useApp()
  const navigate = useNavigate()
  const [boasVindas, setBoasVindas] = useState(() => !viuBoasVindas())

  // Ainda descobrindo se há alguém logado: mostra só a logo
  if (sessao === undefined) return <div className="abertura"><img src="/pwa-192.png" alt="Freshly" /></div>

  // Os termos abrem mesmo sem login (link na tela de criar conta)
  if (!sessao) {
    return (
      <Routes>
        <Route path="termos" element={<Termos />} />
        <Route path="*" element={<Login />} />
      </Routes>
    )
  }

  // Chegou pelo link de "esqueci minha senha"
  if (recuperandoSenha) return <NovaSenha />

  // Primeira vez no app: 3 telas de boas-vindas
  if (boasVindas) return <BoasVindas aoTerminar={(destino) => { setBoasVindas(false); if (destino !== '/') navigate(destino) }} />

  return (
    <ErroGeral>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Inicio />} />
          <Route path="alimentos" element={<Alimentos />} />
          <Route path="receitas" element={<Receitas />} />
          <Route path="economia" element={<Economia />} />
          <Route path="mais" element={<Mais />} />
        </Route>
        <Route path="alimentos/novo" element={<FormAlimento />} />
        <Route path="alimentos/sobra" element={<GuardarSobra />} />
        <Route path="alimentos/compras" element={<FizCompras />} />
        <Route path="alimentos/:id" element={<FormAlimento />} />
        <Route path="receitas/:id" element={<DetalheReceita />} />
        <Route path="historico" element={<Historico />} />
        <Route path="termos" element={<Termos />} />
        <Route path="nova-senha" element={<NovaSenha />} />
        <Route path="*" element={<NaoEncontrado />} />
      </Routes>
      <Aviso />
    </ErroGeral>
  )
}
