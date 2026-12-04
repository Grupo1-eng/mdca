# 1. Conhecendo o projeto

Antes de instalar qualquer coisa, vale entender **de que peças o sistema é feito**. Assim, quando algo der errado, você sabe em qual peça procurar.

← [Voltar ao índice](README.md) · Próximo: [2. Pré-requisitos](02-pre-requisitos.md) →

---

## 1.1 As três peças do sistema

Pense no sistema como um **restaurante**:

| Peça do restaurante | Peça do sistema | O que faz |
|---|---|---|
| O **salão**, com o cardápio e as mesas, onde o cliente faz o pedido | **Frontend** (o site) | É o que aparece na tela: botões, formulários, tabelas. Roda no navegador de quem usa. |
| A **cozinha**, onde o pedido é conferido e preparado | **Backend** (a API) | Recebe os pedidos do site, confere se a pessoa pode fazer aquilo, aplica as regras (ex.: "educando precisa ter de 6 a 17 anos") e busca ou grava os dados. |
| A **despensa**, onde ficam guardados os ingredientes | **Banco de dados** (PostgreSQL) | Guarda tudo de forma permanente: usuários, educandos, lançamentos etc. |

E o **garçom**, que leva o pedido do salão para a cozinha e traz o prato de volta, é a **internet** (o protocolo HTTP).

```
 ┌──────────────────────┐     pedido (HTTP)      ┌──────────────────────┐      consulta (SQL)     ┌──────────────────────┐
 │      FRONTEND        │ ─────────────────────► │       BACKEND        │ ──────────────────────► │   BANCO DE DADOS     │
 │  o site no navegador │                        │  a API (NestJS)      │                         │   PostgreSQL         │
 │  React + Vite        │ ◄───────────────────── │  porta 3000          │ ◄────────────────────── │   (Neon ou local)    │
 │  porta 8443          │   resposta (JSON)      │                      │       dados             │                      │
 └──────────────────────┘                        └──────────────────────┘                         └──────────────────────┘
```

> 💡 **Por que separar em três peças?** Porque cada uma tem uma responsabilidade. O site pode mudar de cara sem mexer nas regras; as regras ficam no backend, onde ninguém consegue "pular" pelo navegador; e o banco garante que os dados não se percam quando o computador desliga.

> 💡 **Por que as regras ficam no backend e não no site?** Qualquer pessoa pode abrir as "ferramentas de desenvolvedor" do navegador e alterar o que o site faz. Por isso o site **esconde** botões que o perfil não pode usar, mas quem **proíbe de verdade** é o backend. Exemplo: o educador não vê o menu Agenda, e mesmo que tente acessar a agenda "na marra", o backend responde `403 Proibido`.

---

## 1.2 As tecnologias usadas

Não se assuste com os nomes: cada um é só uma ferramenta com uma função.

### Frontend (o site)

| Tecnologia | Para que serve |
|---|---|
| **React 19** | Biblioteca para montar telas a partir de "pecinhas" reutilizáveis chamadas *componentes* (um botão, um formulário, uma tabela). |
| **TypeScript** | É o JavaScript com *tipos*: avisa erros antes de o programa rodar (ex.: tentar somar um texto com um número). |
| **Vite 8** | Ferramenta que liga o site em modo de desenvolvimento e gera a versão final (*build*). |
| **Tailwind CSS 4** | Jeito de dar estilo (cores, espaços, tamanhos) usando classes prontas. |
| **React Router** | Cuida dos endereços das páginas (`/financeiro`, `/gestao/educandos`...). |
| **Recharts** | Desenha os gráficos do painel financeiro. |
| **Vitest** | Roda os testes automáticos do frontend. |

### Backend (a API)

| Tecnologia | Para que serve |
|---|---|
| **Node.js** | Programa que executa JavaScript/TypeScript fora do navegador, no servidor. |
| **NestJS 10** | *Framework* que organiza o backend em módulos, controllers (recebem os pedidos) e services (aplicam as regras). |
| **Prisma 6** | Ponte entre o código e o banco de dados: transforma `prisma.educando.findMany()` em SQL. Também cria as tabelas (*migrations*). |
| **JWT + Passport** | Login: depois de entrar, a pessoa recebe um *token* (um "crachá" digital) que vale por 8 horas. |
| **bcrypt** | Guarda a senha embaralhada (*hash*), nunca a senha de verdade. |
| **class-validator** | Confere os dados que chegam (ex.: "o e-mail é válido?", "a senha tem 8 caracteres?"). |
| **Swagger** | Gera uma página que documenta e permite testar todas as rotas da API. |
| **ExcelJS** | Gera o extrato financeiro em planilha `.xlsx`. |
| **Jest + Supertest** | Rodam os testes automáticos do backend. |

### Banco de dados

| Tecnologia | Para que serve |
|---|---|
| **PostgreSQL** | Banco de dados relacional: guarda os dados em tabelas ligadas entre si. |
| **Neon** | Serviço na nuvem que hospeda o PostgreSQL (tem plano gratuito). Também dá para usar um PostgreSQL instalado no próprio computador. |

O banco é dividido em três *schemas* (como três gavetas de um armário):

| Schema | O que guarda |
|---|---|
| `public` | O que é compartilhado pelos dois módulos: organização, usuários, projetos e auditoria. |
| `gestao` | Educandos, responsáveis, atividades, encontros, frequência, evoluções (atendimentos), encaminhamentos e compromissos da agenda. |
| `financeiro` | Contas, categorias, contatos, fontes de recurso, lançamentos e orçamentos. |

