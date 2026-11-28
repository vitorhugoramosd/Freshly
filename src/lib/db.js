// =====================================================================
// Camada de dados do Freshly.
//
// Todas as telas falam com o banco SÓ por este arquivo. Assim, se um
// dia trocarmos o Supabase por outra coisa, só este arquivo muda.
//
// Ele funciona de dois jeitos:
//  1. Modo Supabase: quando o .env tem VITE_SUPABASE_URL e VITE_SUPABASE_KEY.
//  2. Modo demonstração: quando não tem. Os dados ficam no localStorage
//     (uma "gavetinha" de armazenamento do próprio navegador).
// =====================================================================
import { createClient } from '@supabase/supabase-js'
import { hojeISO, somarDias } from './datas'
import { itemPorNome } from './catalogo'

const URL = import.meta.env.VITE_SUPABASE_URL
const KEY = import.meta.env.VITE_SUPABASE_KEY

export const MODO_DEMO = !URL || !KEY
const supabase = MODO_DEMO ? null : createClient(URL, KEY)

// Campos que o usuário pode preencher num alimento
const CAMPOS = ['nome', 'quantidade', 'unidade', 'categoria', 'local', 'validade', 'preco', 'status', 'finalizado_em', 'catalogo_id']
function limpar(dados) {
  const out = {}
  for (const c of CAMPOS) if (dados[c] !== undefined) out[c] = dados[c]
  if (out.preco === '' ) out.preco = null
  return out
}

// Se o banco ainda não tem a coluna catalogo_id (schema.sql antigo), tenta de
// novo sem ela, para o app não parar de salvar antes da atualização do banco.
const semCatalogo = (v) => (Array.isArray(v) ? v.map(semCatalogo) : (({ catalogo_id: _c, ...resto }) => resto)(v))
async function gravar(consulta, valores) {
  const r = await consulta(valores)
  if (r.error && /catalogo_id/.test(r.error.message || '')) return consulta(semCatalogo(valores))
  return r
}

// ---------------------------------------------------------------------
// Modo demonstração (localStorage)
// ---------------------------------------------------------------------
const CHAVE_DADOS = 'freshly-demo-alimentos'
const CHAVE_USER = 'freshly-demo-user'
const ouvintes = new Set()

function lerDemo() {
  try {
    const salvo = localStorage.getItem(CHAVE_DADOS)
    if (salvo) return JSON.parse(salvo)
  } catch { /* navegador sem localStorage: segue com os dados de exemplo */ }
  const lista = exemplosDemo()
  gravarDemo(lista)
  return lista
}
function gravarDemo(lista) {
  try { localStorage.setItem(CHAVE_DADOS, JSON.stringify(lista)) } catch { /* ignora */ }
}
function usuarioDemo() {
  try { return JSON.parse(localStorage.getItem(CHAVE_USER) || 'null') } catch { return null }
}
function avisar(sessao) { ouvintes.forEach((f) => f(sessao)) }
function sessaoDemo(user) { return user ? { user } : null }

function exemplosDemo() {
  const h = hojeISO()
  // diasAtras = há quantos dias foi consumido/descartado (35 = mês passado, para o comparativo)
  const item = (nome, categoria, local, dias, preco, qtd = 1, unidade = 'un', status = 'ativo', diasAtras = 0) => {
    const fim = new Date()
    fim.setDate(Math.max(1, fim.getDate() - diasAtras))
    if (diasAtras >= 30) fim.setMonth(fim.getMonth() - 1, 15)
    return {
      id: crypto.randomUUID(), nome, categoria, local, quantidade: qtd, unidade, preco,
      validade: somarDias(h, dias), status,
      finalizado_em: status === 'ativo' ? null : fim.toISOString(),
      // Cadastrado alguns dias antes, para a barra de frescor e a sequência aparecerem
      criado_em: new Date(fim.getTime() - Math.min(4, Math.max(1, diasAtras + 1)) * 86400000).toISOString(),
      catalogo_id: itemPorNome(nome)?.id || null,
    }
  }
  return [
    item('Alface', 'Legumes e verduras', 'Geladeira', 1, 4.5),
    item('Leite', 'Laticínios', 'Geladeira', 3, 5.9, 1, 'L'),
    item('Tomate', 'Legumes e verduras', 'Geladeira', 5, 8.0, 5),
    item('Ovos', 'Outros', 'Geladeira', 12, 14.9, 12),
    item('Peito de frango', 'Carnes', 'Freezer', 40, 22.0, 1, 'kg'),
    item('Arroz', 'Grãos e massas', 'Despensa', 180, 25.0, 5, 'kg'),
    item('Iogurte natural', 'Laticínios', 'Geladeira', -1, 3.5),
    // Consumidos antes de vencer: contam como salvos do lixo na Economia
    item('Banana', 'Frutas', 'Despensa', -1, 6.0, 6, 'un', 'consumido', 2),
    item('Queijo mussarela', 'Laticínios', 'Geladeira', -2, 18.0, 300, 'g', 'consumido', 3),
    item('Cenoura', 'Legumes e verduras', 'Geladeira', 20, 5.0, 4, 'un', 'consumido', 1),
    item('Pão de forma', 'Grãos e massas', 'Despensa', -10, 9.0, 1, 'un', 'descartado', 2),
    // Descartados no mês passado (antes de usar o Freshly)
    item('Morango', 'Frutas', 'Geladeira', -40, 12.0, 1, 'un', 'descartado', 35),
    item('Couve', 'Legumes e verduras', 'Geladeira', -40, 4.0, 1, 'un', 'descartado', 35),
    item('Sobra de feijão', 'Sobras', 'Geladeira', -40, 6.0, 1, 'un', 'descartado', 35),
  ]
}

