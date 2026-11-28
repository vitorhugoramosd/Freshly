import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { AppProvider } from './lib/AppContext'
import App from './App'
import './estilos.css'
import { aplicarTema, lerTema } from './lib/tema'

// Aplica o tema escolhido antes de desenhar a primeira tela
aplicarTema(lerTema())

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <AppProvider>
        <App />
      </AppProvider>
    </BrowserRouter>
  </StrictMode>,
)
