// Marca um alimento como consumido ou descartado e mostra o aviso com "Desfazer".
// Se ele foi consumido quando faltavam 3 dias ou menos, o aviso comemora.
import { useCallback } from 'react'
import { useApp } from './useApp'
import { diasAte, formatarReais } from './datas'

export function useMarcar() {
  const { marcar, notificar } = useApp()
  return useCallback(async (alimento, status) => {
    await marcar(alimento.id, status)
    if (navigator.vibrate) navigator.vibrate(15)
    const desfazer = {
      rotulo: 'Desfazer',
      fazer: async () => {
        try {
          await marcar(alimento.id, 'ativo')
          notificar(`${alimento.nome} voltou para a lista`)
        } catch {
          notificar('Não deu para desfazer. Tente pelo Histórico.')
        }
      },
    }
    const d = diasAte(alimento.validade)
    if (status === 'consumido' && d >= 0 && d <= 3) {
      const valor = Number(alimento.preco) > 0 ? ` · ${formatarReais(Number(alimento.preco))} que não foram para o lixo` : ''
      notificar(`Você salvou ${alimento.nome.toLowerCase()}!${valor}`, { acao: desfazer, tipo: 'festa' })
    } else if (status === 'consumido') {
      notificar('Registrado como consumido', { acao: desfazer })
    } else {
      notificar('Registrado como descartado', { acao: desfazer })
    }
  }, [marcar, notificar])
}
