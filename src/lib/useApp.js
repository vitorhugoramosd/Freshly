// Contexto do React com a sessão e a lista de alimentos. O AppProvider
// (AppContext.jsx) preenche; as telas leem com useApp().
import { createContext, useContext } from 'react'

export const AppContext = createContext(null)

export function useApp() {
  return useContext(AppContext)
}
