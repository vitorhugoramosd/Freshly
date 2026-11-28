// Cartão "Meu mês no Freshly": uma imagem no formato de story (1080 × 1920),
// gerada no próprio celular, para compartilhar no WhatsApp ou no Instagram.
import { formatarReais } from './datas'

const CORES = { floresta: '#143524', verde: '#1F4D33', verde2: '#2B6245', lime: '#A9D18E', nevoa: '#C9D9CC' }

export async function gerarCartaoMes({ mes, salvos, valorSalvo, percentualNoPrazo, perdido }) {
  const W = 1080
  const H = 1920
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')
  if (document.fonts?.ready) await document.fonts.ready
  const fonte = (peso, tamanho) => `${peso} ${tamanho}px "DM Sans", system-ui, sans-serif`

  // Fundo verde-floresta com os dois círculos da capa dos slides
  ctx.fillStyle = CORES.floresta
  ctx.fillRect(0, 0, W, H)
  ctx.fillStyle = CORES.verde
  ctx.beginPath(); ctx.arc(W - 120, 260, 420, 0, Math.PI * 2); ctx.fill()
  ctx.fillStyle = CORES.verde2
  ctx.globalAlpha = 0.45
  ctx.beginPath(); ctx.arc(120, 1500, 320, 0, Math.PI * 2); ctx.fill()
  ctx.globalAlpha = 1

  ctx.textAlign = 'center'
  ctx.fillStyle = CORES.lime
  ctx.font = fonte(700, 40)
  ctx.fillText(`MEU MÊS DE ${mes.toUpperCase()} NO FRESHLY`, W / 2, 360)

  ctx.font = fonte(800, 340)
  ctx.fillText(String(salvos), W / 2, 760)
  ctx.fillStyle = '#FFFFFF'
  ctx.font = fonte(700, 64)
  ctx.fillText(salvos === 1 ? 'alimento salvo do lixo' : 'alimentos salvos do lixo', W / 2, 870)

  ctx.fillStyle = CORES.nevoa
  ctx.font = fonte(500, 48)
  if (valorSalvo > 0) ctx.fillText(`${formatarReais(valorSalvo)} que não foram para o lixo`, W / 2, 960)

  // Dois números menores
  const caixa = (x, valor, rotulo) => {
    ctx.fillStyle = CORES.verde
    ctx.beginPath(); ctx.roundRect(x, 1090, 420, 260, 40); ctx.fill()
    ctx.fillStyle = CORES.lime
    ctx.font = fonte(800, 96)
    ctx.fillText(valor, x + 210, 1220)
    ctx.fillStyle = CORES.nevoa
    ctx.font = fonte(500, 38)
    ctx.fillText(rotulo, x + 210, 1295)
  }
  caixa(90, `${percentualNoPrazo}%`, 'consumido no prazo')
  caixa(570, formatarReais(perdido), 'foi para o lixo')

  ctx.fillStyle = '#FFFFFF'
  ctx.font = fonte(800, 88)
  ctx.fillText('Freshly', W / 2, 1640)
  ctx.fillStyle = CORES.lime
  ctx.font = fonte(600, 44)
  ctx.fillText('Mais organização. Menos desperdício.', W / 2, 1710)

  return new Promise((resolve) => canvas.toBlob(resolve, 'image/png'))
}

// Compartilha pelo menu do sistema; sem suporte (computador), baixa a imagem
export async function compartilharCartao(blob, mes) {
  const arquivo = new File([blob], `freshly-${mes}.png`, { type: 'image/png' })
  if (navigator.canShare?.({ files: [arquivo] })) {
    try {
      await navigator.share({ files: [arquivo], title: 'Meu mês no Freshly' })
      return 'compartilhado'
    } catch (e) {
      if (e?.name === 'AbortError') return 'cancelado'
    }
  }
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = arquivo.name
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
  return 'baixado'
}
