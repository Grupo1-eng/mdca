# 6. Aprendendo com o projeto

Este capítulo é para **aprender programação usando um sistema de verdade**. Em vez de exemplos inventados, você vai ler e alterar o código que a MDCA usa no dia a dia.

Ele serve para quem dá as aulas (com uma sugestão de roteiro no final) e para quem está aprendendo (com glossário, explicações e desafios).

← [5. Problemas comuns](05-problemas-comuns.md) · [Voltar ao índice](README.md)

---

## Combinados antes de mexer no código

> 🛡️ **Dados de crianças são coisa séria.** Nas aulas, use **sempre um banco de testes** (o seu PostgreSQL local ou um projeto Neon só para a aula), nunca o banco da MDCA, e só dados inventados. A Lei Geral de Proteção de Dados (LGPD) protege de forma especial as informações de crianças e adolescentes, e o sistema foi feito justamente para guardá-las com cuidado.

> 🧪 **Errar é permitido.** Num banco de testes, nada que você fizer quebra o sistema da MDCA. Se bagunçar o código, `git checkout .` desfaz todas as suas alterações não salvas no Git e volta tudo ao normal.

---

## 6.1 Glossário

| Palavra | O que significa, em linguagem simples |
|---|---|
| **Código-fonte** | O texto, escrito numa linguagem de programação, que diz ao computador o que fazer. |
| **Linguagem de programação** | Um idioma que o computador entende. Aqui usamos **TypeScript** (no site e na API) e **SQL** (no banco). |
| **Frontend** | A parte que a pessoa vê e clica: o site. |
| **Backend** | A parte que fica no servidor, invisível: aplica as regras e guarda os dados. |
| **API** | O "balcão de atendimento" do backend: uma lista de pedidos que o frontend pode fazer (ex.: "me dê a lista de educandos"). |
| **Rota / endpoint** | Um pedido específico da API, como `GET /api/educandos`. |
| **HTTP** | O "idioma" que o navegador e o servidor usam para conversar. |
| **GET, POST, PUT, PATCH, DELETE** | Os *verbos* do HTTP: buscar, criar, substituir, alterar uma parte, apagar. |
| **JSON** | Um formato de texto para trocar dados: `{ "nome": "Joana", "idade": 10 }`. |
| **Banco de dados** | Onde os dados ficam guardados de forma permanente, em **tabelas** (como planilhas). |
| **Tabela, linha, coluna** | Tabela `educando`; cada **linha** é um educando; cada **coluna** é uma informação (nome, data de nascimento...). |
| **SQL** | A linguagem para conversar com o banco: `SELECT nome FROM gestao.educando;` |
| **Migration** | Uma "receita" que cria ou muda tabelas no banco. |
| **ORM (Prisma)** | Tradutor entre o código TypeScript e o SQL. |
| **Variável** | Uma "caixinha" com nome que guarda um valor: `const idade = 10`. |
| **Função** | Um conjunto de instruções com nome, que recebe algo e devolve um resultado: `idadeEm(nascimento)`. |
| **Componente** | Uma "peça de LEGO" da tela no React: um botão, um formulário, uma página. |
| **Dependência / biblioteca / pacote** | Código pronto, feito por outras pessoas, que o projeto usa. |
| **Token (JWT)** | Um "crachá digital" que prova que você fez login. Vai junto em cada pedido. |
| **Hash** | Uma versão embaralhada e irreversível de um texto, usada para guardar senhas. |
| **Perfil / permissão** | O "cargo" da pessoa no sistema, que define o que ela pode ver e fazer. |
| **Validação** | Conferir se um dado faz sentido antes de aceitar (ex.: idade entre 6 e 17). |
| **Teste automático** | Um programa que confere se outro programa está funcionando. |
| **Bug** | Um erro no programa. |
| **Git, commit, branch, pull request** | O Git guarda o histórico; um *commit* é uma "foto" das alterações; uma *branch* é uma linha paralela de trabalho; um *pull request* é o pedido para juntar uma branch ao código principal, com revisão de um colega. |
| **Variável de ambiente (`.env`)** | Configurações que mudam de um computador para outro (como a senha do banco) e ficam fora do código. |

---

## 6.2 Lendo um teste automático

