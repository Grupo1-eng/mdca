# Manual de entrega do Sistema MDCA

Bem-vindo! Este é o manual para **instalar, configurar, executar e testar** o sistema da MDCA (Movimento pelos Direitos da Criança e do Adolescente).

Ele foi escrito para dois públicos ao mesmo tempo:

- **A equipe da MDCA**, que recebe o sistema e precisa colocá-lo para funcionar.
- **Quem está aprendendo programação** (inclusive as crianças e adolescentes atendidos pela MDCA). Por isso, cada passo explica **o que** fazer e também **por que** fazer. Quando aparecer um quadro 💡, é uma explicação extra para quem quer entender o que está acontecendo por baixo dos panos.

> Não precisa saber programar para seguir este manual. Basta seguir os passos na ordem, com calma, e conferir o resultado esperado de cada um.

---

## O que é o sistema?

É um site usado pela equipe da MDCA, no navegador, com dois módulos:

| Módulo | Para que serve | Quem usa |
|---|---|---|
| **Gestão** | Cadastro dos educandos (crianças e adolescentes), atendimentos dos técnicos, encaminhamentos, atividades, chamada (frequência), agenda da equipe e painel de indicadores para prestação de contas. | Coordenação, técnicos de Serviço Social e de Psicologia, educadores e administrativo. |
| **Financeiro** | Contas bancárias, entradas e saídas de dinheiro (lançamentos), categorias, fontes de recurso, orçamentos, relatórios, extrato em Excel e log de auditoria. | Coordenação, perfis financeiros e administrativo. |

Cada pessoa entra com o próprio e-mail e senha, e o sistema mostra só o que o **perfil** dela pode ver.

---

## Como este manual está organizado

Siga os capítulos na ordem:

| # | Capítulo | O que você vai fazer | Tempo estimado |
|---|---|---|---|
| 1 | [Conhecendo o projeto](01-conhecendo-o-projeto.md) | Entender as peças do sistema (frontend, backend, banco de dados) e as pastas do código. | 15 min de leitura |
| 2 | [Pré-requisitos](02-pre-requisitos.md) | Instalar os programas necessários no computador. | 20 a 40 min |
| 3 | [Instalação e configuração](03-instalacao-e-configuracao.md) | Baixar o código, criar o banco de dados, configurar e ligar o sistema. | 30 a 60 min |
| 4 | [Tutorial de teste](04-tutorial-de-teste.md) | Usar o sistema de ponta a ponta, perfil por perfil, e rodar os testes automáticos. | 1 a 2 horas |
| 5 | [Problemas comuns](05-problemas-comuns.md) | Resolver os erros mais frequentes. | Consulta |
| 6 | [Aprendendo com o projeto](06-aprendendo-com-o-projeto.md) | Glossário, como uma informação viaja do clique até o banco, e desafios de programação. | Para as aulas |

---

## Resumo rápido (para quem já sabe programar)

```bash
# 1. Código
git clone https://github.com/Grupo1-eng/mdca.git
cd mdca

# 2. Backend (API) — porta 3000
cd backend
npm install
cp .env.example .env          # preencha DATABASE_URL e JWT_SECRET
npx prisma migrate deploy     # cria as tabelas no banco
npx prisma generate
# crie a organização e o primeiro usuário (capítulo 3, passo 6)
npm run start:dev             # http://localhost:3000/api/docs

# 3. Frontend (site) — porta 8443, em outro terminal
cd frontend/SistemaFinanceiro
pnpm install                  # ou: npm install
cp .env.example .env          # VITE_API_URL=http://localhost:3000
pnpm dev                      # http://localhost:8443
```

---

## Onde encontrar mais informação

- [`docs/decisoes.md`](../decisoes.md): as regras do sistema decididas pela equipe (quem vê o quê, como o saldo é calculado etc.).
- [`docs/registro-de-evolucao.md`](../registro-de-evolucao.md): histórico das mudanças.
- [`docs/gestao/guia-de-uso.md`](../gestao/guia-de-uso.md): guia rápido de uso da Gestão para a equipe.
- [`backend/README.md`](../../backend/README.md): detalhes técnicos da API.
- Documentação interativa da API (com o backend ligado): <http://localhost:3000/api/docs>.
