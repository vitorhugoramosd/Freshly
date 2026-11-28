# 7. Testes

## 7.1 Estratégia

| Tipo | O que cobre | Como roda |
|---|---|---|
| **Automático (unitário)** | Regras de negócio: faixas de prioridade, alertas, receitas, economia, datas, busca e ícones. | `npm test` (Vitest) |
| **Manual (funcional)** | Telas e fluxos com o banco real: cadastro, login, CRUD de alimentos, segurança, instalação. | Roteiro abaixo, no celular |

Os testes automáticos fixam a data de "hoje" em **10/11/2026**, para o resultado não depender do dia em que rodam. Para conferir que eles realmente pegam erro, mudamos de propósito o limite da faixa "consumir agora" de 2 para 3 dias: o CT-06 falhou, e depois a regra foi restaurada.

```bash
npm test
```

Resultado atual: **73 testes, 73 passando** (versão 1.1.0, com os casos novos CT-21 a CT-28 e CT-32 a CT-41).

## 7.2 Casos de Teste

Legenda do tipo: **A** = automático, **M** = manual.

| ID | Caso de uso / Regra | Cenário | Passos e dados | Resultado esperado | Tipo |
|---|---|---|---|---|:---:|
| CT-01 | UC01 | Criar conta com dados válidos | Criar conta com nome "Camila", e-mail novo e senha "123456" | Entra direto e mostra "Olá, Camila!" na tela Início | M |
| CT-02 | UC01 / RN01 | E-mail já cadastrado | Criar conta com um e-mail que já existe | Mensagem "Este e-mail já tem conta. Toque em Entrar e use sua senha." | M |
| CT-03 | UC01 / RN02 | Senha curta | Criar conta com senha "12345" | Mensagem "A senha precisa ter pelo menos 6 caracteres." e nada é enviado | M |
| CT-04 | UC02 | Senha errada | Entrar com e-mail certo e senha errada | Mensagem "E-mail ou senha incorretos..." e continua na tela de login | M |
| CT-05 | UC04 / RF05 | Cadastrar alimento válido | Nome "Brócolis", quantidade 1, Geladeira, atalho "3 dias", preço "7,50" | "Alimento salvo!" e o item aparece em "Em breve" | M |
| CT-06 | UC07 / RN09 | Faixas de prioridade | Validades a -2, 0, 2, 3, 7 e 8 dias | vencido, agora, agora, breve, breve, depois | A |
| CT-07 | UC09 / RN08 | Consumido sai da lista | Marcar um alimento como "Consumi" | Some das faixas e passa a contar na economia | A + M |
| CT-08 | UC04 / RN04 | Cadastro sem validade | Preencher só o nome e tocar em "Salvar" | Mensagem "Informe a data de validade." e nada é salvo | M |
| CT-09 | UC10 / RN10 | Quem entra no alerta | Itens vencido, a 1 dia, a 4 dias e a mais de 100 dias | Só o de 1 dia entra no "consumir primeiro"; vencido nunca entra | A |
| CT-10 | UC12 / RN13–RN15 | Economia do mês | Leite (R$ 5,90) consumido 2 dias antes de vencer, Arroz (R$ 25) consumido, Pão descartado; 2 descartes no mês anterior | Economizado R$ 30,90; 1 salvo; 1 descartado (R$ 9); mês anterior 2; 67% no prazo | A |
| CT-11 | UC11 / RN11–RN12 | Ordem das receitas | Tomate vence amanhã, Banana em 15 dias | Primeira receita usa o Tomate; vencido não entra | A |
| CT-12 | UC11 | Sem alimentos | Lista vazia | Nenhuma receita sugerida | A |
| CT-13 | UC06 | Excluir pede confirmação | Editar um alimento e tocar na lixeira | Pergunta antes; ao cancelar, nada é apagado | M |
| CT-14 | RNF04 (RLS) | Um usuário não vê o do outro | Entrar com a conta A, cadastrar um item; sair e entrar com a conta B | A conta B não vê o item da conta A | M |
| CT-15 | RN09 | Contas de datas | Somar 5 dias a 28/11; dias até 13/11 | 03/12; 3 dias | A |
| CT-16 | UC08 | Busca sem acento | Buscar "feijao" com "Feijão" cadastrado | Encontra o Feijão | A |
| CT-17 | RF19 | Ícone automático | Nome "Tomate cereja"; nome desconhecido em Laticínios | 🍅; 🥛 | A |
| CT-18 | UC13 | Instalar no celular | Abrir o link no Chrome (Android) e no Safari (iPhone) e instalar | Ícone na tela inicial; abre em tela cheia | M |
| CT-19 | UC03 | Sair da conta | Aba Mais → "Sair da conta" | Volta para a tela de login | M |
| CT-20 | UC10 | Alerta no celular | Ativar alertas com um item vencendo amanhã e tocar em "Testar alerta agora" | Notificação "Um alimento vence logo" | M |
| CT-21 | Segurança dos prazos | Vencido nunca é sugerido para consumo | Iogurte vencido e Alface vencendo amanhã | `vencidos` devolve só o Iogurte; nenhuma receita usa item vencido | A |
| CT-22 | UC11 / B3 | Receita exige o ingrediente principal | Só leite; só "Pão de queijo"; só banana; "Sobra de arroz" | Nada; nada; vitamina e bolo (sem pote de iogurte); arroz de forno | A |
| CT-23 | UC11 / B2 | Receita mostra o que falta | Molho de tomate só com tomates em casa | ✓ Tomate, ✗ Cebola, ✗ Alho | A |
| CT-24 | UC12 / B1 | Vencido não conta como salvo | Banana consumida 9 dias depois de vencer; Alface consumida no dia da validade | Banana: 0 salvos e 0% no prazo; Alface: 1 salvo | A |
| CT-25 | UC12 | Dinheiro em risco | Itens de 0 a 8 dias, um sem preço e um vencido | Soma só de 0 a 7 dias e avisa "1 item sem preço" | A |
| CT-26 | UC04 / B5 | Preço com R$ e milhar | "R$ 7,50", "1.234,56", "7.50", "1.234", "-3", "abc", "1,2,3" | 7,50; 1.234,56; 7,50; 1.234; os três últimos inválidos | A |
| CT-27 | UC04 | Validação do cadastro | Preço "-3"; nome e validade vazios | "Preço inválido. Use, por exemplo, 7,50"; erros de nome e validade | A |
| CT-28 | UC10 / Segurança | Texto do alerta | Só vencidos; só vencendo; os dois | Só vencidos: "O mais seguro é descartar", sem "consumir" | A |
| CT-29 | UC09 / B4 | Desfazer | Tocar no ✓ de um item e depois em "Desfazer" (ou em Mais → Histórico → Voltar) | O item volta para a lista e a Economia volta ao número anterior | M |
| CT-30 | B6 / B7 | Endereço inválido e voltar | Abrir /receitas/xyz, /alimentos/xyz e /qualquer-coisa; abrir /alimentos/novo numa aba nova e tocar em Voltar | Telas "não encontrado" com botão; Voltar leva para Alimentos | M |
| CT-31 | Acessibilidade | Painel pelo teclado | Abrir o painel de um alimento, andar com Tab, fechar com Esc | O foco fica preso no painel e volta ao item ao fechar | M |
| CT-32 | UC04 | Alimento repetido | Cadastrar "leite" (1 L) com a mesma validade de um Leite (1 L) que já está em casa; depois com outra validade | Mesma validade: soma no registro existente (2 L). Outra validade: novo registro separado. Unidade diferente também fica separado | A + M |
| CT-33 | UC04 | Soma de lote | Somar 1 L (R$ 5,90) com 2 L (R$ 11,80) | 3 L e R$ 17,70; sem preço nos dois, continua sem preço | A |
| CT-34 | UC04 | Catálogo válido | Todos os itens do catálogo | Ids únicos; categoria, local e unidade aceitos pelo banco | A |
| CT-35 | UC04 | Busca no catálogo | "tom", "mesa", "aipim", "tomates", "peito de frango", "maca" | Tomate; nada; Mandioca; Tomate; Frango; Maçã em primeiro | A |
| CT-36 | UC04 / Segurança | Prazo estimado e limite | Tomate na despensa e na geladeira; frango; sobra de arroz; leite | 7 dias e 1 dia; frango e sobra travados no prazo; leite pede a data | A |
| CT-37 | UC04 | Colar ou ditar a lista | "2 kg de frango", "meia dúzia de ovos", lista do WhatsApp com "sabão em pó", texto ditado sem vírgulas | Quantidades certas; produtos de limpeza ficam de fora | A |
| CT-38 | UC07 | Barra de frescor | Cadastrado hoje; na metade do prazo; vence hoje | 1; 0,5; 0,04 | A |
| CT-39 | UC07 | Sequência de dias | Registros em dias seguidos, com e sem registro hoje | Conta os dias seguidos a partir de hoje ou de ontem | A |
| CT-40 | UC12 | Lixo por categoria | Descartes em categorias diferentes no mês | Ordena pelo valor jogado fora | A |
| CT-41 | UC11 | Receita pelo catálogo | "Coxa e sobrecoxa" com o código frango | Sugere frango salteado | A |
| CT-42 | UC04 | Cadastro rápido | Digitar "tom", tocar em Tomate, Salvar | Salva com prazo estimado em 3 toques e 3 letras | M |
| CT-43 | UC04 | Fiz compras | Colar uma lista do WhatsApp, conferir e salvar | Os alimentos entram de uma vez; limpeza fica de fora | M |