// ---------------------------------------------------------------------
// Login
// ---------------------------------------------------------------------
export async function pegarSessao() {
  if (MODO_DEMO) return sessaoDemo(usuarioDemo())
  const { data } = await supabase.auth.getSession()
  return data.session
}

// Chama "callback" sempre que alguém entra ou sai. Devolve a função para parar de ouvir.
export function aoMudarLogin(callback) {
  if (MODO_DEMO) {
    ouvintes.add(callback)
    return () => ouvintes.delete(callback)
  }
  // O evento PASSWORD_RECOVERY chega quando a pessoa abre o link de "esqueci minha senha"
  const { data } = supabase.auth.onAuthStateChange((evento, sessao) => callback(sessao, evento))
  return () => data.subscription.unsubscribe()
}

export async function entrar(email, senha) {
  if (MODO_DEMO) {
    const user = { id: 'demo', email, user_metadata: { nome: usuarioDemo()?.user_metadata?.nome || email.split('@')[0] } }
    localStorage.setItem(CHAVE_USER, JSON.stringify(user))
    avisar(sessaoDemo(user))
    return
  }
  const { error } = await supabase.auth.signInWithPassword({ email: limparEmail(email), password: senha })
  if (error) throw traduzirErro(error)
}

// Tira espaços e deixa minúsculo (o celular às vezes põe a 1ª letra maiúscula)
function limparEmail(email) {
  return (email || '').trim().toLowerCase()
}

export async function criarConta(nome, email, senha) {
  if (MODO_DEMO) {
    const user = { id: 'demo', email, user_metadata: { nome } }
    localStorage.setItem(CHAVE_USER, JSON.stringify(user))
    avisar(sessaoDemo(user))
    return { precisaConfirmar: false }
  }
  email = limparEmail(email)
  const { data, error } = await supabase.auth.signUp({
    email, password: senha, options: { data: { nome } },
  })
  if (error) throw traduzirErro(error)

  // Se o e-mail já tem conta, o Supabase não dá erro: devolve um usuário
  // "vazio" (sem identities). Tratamos isso como "e-mail já cadastrado".
  if (data.user && data.user.identities?.length === 0) {
    throw new Error('Este e-mail já tem conta. Toque em "Entrar" e use sua senha.')
  }
  if (data.session) return { precisaConfirmar: false } // já entrou direto

  // Sem sessão: tenta entrar na hora. Funciona quando a confirmação de
  // e-mail está desligada; se estiver ligada, avisamos para confirmar.
  const login = await supabase.auth.signInWithPassword({ email, password: senha })
  if (!login.error) return { precisaConfirmar: false }
  if (login.error.code === 'email_not_confirmed') return { precisaConfirmar: true }
  throw traduzirErro(login.error)
}

// Esqueci minha senha: manda o link por e-mail. A resposta da tela é sempre a mesma,
// para não revelar quais e-mails têm conta.
export async function pedirNovaSenha(email) {
  if (MODO_DEMO) throw new Error('Disponível só com conta real.')
  const { error } = await supabase.auth.resetPasswordForEmail(limparEmail(email), {
    redirectTo: `${window.location.origin}/nova-senha`,
  })
  if (error && !(error.code || '').includes('not_found')) throw traduzirErro(error)
}

export async function trocarSenha(senha) {
  if (MODO_DEMO) return
  const { error } = await supabase.auth.updateUser({ password: senha })
  if (error) throw traduzirErro(error)
}

