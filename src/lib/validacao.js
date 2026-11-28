// Validação de um alimento antes de salvar. A tela só mostra os erros.
import { lerPreco } from './numeros'

export function validarAlimento(dados) {
  const erros = {}
  if (!String(dados.nome || '').trim()) erros.nome = 'Dê um nome ao alimento.'
  if (!dados.validade) erros.validade = 'Informe a data de validade.'
  if (!(Number(dados.quantidade) > 0)) erros.quantidade = 'A quantidade precisa ser maior que zero.'
  const preco = lerPreco(dados.preco)
  if (Number.isNaN(preco)) erros.preco = 'Preço inválido. Use, por exemplo, 7,50'
  const ok = Object.keys(erros).length === 0
  return {
    ok,
    erros,
    dados: ok ? { ...dados, nome: String(dados.nome).trim(), quantidade: Number(dados.quantidade), preco } : null,
  }
}