## 7.3 Rastreabilidade dos testes automáticos

Os nomes dos testes no código começam pelo ID do caso de teste, para achar fácil:

| Arquivo | Casos |
|---|---|
| `src/lib/__tests__/datas.test.js` | CT-06, CT-10, CT-15 |
| `src/lib/__tests__/calculos.test.js` | CT-06, CT-07, CT-09, CT-10, CT-11, CT-12, CT-16, CT-17, CT-21 a CT-25 |
| `src/lib/__tests__/numeros.test.js` | CT-26, CT-27 |
| `src/lib/__tests__/alertas.test.js` | CT-28 |
| `src/lib/__tests__/lotes.test.js` | CT-32, CT-33 |
| `src/lib/__tests__/catalogo.test.js` | CT-34 a CT-36 |
| `src/lib/__tests__/lista.test.js` | CT-37 |
| `src/lib/__tests__/habito.test.js` | CT-38 a CT-41 |

## 7.4 Teste do software (homologação)

Antes de cada apresentação ou entrega:

1. Rodar `npm test` e `npm run lint` sem erros.
2. Abrir o link publicado no celular e executar os casos manuais (CT-01 a CT-05, CT-07, CT-08, CT-13, CT-14, CT-18 a CT-20, CT-29 a CT-31).
3. Registrar o resultado (passou / falhou, data e quem testou) na tabela abaixo.

| Execução | Data | Responsável (QA) | Resultado |
|---|---|---|---|
| 1 | | Julia Lopes | |
| 2 | | Julia Lopes | |