Vamos ler um teste de verdade. A MDCA atende crianças e adolescentes de **6 a 17 anos**. Essa regra está em `backend/src/modules/gestao/educandos/faixa-etaria.ts`:

```ts
export const IDADE_MINIMA = 6;
export const IDADE_MAXIMA = 17;

// Idade completa em `hoje`, pelas datas no calendário.
export function idadeEm(nascimento: Date, hoje: Date = new Date()): number {
  let idade = hoje.getUTCFullYear() - nascimento.getUTCFullYear();
  const mes = hoje.getUTCMonth() - nascimento.getUTCMonth();
  if (mes < 0 || (mes === 0 && hoje.getUTCDate() < nascimento.getUTCDate())) {
    idade -= 1;   // ainda não fez aniversário este ano
  }
  return idade;
}
```

**Explicando linha por linha:**

1. `const IDADE_MINIMA = 6` → guarda o número 6 numa "caixinha" com nome. Se a regra mudar, muda só aqui.
2. `function idadeEm(nascimento, hoje)` → uma função que recebe duas datas e devolve um número (a idade).
3. Primeiro, subtrai os anos: 2026 − 2016 = 10.
4. Depois, confere se a pessoa **já fez aniversário** este ano. Se o mês do aniversário ainda não chegou (ou é este mês, mas o dia ainda não chegou), tira 1.

E o teste, em `faixa-etaria.spec.ts`:

```ts
describe('faixa etária do educando', () => {
  const hoje = new Date('2026-11-24T12:00:00.000Z');

  it('calcula a idade completa, contando o aniversário', () => {
    expect(idadeEm(nascido('2020-11-24'), hoje)).toBe(6);  // faz 6 anos hoje
    expect(idadeEm(nascido('2020-11-25'), hoje)).toBe(5);  // faz 6 só amanhã
  });

  it('recusa menos de 6 anos', () => {
    expect(problemaFaixaEtaria(nascido('2020-11-25'), hoje)).toMatch(/tem 5 anos/);
  });
});
```

- `describe(...)` → agrupa testes sobre um assunto.
- `it('...')` → um teste, com uma frase dizendo o que ele confere.
- `expect(A).toBe(B)` → "eu **espero** que A seja B". Se não for, o teste falha e mostra a diferença.
- O teste usa uma data **fixa** para "hoje" (24/11/2026). Por quê? Se usasse a data real, o resultado mudaria a cada dia e o teste quebraria sozinho no ano que vem.

> 💡 Repare que o teste confere justamente os **casos de fronteira**: quem faz 6 anos hoje (aceito) e quem faz amanhã (recusado). É nas fronteiras que os bugs gostam de se esconder.

---

## 6.3 A viagem de um clique: cadastrando um educando

O que acontece, por dentro, quando uma técnica clica em **Salvar** no cadastro de um educando?

```
 [1] Tela (React)          [2] API do frontend        [3] Internet (HTTP)        [4] Backend (NestJS)              [5] Banco
 EducandoForm.tsx    ──►   criarEducando(dados)  ──►  POST /api/educandos   ──►  JwtAuthGuard: tem token?     ──►  INSERT INTO
 confere os campos         monta o pedido JSON        + token no cabeçalho        PerfisGuard: é técnico?           gestao.educando
                                                                                  CreateEducandoDto: dados ok?
                                                                                  EducandosService.criar():
                                                                                   - faixa etária 6 a 17
                                                                                   - CPF/NIS duplicado?
                                                                                  prisma.educando.create()
 [8] Tela mostra     ◄──   [7] recebe o JSON     ◄──  [6] 201 Created + JSON do educando  ◄────────────────────────────────
 o educando novo
```

Siga o caminho no código, abrindo cada arquivo no VS Code:

| Etapa | Arquivo | O que procurar |
|---|---|---|
| 1. Formulário | `frontend/SistemaFinanceiro/src/modules/gestao/educandos/components/EducandoForm.tsx` | Os campos da tela e a conferência da idade no próprio navegador. |
| 2. Pedido | `frontend/SistemaFinanceiro/src/modules/gestao/api/educandos.ts` | A função `criarEducando`, que faz `POST /api/educandos`. |
| 3. Token | `frontend/SistemaFinanceiro/src/api/client.ts` | A função que coloca o `Authorization: Bearer <token>` em todo pedido. |
| 4a. Porta de entrada | `backend/src/modules/gestao/educandos/educandos.controller.ts` | `@Post()` e `@Perfis(...PERFIS_TECNICOS)`: só técnicos e coordenação cadastram. |
| 4b. Formato dos dados | `backend/src/modules/gestao/educandos/dto/create-educando.dto.ts` | Regras como `@IsString()`, `@IsOptional()`. |
| 4c. Regras | `backend/src/modules/gestao/educandos/educandos.service.ts` | O método `criar`: faixa etária, duplicidade, e o `prisma.educando.create`. |
| 5. Tabela | `backend/prisma/schema.prisma` | O `model Educando`, com todas as colunas. |

> 💡 **Por que a idade é conferida duas vezes (na tela e no backend)?** Na tela, para avisar rápido, sem esperar o servidor. No backend, porque é lá que a regra é **garantida**: alguém poderia mandar um pedido direto para a API, sem passar pela tela.

**Experimente ver a viagem acontecendo:** no navegador, aperte `F12` → aba **Rede** (*Network*) e cadastre um educando. Clique no pedido `educandos` e veja o que foi enviado (*Payload*) e o que voltou (*Response*).

---

## 6.4 Desafios

Do mais fácil ao mais difícil. Faça cada um num banco de testes e, ao terminar, desfaça com `git checkout .` (ou guarde numa branch sua, se quiser manter).

### ⭐ Desafio 1 — Mudar um texto da tela

Com o frontend ligado, abra `frontend/SistemaFinanceiro/src/components/AuthScreens.tsx` e procure a frase `Selecione o sistema e acesse sua conta`. Troque por outra (ex.: `Olá! Escolha o sistema para entrar`) e salve.

**O que observar:** a tela de login muda **sozinha**, sem recarregar. Isso é o *hot reload* do Vite.

### ⭐ Desafio 2 — Explorar o banco

Rode `npx prisma studio` na pasta `backend`. Abra a tabela `Educando` e encontre o educando que você cadastrou no tutorial. Depois, abra `Usuario` e veja o campo `senhaHash`.

**Perguntas:** Dá para descobrir a senha olhando o hash? Por que dois usuários com a mesma senha têm hashes diferentes? (Dica: pesquise "salt bcrypt".)

### ⭐⭐ Desafio 3 — Conversar com a API pelo Swagger

Em <http://localhost:3000/api/docs>, faça login, clique em **Authorize** e:

1. Chame `GET /api/auth/me`. Quem é você?
2. Chame `GET /api/educandos` logado como coordenação e depois como educador. **O que muda na resposta?** Por quê?
3. Tente `POST /api/educandos` com `{ "nome": "Teste", "dataNascimento": "2024-01-01" }`. Qual código HTTP volta? Qual mensagem?

### ⭐⭐ Desafio 4 — Mudar uma regra e ver o teste reclamar

Imagine que a MDCA passou a atender jovens até **18 anos**.

1. Em `backend/src/modules/gestao/educandos/faixa-etaria.ts`, mude `IDADE_MAXIMA` para `18`.
2. Rode `npm test` na pasta `backend`.
3. **O que aconteceu?** Algum teste falhou? Leia a mensagem: ela mostra o que era esperado e o que veio.
4. Corrija o teste (`faixa-etaria.spec.ts`) para a regra nova.
5. A regra também existe no frontend (`frontend/SistemaFinanceiro/src/modules/gestao/educandos/model.ts`). Mude lá também e rode `pnpm test`.

**Lição:** o teste é um "alarme". Quando a regra muda de propósito, o teste muda junto. Quando muda **sem querer**, o alarme salva o dia.

### ⭐⭐⭐ Desafio 5 — Escrever o seu próprio teste

Em `faixa-etaria.spec.ts`, crie um teste novo conferindo que alguém que faz **18 anos amanhã** ainda tem **17** hoje (e, portanto, é aceito). Use os testes que já existem como modelo.

```ts
it('aceita quem faz 18 anos amanhã', () => {
  // complete aqui: use nascido('AAAA-MM-DD'), hoje e expect(...)
});
```

Rode `npm test` e veja o seu teste aparecer na lista.

### ⭐⭐⭐ Desafio 6 — Entender uma regra de permissão

