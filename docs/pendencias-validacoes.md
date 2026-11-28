# Pendências: validações que faltam

Levantamento feito em 27/11/2026, na versão 1.0.0. Atualizado na 1.1.0: itens 10 e 18 feitos; 7 e 27 em parte. Os demais continuam pendentes.

Prioridade: **Alta** = pode gravar dado errado, mostrar erro enganoso ou trazer risco à saúde.

Grupo sugerido para começar: 1, 2, 4, 15, 22, 23 e 29. Os itens 7, 10 e 27 dependem do catálogo de alimentos.

## Cadastro e edição de alimento

| # | Validação | Situação atual | Prioridade | Status |
|---|---|---|---|---|
| 1 | Validade no passado ao cadastrar | Aceita cadastrar alimento já vencido sem aviso. Pedir confirmação ou registrar como descartado | Alta | Pendente |
| 2 | Validade fora de um intervalo razoável | O campo aceita o ano 20260 ou 1900. Limitar, por exemplo, de 1 ano atrás a 5 anos à frente | Alta | Pendente |
| 3 | Data inválida | Só confere se a data foi preenchida. Se vier errada, o banco recusa e a tela mostra "Confira sua internet" | Média | Pendente |
| 4 | Teto da quantidade | Sem máximo; acima de 99.999.999,99 o banco recusa com erro enganoso. Limitar, por exemplo, a 10.000 | Alta | Pendente |
| 5 | Quantidade coerente com a unidade | Aceita "1,5 un" e mais de 2 casas decimais (o banco arredonda sem avisar) | Baixa | Pendente |
| 6 | Teto e plausibilidade do preço | Sem máximo; perguntar "Tem certeza?" em valores muito altos | Média | Pendente |
| 7 | Nome sem sentido ou que não é alimento | Catálogo com autocompletar; fora dele, o app avisa e só salva depois de confirmar (1.1.0). Falta decidir se vira bloqueio total | Alta | Em parte |
| 8 | Tamanho do nome fora da tela | O limite de 80 caracteres está só no campo e no banco, não no `validarAlimento` | Baixa | Pendente |
| 9 | Categoria, local e unidade | Só a lista da tela garante; o `validarAlimento` não confere | Média | Pendente |
| 10 | Prazo máximo para carnes, peixes e sobras | Feito na 1.1.0: o + e o calendário não passam do prazo estimado | Alta | Feito |
| 11 | Edição que deixa dois registros iguais | Ao editar, mesmo nome e validade de outro registro não soma nem avisa | Média | Pendente |
| 12 | Edição que muda a validade para o passado | Não avisa | Média | Pendente |
| 13 | Soma de repetidos | Pode ultrapassar o teto do banco e soma mesmo com local diferente | Baixa | Pendente |

## Conta e login

| # | Validação | Situação atual | Prioridade | Status |
|---|---|---|---|---|
| 14 | Formato do e-mail | Só confere se tem "@" ("a@" passa) | Média | Pendente |
| 15 | Confirmar a senha | Criar conta e Nova senha têm um campo só; um erro de digitação tranca a pessoa fora | Alta | Pendente |
| 16 | Tamanho máximo da senha | O Supabase usa só os primeiros 72 bytes | Baixa | Pendente |
| 17 | Nome da conta | Sem limite ao criar a conta; salvar vazio em Mais é ignorado sem mensagem | Baixa | Pendente |

## Ações sobre os alimentos

| # | Validação | Situação atual | Prioridade | Status |
|---|---|---|---|---|
| 18 | Toque duplo no ✓ | Feito na 1.1.0: o botão fica desativado enquanto salva | Média | Feito |
| 19 | Hora do consumo | `finalizado_em` vem do relógio do celular; o banco deveria usar `now()` | Média | Pendente |
| 20 | Marcar item já finalizado | Outro aparelho pode já ter marcado; conferir se ainda está "ativo" | Baixa | Pendente |
| 21 | "Cozinhei" com lista desatualizada | Os ingredientes podem já ter sido consumidos em outro aparelho | Baixa | Pendente |

## Banco de dados (`supabase/schema.sql`)

| # | Validação | Prioridade | Status |
|---|---|---|---|
| 22 | Intervalo da validade (`check`) | Alta | Pendente |
| 23 | Teto da quantidade e do preço | Alta | Pendente |
| 24 | `finalizado_em` não pode estar no futuro nem antes do `criado_em` | Média | Pendente |
| 25 | Nome sem espaços nas pontas: `check (nome = btrim(nome))` | Baixa | Pendente |
| 26 | Validar as regras `not valid` depois de limpar os registros antigos | Média | Pendente |
| 27 | Trava do catálogo (`catalogo_id` ou `codigo_barras`): colunas criadas na 1.1.0; a regra no banco fica desligada enquanto o app aceitar nomes fora do catálogo | Alta | Em parte |
| 28 | Limite de registros por conta, contra abuso | Baixa | Pendente |

## Mensagens de erro

| # | Validação | Prioridade | Status |
|---|---|---|---|
| 29 | Toda recusa do banco aparece como "Confira sua internet"; traduzir para a mensagem do campo certo | Alta | Pendente |
