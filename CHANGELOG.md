# Changelog

## 1.1.0

Segunda rodada do documento "Freshly — O que ajustar no app".

### Cadastro rápido e só de alimentos [19, 20, 34]
* **Catálogo de alimentos** (`src/data/catalogo.js`, 150+ itens e 8 tipos de sobra), com sinônimos regionais (aipim, macaxeira, mexerica…).
* **Autocompletar** no nome: a busca compara o começo das palavras (assim "mesa" não acha "parmesão"), ignora acento e plural. Escolher o alimento preenche categoria, local, unidade e o **prazo estimado**.
* **Prazo estimado** por local, com − e +, e a fonte (tabela da Univ. de Nebraska, baseada no FoodKeeper/USDA). Trocar o local recalcula a data. Alimentos com data impressa pedem a data da embalagem; os sem prazo confiável (mamão, manga, pimentão…) pedem a data.
* **Segurança:** para carnes, peixes e sobras sem data impressa, o + e o calendário não passam do prazo estimado.
* **Nome fora do catálogo:** o app avisa "Não encontramos 'mesa' na lista de alimentos" e só salva depois de confirmar; o nome vira sugestão (tabela `sugestoes_alimento`).
* Quantidade, categoria e preço ficam recolhidos em "Mais detalhes".
* Receitas e ícones casam pelo código do catálogo.

### Cadastro em lote [21]
* **Guardar sobra** (atalho no Início): escolhe o prato e o lugar; 3 dias na geladeira ou 2 meses no freezer.
* **Fiz compras:** "Você costuma comprar", colar a lista do mercado (quantidades, "meia dúzia", "dois quilos", marcadores, plural), ditar a lista e a grade dos alimentos sem data impressa. Uma revisão confere lugar e prazo antes de salvar tudo de uma vez.

### Hábito [33]
* **Boas-vindas** em 3 telas na primeira vez, com a última levando à primeira compra.
* **Barra de frescor** em cada alimento, **sequência de dias** no Início e **cartão "Meu mês no Freshly"** (imagem de story para compartilhar).

### Funcionalidades médias [36]
* **Usei uma parte** (diminui a quantidade e registra a parte consumida, com preço proporcional), **Abri a embalagem** (encurta o prazo) e **Mover para o freezer** (recalcula o prazo).
* Economia: ranking do que mais foi para o lixo, por categoria.
* Atalhos no ícone do app: Adicionar alimento, Guardar sobra e Fiz compras.

### Outros
* **Tema:** Automático, Claro ou Escuro, em Mais.
* Os avisos do rodapé (com "Desfazer") aparecem em todas as telas, inclusive Fiz compras e Guardar sobra.
* Banco: colunas `catalogo_id` e `codigo_barras` e tabela `sugestoes_alimento`. Enquanto o `schema.sql` não for rodado, o app salva sem o `catalogo_id`, para não parar.
* Testes novos: CT-34 a CT-41 (73 testes passando).

## 1.0.0

Mudanças do documento "Freshly — O que ajustar no app". Os números entre colchetes são as tarefas da tabela "Ordem sugerida".

### Segurança dos prazos [34]
* O grupo "Vencidos" agora diz "Passou do prazo. O mais seguro é descartar."
* "Consumir primeiro" (Início) e o alerta "Que tal consumir primeiro?" não incluem mais itens vencidos. Os vencidos aparecem num cartão vermelho, "X passaram do prazo", com o botão "Registrar descarte".
* No painel de um item vencido, "Joguei fora" vira o botão principal e "Consumi" vira "Já tinha consumido".
* Nova tela **Termos e privacidade** (`/termos`), com link em Mais e na criação de conta.