Abra `backend/src/modules/gestao/perfis-gestao.ts`. Cada lista diz **quem pode** fazer algo. Responda olhando só o código:

1. Quem pode usar a agenda? (`PERFIS_AGENDA`)
2. Quem lê o texto de todos os atendimentos sigilosos? (`PERFIS_VEEM_TODO_SIGILOSO`)
3. Quem exporta relatórios? (`PERFIS_EXPORTAM_RELATORIOS`)

Depois, confira as respostas em [`docs/decisoes.md`](../decisoes.md), que explica **por que** cada regra é assim.

### ⭐⭐⭐⭐ Desafio 7 — Seguir uma conta de dinheiro

No Financeiro, crie um lançamento de saída **pago** e veja o saldo da conta diminuir. Depois, encontre no código **onde** o saldo é recalculado: comece por `backend/src/modules/financeiro/lancamentos/lancamentos.service.ts` e siga até `saldo-conta.ts`.

**Pergunta:** por que um lançamento **pendente** não muda o saldo? Onde isso está escrito no código?

---

## 6.5 Boas práticas que este projeto usa

Coisas que times profissionais fazem, e que você pode ver aqui:

| Prática | Onde ver no projeto | Por que importa |
|---|---|---|
| **Branches e pull requests** | [`docs/decisoes.md`](../decisoes.md) (fluxo de branches) | Ninguém altera o código principal sozinho: um colega revisa antes. |
| **Registro de decisões** | [`docs/decisoes.md`](../decisoes.md) | Daqui a um ano, alguém vai perguntar "por que é assim?". A resposta está escrita. |
| **Histórico de mudanças** | [`docs/registro-de-evolucao.md`](../registro-de-evolucao.md) | Conta a história do sistema sem precisar ler todo o Git. |
| **Testes automáticos** | Arquivos `*.spec.ts` e `*.test.ts` | Mais de 700 testes conferem as regras a cada mudança. |
| **Segredos fora do código** | `.env`, `.env.example` e `.gitignore` | Senhas nunca vão para o GitHub. |
| **Regras no backend** | `controller` + `PerfisGuard` + `service` | A tela pode ser burlada; o servidor não. |
| **Privacidade por padrão** | Listagens que entregam só os campos que cada perfil precisa | Cada pessoa vê só o necessário para o seu trabalho (LGPD). |
| **Nomes em português** | Variáveis como `educando`, `idadeEm`, `PERFIS_AGENDA` | Quem lê o código entende o assunto sem tradução. |

---

## 6.6 Sugestão de roteiro de aulas

Uma proposta de 6 encontros de cerca de 1h30. Adapte à idade e ao ritmo da turma.

| Aula | Tema | Atividades | Capítulos |
|---|---|---|---|
| 1 | **O que é um sistema?** | A analogia do restaurante. Usar o sistema já instalado (pelo professor) como coordenação e como educador, e comparar o que cada um vê. | 1 e 4 (Partes 1, 4) |
| 2 | **Preparando o computador** | Instalar Git, Node e VS Code. Aprender o terminal (`cd`, `ls`). Baixar o projeto. | 2 e 3 (passos 1–2) |
| 3 | **Ligando o sistema** | Configurar o `.env`, criar o banco, as tabelas e o primeiro usuário. Ligar backend e frontend. Desafio 1. | 3 e 6 (desafio 1) |
| 4 | **Dados e banco** | Prisma Studio, tabelas e linhas, hash de senha. Cadastrar educandos fictícios e ver aparecer no banco. Desafio 2. | 6 (desafios 2) |
| 5 | **Conversando com a API** | Swagger, verbos e códigos HTTP, token. Aba Rede do navegador. Desafio 3 e a viagem do clique. | 4 (Parte 9) e 6 (6.3, desafio 3) |
| 6 | **Regras e testes** | Ler um teste, mudar a faixa etária, ver o teste falhar e corrigir. Escrever um teste novo. | 6 (6.2, desafios 4 e 5) |

**Para ir além:** desafios 6 e 7, propor uma melhoria pequena (um texto, uma validação), criar uma branch, abrir um pull request e pedir revisão, como um time de verdade.

---

← [5. Problemas comuns](05-problemas-comuns.md) · [Voltar ao índice](README.md)
