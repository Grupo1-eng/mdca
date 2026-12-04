# 4. Tutorial de teste

Este é um **roteiro guiado** para conferir, na prática, que o sistema funciona de ponta a ponta. Você vai fazer o papel de cada pessoa da equipe da MDCA, um perfil de cada vez, e ver o que cada uma pode (e **não pode**) fazer.

← [3. Instalação e configuração](03-instalacao-e-configuracao.md) · Próximo: [5. Problemas comuns](05-problemas-comuns.md) →

---

## Antes de começar

- [ ] Backend ligado (`npm run start:dev` em `backend/`).
- [ ] Frontend ligado (`pnpm dev` em `frontend/SistemaFinanceiro/`).
- [ ] Usuário coordenador criado ([capítulo 3, passo 6](03-instalacao-e-configuracao.md#passo-6--criar-a-organização-e-o-primeiro-usuário)).
- [ ] Navegador aberto em <http://localhost:8443>.

> ⚠️ **Use dados fictícios.** Faça este tutorial num banco de testes ou, se for no banco da MDCA, use nomes inventados (como os sugeridos aqui) e inative/ajuste os registros depois. Nunca use dados reais de crianças em treinamentos.

> 💡 **Dica para trocar de usuário rápido:** use uma janela anônima do navegador (`Ctrl + Shift + N` no Chrome/Edge) para cada perfil. Assim você fica logado como coordenação numa janela e como educador em outra, ao mesmo tempo.

Cada etapa tem uma tabela **Resultado esperado**. Marque ✅ quando conferir. Se algo não bater, anote a etapa e veja [Problemas comuns](05-problemas-comuns.md).

---

## Parte 1 — Primeiro acesso e criação da equipe (Coordenação)

### 1.1 Entrar como coordenação

1. Em <http://localhost:8443>, escolha **GESTÃO**.
2. Digite o e-mail e a senha da coordenação e clique em **Entrar**.

| Resultado esperado | ✅ |
|---|---|
| Abre o **Dashboard** da Gestão. | |
| O menu mostra: Dashboard, Educandos, Atividades e Frequência, Agenda, Projetos, Serviços e Programas e **Usuários**. | |
| No canto superior direito aparecem **Ir para Financeiro** e **Sair**. | |

### 1.2 Testar a proteção do login

1. Clique em **Sair**.
2. Tente entrar com a senha **errada** 6 vezes seguidas.

| Resultado esperado | ✅ |
|---|---|
| As primeiras tentativas mostram erro de e-mail ou senha inválidos. | |
| Depois de 5 tentativas em 1 minuto, o sistema bloqueia novas tentativas por um tempo (muitas tentativas). | |
| Após 1 minuto, o login com a senha **certa** volta a funcionar. | |

> 💡 **Por que isso existe?** Para impedir que alguém fique "chutando" senhas automaticamente (ataque de força bruta). O limite é configurável no `.env` (`LOGIN_RATE_LIMIT` e `LOGIN_RATE_TTL`).

### 1.3 Criar os usuários da equipe

Entre de novo como coordenação. Vá em **Usuários** → **+ Novo usuário** e crie uma conta para cada perfil. Sugestão de contas de teste (senha com no mínimo 8 caracteres):

| Nome | E-mail | Perfil |
|---|---|---|
| Ana Assistente Social | `ana.social@teste.org` | Técnico de Serviço Social |
| Paulo Psicólogo | `paulo.psico@teste.org` | Técnico de Psicologia |
| Eduardo Educador | `eduardo.educador@teste.org` | Educador |
| Alice Administrativo | `alice.adm@teste.org` | Administrativo |
| Fernanda Financeiro | `fernanda.fin@teste.org` | Gestor financeiro |
| Lucas Analista | `lucas.analista@teste.org` | Analista financeiro |

| Resultado esperado | ✅ |
|---|---|
| Cada usuário aparece na lista com o perfil correto e situação ativa. | |
| Tentar criar um usuário com um e-mail já usado mostra erro. | |
| Tentar uma senha com menos de 8 caracteres mostra "A senha deve ter pelo menos 8 caracteres." | |
| Ao editar a **própria** conta, a coordenação não consegue mudar o próprio perfil nem se inativar. | |

> 💡 **Por que a coordenação não pode se inativar?** Se ela fizesse isso, poderia não sobrar ninguém para gerenciar usuários, e o sistema ficaria "trancado".

### 1.4 Cadastrar as iniciativas (projetos, serviços e programas)

Vá em **Projetos, Serviços e Programas** → **Nova iniciativa** e crie:

| Nome | Tipo |
|---|---|
| Oficina de Música | Projeto |
| Serviço de Convivência | Serviço |

| Resultado esperado | ✅ |
|---|---|
| As duas iniciativas aparecem na lista, com o tipo correto. | |
| A coordenação vê o campo de orçamento total. | |

---

## Parte 2 — Atendimento técnico (Técnico de Serviço Social)

Abra uma janela anônima e entre em **GESTÃO** como `ana.social@teste.org`.

### 2.1 Cadastrar um educando

Vá em **Educandos** → **Novo educando** e preencha:

- **Nome:** `Joana Exemplo da Silva`
- **Data de nascimento:** uma data que dê **10 anos** de idade.
- **CPF** e **NIS:** pode deixar em branco, ou usar números fictícios.
- **Iniciativa vinculada:** `Oficina de Música`.
- No bloco "Ingresso, vulnerabilidades e encaminhamento", marque algum motivo de ingresso.

Clique em salvar.

| Resultado esperado | ✅ |
|---|---|
| O educando aparece na lista de Educandos, situação **ativo**. | |
| A ficha abre com os dados preenchidos. | |

### 2.2 Testar as regras do cadastro

Tente cadastrar outros educandos:

| Teste | Resultado esperado | ✅ |
|---|---|---|
| Data de nascimento que dê **4 anos** | Recusado: "A MDCA atende crianças e adolescentes de 6 a 17 anos..." | |
| Data de nascimento que dê **19 anos** | Recusado pela mesma regra. | |
| Data de nascimento **no futuro** | Recusado: "A data de nascimento não pode ser no futuro." | |
| Mesmo **CPF** ou **NIS** de um educando já cadastrado | O sistema avisa a possível duplicidade. | |
| Sem nome | Não deixa salvar. | |
| Telefone com letras ou muitos números | Letras são descartadas e o campo aceita no máximo 12 números. | |

### 2.3 Registrar um atendimento sigiloso

Na ficha da Joana, aba **Fichas de evolução** → **Registrar atendimento**:

- Escreva um texto, por exemplo: `Atendimento inicial com a família (texto de teste).`
- Marque **sigiloso**.
- Clique em **Salvar atendimento**.

| Resultado esperado | ✅ |
|---|---|
| O atendimento aparece no histórico, com data, hora e o nome de quem registrou (Ana). | |

### 2.4 Registrar um encaminhamento e acompanhar

Na mesma aba → **Registrar encaminhamento** (destino, ex.: `CRAS`, e motivo) → **Salvar encaminhamento**. Depois, nele, **Registrar acompanhamento** com situação **Em andamento**.

| Resultado esperado | ✅ |
|---|---|
| O encaminhamento aparece com o acompanhamento abaixo; o texto original **não** é substituído. | |
| No Dashboard, aparece em **Encaminhamentos em aberto**. | |
| Ao registrar outro acompanhamento como **Efetivado**, ele sai da lista de abertos. | |

### 2.5 Conferir o que o técnico **não** pode

| Teste | Resultado esperado | ✅ |
|---|---|---|
| Procurar o menu **Agenda** | Não aparece. | |
| Procurar o menu **Usuários** | Não aparece. | |
| Procurar o botão **Ir para Financeiro** | Não aparece. | |
| Procurar botões de **Exportar** no painel | Não aparecem. | |

---

## Parte 3 — Sigilo entre serviços (Técnico de Psicologia)

Entre como `paulo.psico@teste.org` e abra a ficha da Joana → **Fichas de evolução**.

| Resultado esperado | ✅ |
|---|---|
| O atendimento sigiloso da Ana **aparece na lista**, mas **sem o texto**: Paulo é de outro serviço (Psicologia). | |
| Entrando como **coordenação**, o texto do atendimento sigiloso aparece completo. | |

> 💡 **Por que?** A MDCA pediu que informações protegidas fiquem "somente aos técnicos respectivos de cada serviço". Quem decide isso é o backend (arquivo `backend/src/modules/gestao/evolucoes/sigilo.ts`): o texto nem chega ao navegador de quem não pode ver.

---

## Parte 4 — Atividades e chamada (Educador)

Entre como `eduardo.educador@teste.org`.

### 4.1 Criar atividade e encontro

1. **Atividades e Frequência** → **Nova atividade**: nome `Aula de Violão`, iniciativa `Oficina de Música`, responsável `Eduardo Educador`.
2. Abra a atividade → **Novo encontro**: data de **hoje**, horário e local → **Salvar encontro**.

| Resultado esperado | ✅ |
|---|---|
| A atividade aparece na lista e o encontro aparece dentro dela. | |

### 4.2 Fazer a chamada

1. No encontro, clique em **Ver chamada**.
2. Marque a Joana como **presente** → **Salvar chamada**.
3. Mude a situação do encontro para **Realizado**.

| Resultado esperado | ✅ |
|---|---|
| A chamada lista a Joana (ela é educanda ativa vinculada à Oficina de Música). | |
| Regravar a chamada (ex.: marcar falta e salvar de novo) **atualiza** a presença, sem duplicar. | |
| Na lista de educandos, o educador vê só nome, iniciativa e situação, e o histórico de frequência. **Não** vê a ficha técnica nem os atendimentos. | |

### 4.3 Regras das atividades

| Teste | Resultado esperado | ✅ |
|---|---|---|
| Criar um encontro e marcá-lo **Cancelado** | Ele continua registrado, mas não aceita chamada e não conta como realizado. | |
| Encerrar a atividade e tentar criar um encontro novo | Não deixa. Reativando a atividade, volta a deixar. | |

> 💡 **Importante para a equipe:** só encontros marcados como **Realizado** entram na frequência e no painel de indicadores. Fez a chamada? Marque o encontro como realizado!

---

## Parte 5 — Agenda, painel e prestação de contas (Administrativo)

Entre em **GESTÃO** como `alice.adm@teste.org`.

### 5.1 Agenda

**Agenda** → **Novo compromisso** (título `Reunião de equipe`, data de amanhã). Depois, mude a situação para **Cancelado**.

| Resultado esperado | ✅ |
|---|---|
| O compromisso aparece nas visões de dia, semana e mês. | |
| Cancelado, ele continua na agenda com a situação **cancelado** (não é apagado). | |

### 5.2 Painel de indicadores e exportação

No **Dashboard**, abra o **Painel de indicadores**, escolha o período **Este mês** e a iniciativa `Oficina de Música`.

| Resultado esperado | ✅ |
|---|---|
| **Encontros realizados:** 1. | |
| **Educandos atendidos:** 1 (a Joana). | |
| **Frequência média:** 100% (ou 0% se você deixou a falta no teste 4.2). | |
| **Exportar CSV** baixa um arquivo que abre no Excel com acentos corretos. | |
| **Exportar PDF** abre o relatório para imprimir ou salvar como PDF. | |
| A administrativa **não** vê o orçamento das iniciativas (só a coordenação vê). | |

### 5.3 Lista de presença

**Atividades e Frequência** → abra `Aula de Violão` → quadro **Lista de presença** → período deste mês → **Exportar lista (CSV)**.

| Resultado esperado | ✅ |
|---|---|
| A planilha tem a Joana com **P** (presente) ou **F** (falta) no encontro, os totais e a frequência. | |

### 5.4 O que a administrativa não vê na Gestão

| Teste | Resultado esperado | ✅ |
|---|---|---|
| Abrir a ficha cadastral, atendimentos ou encaminhamentos da Joana | Não tem acesso (fica para a próxima etapa do sistema, como a MDCA pediu). | |

---

## Parte 6 — Módulo Financeiro (Gestor financeiro)

Clique em **Sair**, escolha **FINANCEIRO** na tela de entrada e entre como `fernanda.fin@teste.org`.

| Resultado esperado | ✅ |
|---|---|
| Abre o **Início** (painel de controle) do Financeiro. | |
| O menu mostra: Início, Financeiro, Projetos, Relatórios, Cadastros e **Auditoria**. | |

### 6.1 Cadastros básicos

Em **Cadastros**:

1. **Contas Financeiras** → **Nova conta**: tipo `Conta Corrente`, banco `Banco Teste`, saldo inicial `1.000,00`.
2. **Categorias Financeiras** → **Nova categoria**: `Doações` (Receita) e `Material pedagógico` (Despesa).
3. **Contatos** → **Novo contato**: `Papelaria Exemplo` (Pessoa jurídica).
4. **Fontes de Recursos** → **Nova fonte**: `Doações de pessoas físicas`.

| Resultado esperado | ✅ |
|---|---|
| Todos aparecem nas listas. A conta mostra **saldo atual R$ 1.000,00**. | |

### 6.2 Lançamentos e saldo

Em **Financeiro** → **Novo lançamento**, crie:

| # | Tipo | Situação | Valor | Conta | Categoria | Projeto |
|---|---|---|---|---|---|---|
| A | Entrada | Recebido | 500,00 | Conta Corrente | Doações | Oficina de Música |
| B | Saída | Pago | 120,00 | Conta Corrente | Material pedagógico | Oficina de Música |
| C | Saída | Pendente | 300,00 | Conta Corrente | Material pedagógico | — |

| Resultado esperado | ✅ |
|---|---|
| Depois de A: saldo da conta = **R$ 1.500,00**. | |
| Depois de B: saldo = **R$ 1.380,00**. | |
| Depois de C: saldo continua **R$ 1.380,00** (pendente não mexe no saldo). | |
| Editar C para **Pago**: saldo = **R$ 1.080,00**. | |
| Uma **Saída** só oferece as situações Pendente e Pago; uma **Entrada**, só Pendente e Recebido. | |
| Valor **zero** ou negativo não é aceito. | |

> 💡 **Como o saldo é calculado?** Cada vez que um lançamento é criado, editado ou excluído, o backend ajusta o saldo da conta **na mesma operação** (uma *transação* no banco): ou as duas coisas são gravadas, ou nenhuma. Veja `backend/src/modules/financeiro/lancamentos/saldo-conta.ts`.

### 6.3 Painel, filtros e relatórios

| Teste | Resultado esperado | ✅ |
|---|---|---|
| **Início**: conferir os cartões de total de entradas, saídas, saldo e o gráfico semanal do mês. | Os valores batem com os lançamentos criados. | |
| **Financeiro**: filtrar pelo projeto `Oficina de Música`. | Só aparecem os lançamentos desse projeto. | |
| **Relatórios**: abrir Extrato, Fluxo de Caixa e Balancete de Prestação de Contas para o período. | Os totais por categoria e por fonte aparecem. | |
| Nos relatórios, clicar em **Exportar planilha**. | Baixa uma planilha Excel (`.xlsx`) com os dados do relatório. | |
| Pelo Swagger (Parte 9), chamar `GET /api/lancamentos/extrato/exportar?de=2026-12-01&ate=2026-12-31`. | Gera o extrato `.xlsx` direto do banco, com título, filtros, uma linha por lançamento e a linha de totais. | |

### 6.4 Auditoria

Abra **Auditoria**.

| Resultado esperado | ✅ |
|---|---|
| Aparecem os registros do que foi feito: login, criação e edição de lançamentos, contas e categorias, com usuário, data e hora. | |
| Em uma alteração, dá para ver o **antes** e o **depois**. | |

### 6.5 Permissões do Financeiro

| Teste | Resultado esperado | ✅ |
|---|---|---|
| Entrar como `lucas.analista@teste.org` (analista financeiro). | Acessa o Financeiro, mas **não** vê o menu Auditoria. | |
| Entrar em **FINANCEIRO** como `eduardo.educador@teste.org`. | Não tem acesso: é levado para a Gestão. | |
| Como gestor financeiro, procurar a Gestão. | Não tem acesso à Gestão. | |
| Na tela **Projetos** do Financeiro. | Só consulta: projetos são cadastrados pela Gestão. | |

---

## Parte 7 — Ciclo de vida (Coordenação)

Entre como coordenação.

| Teste | Resultado esperado | ✅ |
|---|---|---|
| Na ficha da Joana, **Inativar** o educando. | Situação muda para inativo; atendimentos, encaminhamentos e frequência **continuam lá**. | |
| **Reativar** a Joana. | Volta a ativa. | |
| Em **Usuários**, **Inativar** o Eduardo e tentar entrar como ele. | O login é recusado. Se ele estava logado em outra janela, perde o acesso na próxima ação. | |
| Reativar o Eduardo. | Ele volta a entrar normalmente. | |
| Clicar em **Sair** na Gestão com um rascunho de atendimento não salvo e entrar de novo. | O rascunho foi apagado (proteção para computadores compartilhados). | |

🎉 **Se todas as tabelas estão marcadas, o sistema está funcionando de ponta a ponta!**

---

## Parte 8 — Testes automáticos

Além do teste "na mão", o projeto tem **mais de 700 testes automáticos**: pequenos programas que conferem sozinhos se as regras continuam funcionando. Eles **não precisam de banco de dados** (usam um banco "de mentira", chamado *mock*), então podem ser rodados a qualquer momento.

### Backend

```bash
cd backend
npm test
```

✅ **Resultado esperado** (os números podem crescer com o tempo):

```
Test Suites: 42 passed, 42 total
Tests:       409 passed, 409 total
```

### Frontend

```bash
cd frontend/SistemaFinanceiro
pnpm test        # ou: npm test
```

✅ **Resultado esperado:**

```
Test Files  30 passed | 1 skipped (31)
     Tests  295 passed | 14 skipped (309)
```

### Conferir se o código compila

```bash
# backend
cd backend
npm run build

# frontend
cd frontend/SistemaFinanceiro
pnpm build       # ou: npm run build
```

Os dois devem terminar sem `error`. (No frontend, o aviso amarelo "Some chunks are larger than 500 kB" é normal.)

> 💡 **Para que servem testes automáticos?** Imagine mudar a regra de idade e, sem querer, quebrar o cálculo do saldo. Rodando os testes depois de cada mudança, você descobre em segundos, antes de a equipe da MDCA descobrir. Veja um exemplo explicado no [capítulo 6](06-aprendendo-com-o-projeto.md#62-lendo-um-teste-automático).

---

## Parte 9 — Testando a API direto, pelo Swagger

O Swagger (<http://localhost:3000/api/docs>) deixa testar o backend sem o site. É ótimo para entender como o frontend conversa com a API.

1. Abra **POST /api/auth/login** → **Try it out**, faça login (veja [capítulo 3, 6.3](03-instalacao-e-configuracao.md#63--testar-o-login-pelo-swagger-opcional-mas-recomendado)) e copie o `accessToken`.
2. Clique no botão **Authorize** 🔒 (topo da página), cole o token e confirme.
3. Agora experimente:

| Rota | O que testar | Resultado esperado |
|---|---|---|
| `GET /api/auth/me` | Quem sou eu? | `200` com seu nome, e-mail e perfil. |
| `GET /api/educandos` | Lista de educandos. | `200` com a Joana. Como educador, vem só id, nome, situação e vínculos. |
| `GET /api/painel?inicio=2026-12-01&fim=2026-12-31` | Indicadores do mês. | `200` com os números da Parte 5. |
| `GET /api/lancamentos/resumo-semanal?mes=2026-12` | Resumo semanal. | `200` com as semanas do mês. |
| `GET /api/compromissos` logado como **educador** | Agenda sem permissão. | `403 Forbidden`. |
| Qualquer rota **sem** Authorize | Sem login. | `401 Unauthorized`. |

> 💡 **Os códigos HTTP mais comuns:** `200` deu certo · `201` criado · `400` dados inválidos · `401` não está logado · `403` logado, mas sem permissão · `404` não encontrado · `429` muitas tentativas · `500` erro no servidor.

---

## Limitações conhecidas

Coisas que já aparecem na tela mas ainda **não** estão prontas, para ninguém estranhar no teste:

| Item | Situação |
|---|---|
| **Comprovantes** (anexos) dos lançamentos no Financeiro | A tela existe, mas o backend ainda não tem a rota de anexos: enviar um comprovante dá erro. |
| Apagar um projeto ou um lançamento criado por engano | Não há botão de exclusão na tela. Lançamento errado se corrige editando (valor, situação, conta); projeto só com acesso direto ao banco. |
| Importação de arquivos, relatórios avançados | Fora do escopo atual (veja `docs/gestao/README.md`). |

As perguntas ainda em aberto com a MDCA estão em `docs/gestao/perguntas-em-aberto.md` e `docs/financeiro/perguntas-em-aberto.md`.

---

← [3. Instalação e configuração](03-instalacao-e-configuracao.md) · Próximo: [5. Problemas comuns](05-problemas-comuns.md) →