### Bugs
* **B1** [1]: consumido depois da validade não conta mais como salvo nem como "no prazo".
* **B2** [2]: a receita mostra uma lista única de ingredientes, com ✓ no que tem em casa e ✗ no que falta, e os básicos de casa separados.
* **B3** [3]: receitas têm ingredientes principais (pelo menos um precisa estar em casa) e opcionais, e o alimento casa pelo nome inteiro. Só com leite, nada é sugerido; "Pão de queijo" não puxa rabanada.
* **B4** [4]: aviso com "Desfazer" por 5 segundos depois de Consumi, Joguei fora, Excluir e Cozinhei. Nova tela **Histórico** (Mais → Histórico), com "Voltar" para a lista.
* **B5** [8]: o preço aceita "R$ 7,50" e "1.234,56"; valor inválido ou negativo mostra "Preço inválido".
* **B6** [9]: telas de "não encontrado" para receita, alimento e endereço inválidos.
* **B7** [10]: Voltar e Salvar levam para a lista quando a tela foi aberta direto (sem histórico).
* **B8** [11]: um aviso não apaga mais o seguinte antes da hora.
* **B9** [12]: ao voltar para o app, a lista é recarregada e os alertas conferidos; "vence amanhã" vira "vence hoje" à meia-noite.
* **B10** [13]: o botão + aparece só em Início e Alimentos, com espaço extra no fim da página.

### Dados e banco
* [14] Ativos e histórico dos últimos 62 dias vêm em consultas separadas, para não bater no limite de 1.000 linhas do Supabase.
* [15] "Adicionar alimentos de exemplo" só existe no modo demonstração.
* [38] Novas regras no `schema.sql`: categoria e unidade válidas, `finalizado_em` coerente com o status e a coluna `atualizado_em`, com gatilho.

### Telas
* [5] Início com "Vence esta semana: R$ X" e "Salvos no mês". A Economia destaca os alimentos salvos do lixo, mostra o desperdício em reais comparado com o mês anterior, avisa quando há itens sem preço e navega entre os dois últimos meses.
* [6] Nova identidade visual dos slides: paleta verde-floresta e lime, fundo creme, DM Sans, cartões planos, pílulas de status, passos numerados e modo escuro automático. Contrastes ajustados para texto pequeno.
* [17] Painéis acessíveis (`Folha`): `aria-modal`, foco preso, Esc fecha, foco volta ao item e a página de trás não rola. O `window.confirm` foi trocado por uma confirmação no estilo do app.
* [24] Esqueci minha senha, com a tela `/nova-senha`.
* [25] Botão "Cozinhei esta receita": registra de uma vez os ingredientes usados.
* [33, em parte] ✓ direto na lista para o que vence em até 7 dias, com vibração e comemoração quando o alimento foi salvo do lixo.
* [35, em parte] Esqueleto de carregamento, telas vazias com ilustração, busca e filtro por categoria em Alimentos, título "7 itens em casa", filtro "Usa o que vence hoje" nas receitas, editar o nome em Mais, versão no rodapé e moldura de celular em telas largas.
* [36, em parte] Atalho "Adicionar alimento" ao segurar o ícone do app.
* Alimentos repetidos: o mesmo alimento com a mesma validade (e unidade) é somado no registro que já existe, com quantidade e preço; com outra validade, fica num registro separado. O cadastro avisa antes de salvar o que vai acontecer.

### Código e deploy
* [16] `useApp` em arquivo próprio; `corVencimento` virou `classeVencimento` em `src/lib/datas.js`, usando a mesma faixa de `prioridade`; o formulário começa já com o item, sem `setState` em efeito; `useHoje` no lugar de `new Date()` na renderização.
* [26] GitHub Actions: lint, testes e build em cada pull request.
* [38] `validarAlimento` e `lerPreco` em `src/lib`, com testes; tratador de erro geral (`ErroGeral`); cabeçalhos de segurança no `vercel.json`; `public/_redirects` (da Netlify) removido; manifest com `id` e atalhos; comentário do `navigateFallbackDenylist` corrigido; versão 1.0.0.
* Testes novos: CT-21 a CT-28.