export async function atualizarNome(nome) {
  if (MODO_DEMO) {
    const user = { ...usuarioDemo(), user_metadata: { ...usuarioDemo()?.user_metadata, nome } }
    localStorage.setItem(CHAVE_USER, JSON.stringify(user))
    avisar(sessaoDemo(user))
    return
  }
  const { error } = await supabase.auth.updateUser({ data: { nome } })
  if (error) throw traduzirErro(error)
}

export async function sair() {
  if (MODO_DEMO) {
    localStorage.removeItem(CHAVE_USER)
    avisar(null)
    return
  }
  await supabase.auth.signOut()
}

// Transforma o erro do Supabase numa frase clara. Usa o "code" do erro
// (um identificador fixo) e, se não tiver, procura palavras na mensagem.
function traduzirErro(error) {
  const codigo = error.code || ''
  const m = (error.message || '').toLowerCase()
  if (codigo === 'invalid_credentials' || m.includes('invalid login'))
    return new Error('E-mail ou senha incorretos. Se ainda não tem conta, toque em "Criar conta".')
  if (codigo === 'email_not_confirmed' || m.includes('email not confirmed'))
    return new Error('Falta confirmar seu e-mail: abra o link que enviamos para sua caixa de entrada (veja também o spam).')
  if (codigo === 'user_already_exists' || m.includes('already registered'))
    return new Error('Este e-mail já tem conta. Toque em "Entrar" e use sua senha.')
  if (codigo === 'over_email_send_rate_limit' || codigo === 'over_request_rate_limit' || m.includes('rate limit') || m.includes('security purposes'))
    return new Error('Muitas tentativas seguidas. Espere 1 minuto e tente de novo.')
  if (codigo === 'weak_password' || m.includes('password should'))
    return new Error('A senha precisa ter pelo menos 6 caracteres.')
  if (codigo === 'validation_failed' || m.includes('invalid format') || m.includes('email address'))
    return new Error('Esse e-mail não parece válido. Confira se digitou certo.')
  if (m.includes('failed to fetch') || m.includes('network'))
    return new Error('Sem conexão com a internet. Tente de novo.')
  return new Error('Algo deu errado: ' + (error.message || 'tente novamente.'))
}

// ---------------------------------------------------------------------
// Alimentos
// ---------------------------------------------------------------------
// Dias de histórico carregados: cobrem o mês atual e o anterior da Economia,
// a sequência de dias e a tela Histórico.
export const DIAS_HISTORICO = 62

// Busca os ativos e o histórico recente em consultas separadas. Uma só consulta
// com tudo bateria no limite de 1.000 linhas do Supabase e cortaria justamente
// os ativos de validade mais distante.
export async function listarAlimentos() {
  if (MODO_DEMO) return lerDemo().sort((a, b) => a.validade.localeCompare(b.validade))
  const desde = new Date(Date.now() - DIAS_HISTORICO * 86400000).toISOString()
  const [ativosRes, historicoRes] = await Promise.all([
    supabase.from('alimentos').select('*').eq('status', 'ativo').order('validade', { ascending: true }),
    supabase.from('alimentos').select('*').neq('status', 'ativo').gte('finalizado_em', desde).order('finalizado_em', { ascending: false }),
  ])
  if (ativosRes.error) throw ativosRes.error
  if (historicoRes.error) throw historicoRes.error
  return [...ativosRes.data, ...historicoRes.data].sort((a, b) => a.validade.localeCompare(b.validade))
}

export async function adicionarAlimento(dados) {
  const novo = limpar({ ...dados, status: 'ativo' })
  if (MODO_DEMO) {
    const lista = lerDemo()
    const item = { ...novo, id: crypto.randomUUID(), criado_em: new Date().toISOString(), finalizado_em: null }
    gravarDemo([...lista, item])
    return item
  }
  const { data, error } = await gravar((v) => supabase.from('alimentos').insert(v).select().single(), novo)
  if (error) throw error
  return data
}

// Salva vários alimentos numa ida só ao banco (Fiz compras)
export async function adicionarVarios(lista) {
  const novos = lista.map((dados) => limpar({ ...dados, status: 'ativo' }))
  if (MODO_DEMO) {
    const agora = new Date().toISOString()
    const itens = novos.map((n) => ({ ...n, id: crypto.randomUUID(), criado_em: agora, finalizado_em: null }))
    gravarDemo([...lerDemo(), ...itens])
    return itens
  }
  const { data, error } = await gravar((v) => supabase.from('alimentos').insert(v).select(), novos)
  if (error) throw error
  return data
}

