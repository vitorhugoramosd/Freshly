// Voltar com segurança: se a tela foi aberta direto (link ou recarregar),
// não há histórico e navigate(-1) fecharia o app. Nesse caso vai para destinoPadrao.
import { useCallback } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'

export function useVoltar(destinoPadrao = '/') {
  const navigate = useNavigate()
  const location = useLocation()
  return useCallback(() => {
    if (location.key === 'default') navigate(destinoPadrao, { replace: true })
    else navigate(-1)
  }, [navigate, location.key, destinoPadrao])
}
