// "Contexto" do React: um lugar central onde ficam a sessão (quem está
// logado) e a lista de alimentos. Qualquer tela pode ler esses dados
// com o hook useApp() (src/lib/useApp.js), sem passar de componente em componente.
import { useCallback, useEffect, useRef, useState } from 'react'
import * as db from './db'
import { verificarAlertas } from './alertas'
import { AppContext } from './useApp'

const porValidade = (a, b) => a.validade.localeCompare(b.validade)

export function AppProvider({ children }) {
  const [sessao, setSessao] = useState(undefined) // undefined = ainda carregando
  const [recuperandoSenha, setRecuperandoSenha] = useState(false)
  const [alimentos, setAlimentos] = useState([])
  const [carregando, setCarregando] = useState(false)
  const [erro, setErro] = useState('')
  const [aviso, setAviso] = useState(null) // { texto, acao?: { rotulo, fazer }, tipo? }
  const timerAviso = useRef(null)
  const ultimaCarga = useRef(0)

  // Descobre se já tem alguém logado e passa a ouvir entradas e saídas
  useEffect(() => {
    db.pegarSessao().then(setSessao)
    return db.aoMudarLogin((nova, evento) => {
      setSessao(nova)
      if (!nova) setAlimentos([]) // saiu: limpa a lista aqui, e não num efeito
      if (evento === 'PASSWORD_RECOVERY') setRecuperandoSenha(true)
    })
  }, [])

  const recarregar = useCallback(async () => {
    setCarregando(true)
    setErro('')
    try {
      const lista = await db.listarAlimentos()
      setAlimentos(lista)
      ultimaCarga.current = Date.now()
      return lista
    } catch (e) {
      setErro('Não foi possível carregar seus alimentos. Confira sua internet.')
      console.error(e)
      return []
    } finally {
      setCarregando(false)
    }
  }, [])

  // Carga inicial de cada conta. O estado só muda quando a resposta chega
  // (nada de setState síncrono no efeito); enquanto isso, "carregando" é
  // calculado: a conta mudou e a lista dela ainda não chegou.
  const userId = sessao?.user?.id
  const [carregadoPara, setCarregadoPara] = useState(null)
  useEffect(() => {
    if (!userId) return
    let cancelado = false
    db.listarAlimentos()
      .then((lista) => {
        if (cancelado) return
        setAlimentos(lista)
        setErro('')
        ultimaCarga.current = Date.now()
        verificarAlertas(lista)
      })
      .catch((e) => {
        if (cancelado) return
        setErro('Não foi possível carregar seus alimentos. Confira sua internet.')
        console.error(e)
      })
      .finally(() => { if (!cancelado) setCarregadoPara(userId) })
    return () => { cancelado = true }
  }, [userId])
  const carregandoTudo = carregando || Boolean(userId && carregadoPara !== userId)

  // Ao voltar para o app (estava em segundo plano), recarrega a lista e confere os alertas
  useEffect(() => {
    if (!userId) return
    const aoVoltar = () => {
      if (document.visibilityState !== 'visible') return
      if (Date.now() - ultimaCarga.current < 60000) return
      recarregar().then((lista) => verificarAlertas(lista))
    }
    document.addEventListener('visibilitychange', aoVoltar)
    return () => document.removeEventListener('visibilitychange', aoVoltar)
  }, [userId, recarregar])

  // Mostra uma mensagem rápida no rodapé ("Alimento salvo!").
  // Com botão (ex.: "Desfazer") ela fica 5 segundos; sem botão, 2,6 segundos.
  // O timer anterior é cancelado, para um aviso não apagar o seguinte.
  const notificar = useCallback((texto, opcoes = {}) => {
    clearTimeout(timerAviso.current)
    setAviso({ texto, ...opcoes })
    timerAviso.current = setTimeout(() => setAviso(null), opcoes.acao ? 5000 : 2600)
  }, [])
  const fecharAviso = useCallback(() => {
    clearTimeout(timerAviso.current)
    setAviso(null)
  }, [])
  useEffect(() => () => clearTimeout(timerAviso.current), [])

  // Funções que alteram e já atualizam a lista na tela
  const substituir = (salvos) => {
    const porId = new Map(salvos.map((s) => [s.id, s]))
    setAlimentos((l) => l.map((a) => porId.get(a.id) || a).sort(porValidade))
  }
  const acoes = {
    adicionar: async (dados) => {
      const novo = await db.adicionarAlimento(dados)
      setAlimentos((l) => [...l, novo].sort(porValidade))
      return novo
    },
    atualizar: async (id, dados) => {
      const salvo = await db.atualizarAlimento(id, dados)
      substituir([salvo])
      return salvo
    },
    marcar: async (id, status) => {
      const salvo = await db.marcarComo(id, status)
      substituir([salvo])
      return salvo
    },
    marcarVarios: async (ids, status) => {
      const salvos = await db.marcarVarios(ids, status)
      substituir(salvos)
      return salvos
    },
    adicionarVarios: async (lista) => {
      const novos = await db.adicionarVarios(lista)
      setAlimentos((l) => [...l, ...novos].sort(porValidade))
      return novos
    },
    consumirParte: async (alimento, usado) => {
      const { atualizado, consumido } = await db.consumirParte(alimento, usado)
      setAlimentos((l) => [...l.map((a) => (a.id === atualizado.id ? atualizado : a)), consumido].sort(porValidade))
      return { atualizado, consumido }
    },
    excluir: async (id) => {
      await db.excluirAlimento(id)
      setAlimentos((l) => l.filter((a) => a.id !== id))
    },
    restaurar: async (alimento) => {
      const salvo = await db.restaurarAlimento(alimento)
      setAlimentos((l) => [...l, salvo].sort(porValidade))
      return salvo
    },
  }

  const nomeBruto = sessao?.user?.user_metadata?.nome || sessao?.user?.email?.split('@')[0] || ''
  const nome = nomeBruto ? nomeBruto.charAt(0).toUpperCase() + nomeBruto.slice(1) : ''

  return (
    <AppContext.Provider value={{
      sessao, nome, alimentos, carregando: carregandoTudo, erro, recarregar, aviso, notificar, fecharAviso,
      recuperandoSenha, fimRecuperacao: () => setRecuperandoSenha(false), ...acoes,
    }}>
      {children}
    </AppContext.Provider>
  )
}