// "Usei uma parte": diminui a quantidade do item e cria um registro consumido
// com a parte usada e o preço proporcional (para a Economia)
export async function consumirParte(alimento, usado) {
  const total = Number(alimento.quantidade)
  const resta = Math.round((total - usado) * 100) / 100
  const precoTotal = alimento.preco === null || alimento.preco === undefined ? null : Number(alimento.preco)
  const precoUsado = precoTotal === null ? null : Math.round((precoTotal * usado / total) * 100) / 100
  const precoResta = precoTotal === null ? null : Math.round((precoTotal - precoUsado) * 100) / 100
  const parte = {
    ...limpar(alimento), quantidade: usado, preco: precoUsado,
    status: 'consumido', finalizado_em: new Date().toISOString(),
  }
  const atualizado = await atualizarAlimento(alimento.id, { quantidade: resta, preco: precoResta })
  let consumido
  if (MODO_DEMO) {
    consumido = { ...parte, id: crypto.randomUUID(), criado_em: alimento.criado_em || new Date().toISOString() }
    gravarDemo([...lerDemo(), consumido])
  } else {
    const { data, error } = await gravar((v) => supabase.from('alimentos').insert(v).select().single(), parte)
    if (error) throw error
    consumido = data
  }
  return { atualizado, consumido }
}

// Guarda um nome que não está no catálogo, para a equipe revisar e incluir
export async function sugerirAlimento(nome) {
  const texto = String(nome || '').trim().slice(0, 80)
  if (!texto) return
  if (MODO_DEMO) {
    try {
      const lista = JSON.parse(localStorage.getItem('freshly-demo-sugestoes') || '[]')
      localStorage.setItem('freshly-demo-sugestoes', JSON.stringify([...lista, { nome: texto, criado_em: new Date().toISOString() }]))
    } catch { /* sem localStorage: ignora */ }
    return
  }
  // A sugestão é um extra: se falhar, o cadastro continua
  const { error } = await supabase.from('sugestoes_alimento').insert({ nome: texto })
  if (error) console.warn('Sugestão não registrada', error)
}

export async function atualizarAlimento(id, dados) {
  const mudancas = limpar(dados)
  if (MODO_DEMO) {
    const lista = lerDemo().map((a) => (a.id === id ? { ...a, ...mudancas } : a))
    gravarDemo(lista)
    return lista.find((a) => a.id === id)
  }
  const { data, error } = await gravar((v) => supabase.from('alimentos').update(v).eq('id', id).select().single(), mudancas)
  if (error) throw error
  return data
}

// status: 'consumido' ou 'descartado' (ou 'ativo' para desfazer)
export function marcarComo(id, status) {
  return atualizarAlimento(id, { status, finalizado_em: status === 'ativo' ? null : new Date().toISOString() })
}

// Marca vários de uma vez (ex.: "Cozinhei esta receita"), numa ida só ao banco
export async function marcarVarios(ids, status) {
  const mudancas = { status, finalizado_em: status === 'ativo' ? null : new Date().toISOString() }
  if (MODO_DEMO) {
    const lista = lerDemo().map((a) => (ids.includes(a.id) ? { ...a, ...mudancas } : a))
    gravarDemo(lista)
    return lista.filter((a) => ids.includes(a.id))
  }
  const { data, error } = await supabase.from('alimentos').update(mudancas).in('id', ids).select()
  if (error) throw error
  return data
}

// Grava de novo um alimento excluído (o "Desfazer" do excluir)
export async function restaurarAlimento(alimento) {
  const copia = limpar(alimento)
  if (MODO_DEMO) {
    const item = { ...copia, id: alimento.id, criado_em: alimento.criado_em || new Date().toISOString() }
    gravarDemo([...lerDemo(), item])
    return item
  }
  const { data, error } = await gravar((v) => supabase.from('alimentos').insert(v).select().single(), copia)
  if (error) throw error
  return data
}

export async function excluirAlimento(id) {
  if (MODO_DEMO) {
    gravarDemo(lerDemo().filter((a) => a.id !== id))
    return
  }
  const { error } = await supabase.from('alimentos').delete().eq('id', id)
  if (error) throw error
}

// Coloca a lista de exemplo na conta (útil para a apresentação).
// No modo demonstração substitui tudo; no Supabase só acrescenta.
export async function carregarExemplos() {
  if (MODO_DEMO) {
    gravarDemo(exemplosDemo())
    return
  }
  const linhas = exemplosDemo().map(({ id: _id, criado_em: _c, ...resto }) => resto)
  const { error } = await gravar((v) => supabase.from('alimentos').insert(v), linhas)
  if (error) throw error
}