---

## 1.3 Mapa das pastas

```
mdca/
├── README.md                     ← apresentação curta do repositório
├── AGENTS.md                     ← instruções para agentes de código (IA)
├── docs/                         ← toda a documentação
│   ├── entrega/                  ← ESTE MANUAL
│   ├── decisoes.md               ← regras decididas pela equipe
│   ├── registro-de-evolucao.md   ← histórico de mudanças
│   ├── gestao/                   ← requisitos, modelo de dados e guia de uso da Gestão
│   └── financeiro/               ← documentação do Financeiro
├── backend/                      ← A API (NestJS + Prisma)
│   ├── .env.example              ← modelo do arquivo de configuração
│   ├── package.json              ← lista de dependências e comandos (scripts)
│   ├── prisma/
│   │   ├── schema.prisma         ← desenho de todas as tabelas do banco
│   │   └── migrations/           ← histórico de criação/alteração das tabelas
│   └── src/
│       ├── main.ts               ← ponto de partida: liga o servidor
│       ├── app.module.ts         ← junta todos os módulos
│       ├── common/               ← peças usadas por todos (filtros de erro, contexto)
│       ├── prisma/               ← conexão com o banco
│       └── modules/
│           ├── auth/             ← login, token e perfis de acesso
│           ├── shared/           ← organizações, usuários, projetos, auditoria
│           ├── gestao/           ← educandos, atividades, frequência, agenda, painel...
│           └── financeiro/       ← lançamentos, contas, categorias, orçamentos...
└── frontend/
    ├── SistemaFinanceiro/        ← O SITE (Gestão + Financeiro)
    │   ├── .env.example          ← modelo de configuração (endereço da API)
    │   ├── package.json
    │   └── src/
    │       ├── main.tsx          ← ponto de partida do site
    │       ├── App.tsx           ← rotas: login, /financeiro e /gestao
    │       ├── api/              ← funções que conversam com o backend
    │       ├── components/       ← telas do Financeiro (Dashboard, Lançamentos...)
    │       ├── lib/              ← regras e formatações (dinheiro, datas, permissões)
    │       └── modules/gestao/   ← telas da Gestão (educandos, atividades, agenda...)
    └── SistemaGestao/            ← protótipo antigo da Gestão (só referência, NÃO é usado)
```

> ⚠️ **Atenção:** apesar do nome, a pasta `frontend/SistemaFinanceiro` contém o site **inteiro**, com os dois módulos (Gestão e Financeiro). A pasta `frontend/SistemaGestao` é um protótipo antigo, mantido só como referência, e não precisa ser instalada.

### Como cada módulo do backend é organizado

Todo módulo segue o mesmo padrão. Exemplo, `backend/src/modules/gestao/educandos/`:

| Arquivo | Papel | No restaurante |
|---|---|---|
| `educandos.controller.ts` | Recebe o pedido (`GET /api/educandos`, `POST /api/educandos`...) e confere o perfil. | O garçom que anota o pedido |
| `educandos.service.ts` | Aplica as regras e fala com o banco. | O cozinheiro |
| `dto/` | Descreve o formato dos dados aceitos (*Data Transfer Object*). | O cardápio: o que pode ser pedido |
| `faixa-etaria.ts` | Uma regra de negócio isolada (idade de 6 a 17 anos). | Uma receita |
| `*.spec.ts` | Testes automáticos. | O provador de comida |

---

## 1.4 Perfis de acesso

Cada usuário tem **um perfil**, que define o que ele vê e faz:

| Perfil (como fica no sistema) | Nome | Gestão | Financeiro |
|---|---|---|---|
| `coordenador` | Coordenação | ✅ Tudo, inclusive Usuários | ✅ Tudo, inclusive Usuários e Auditoria |
| `tecnico_servico_social` | Técnico de Serviço Social | ✅ Educandos, atendimentos, encaminhamentos | ❌ |
| `tecnico_psicologia` | Técnico de Psicologia | ✅ Educandos, atendimentos, encaminhamentos | ❌ |
| `educador` | Educador | ✅ Atividades, encontros e chamada | ❌ |
| `administrativo` | Administrativo | ✅ Consulta, agenda e exportações | ✅ (sem Auditoria) |
| `coordenador_financeiro` | Coordenador financeiro | ❌ | ✅ Inclusive Auditoria |
| `gestor_financeiro` | Gestor financeiro | ❌ | ✅ Inclusive Auditoria |
| `analista_financeiro` | Analista financeiro | ❌ | ✅ (sem Auditoria) |

Regras importantes:

- **Não existe cadastro público.** Só a coordenação cria contas de usuário (menu **Usuários**). O primeiro usuário coordenador é criado direto no banco, na instalação ([capítulo 3, passo 6](03-instalacao-e-configuracao.md#passo-6--criar-a-organização-e-o-primeiro-usuário)).
- **Atendimento sigiloso:** só quem registrou, os técnicos do mesmo serviço e a coordenação leem o conteúdo.
- **Agenda:** só coordenação e administrativo.
- **Exportar relatórios da Gestão** (CSV/PDF e lista de presença): só coordenação e administrativo.
- **Cadastrar projetos, serviços e programas:** só a coordenação, pela Gestão.

A lista completa e o porquê de cada regra estão em [`docs/decisoes.md`](../decisoes.md).

---

← [Voltar ao índice](README.md) · Próximo: [2. Pré-requisitos](02-pre-requisitos.md) →
