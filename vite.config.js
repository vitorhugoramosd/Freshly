import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import { readFileSync } from 'node:fs'

const pkg = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf-8'))

// Configuração do Vite (a ferramenta que roda e empacota o app).
// O plugin PWA gera o "manifest" (nome, ícone e cores do app instalado)
// e o "service worker" (um script que deixa o app abrir mesmo sem internet).
export default defineConfig({
  // Versão do app, mostrada no rodapé da tela Mais
  define: { 'import.meta.env.VITE_APP_VERSION': JSON.stringify(pkg.version) },
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.png', 'apple-touch-icon.png'],
      manifest: {
        id: '/',
        name: 'Freshly',
        short_name: 'Freshly',
        description: 'Mais organização. Menos desperdício.',
        lang: 'pt-BR',
        theme_color: '#143524',
        background_color: '#F6F3EC',
        display: 'standalone',
        orientation: 'portrait',
        start_url: '/',
        icons: [
          { src: 'pwa-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
        // Segurar o ícone do app no celular mostra estes atalhos
        shortcuts: [
          { name: 'Adicionar alimento', short_name: 'Adicionar', url: '/alimentos/novo', icons: [{ src: 'pwa-192.png', sizes: '192x192' }] },
          { name: 'Guardar sobra', short_name: 'Sobra', url: '/alimentos/sobra', icons: [{ src: 'pwa-192.png', sizes: '192x192' }] },
          { name: 'Fiz compras', short_name: 'Compras', url: '/alimentos/compras', icons: [{ src: 'pwa-192.png', sizes: '192x192' }] },
        ],
      },
      workbox: {
        // Endereços /auth não abrem o index.html guardado (o app não tem essa rota).
        // O Supabase já não entra no cache por estar em outro domínio.
        navigateFallbackDenylist: [/^\/auth/],
      },
    }),
  ],
})
