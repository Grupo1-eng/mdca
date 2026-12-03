# 3. Instalação e configuração

Neste capítulo você baixa o código, prepara o banco de dados, cria o primeiro usuário e liga o sistema. No final, o site estará aberto no seu navegador.

← [2. Pré-requisitos](02-pre-requisitos.md) · Próximo: [4. Tutorial de teste](04-tutorial-de-teste.md) →

---

## Visão geral dos passos

| Passo | O que é | Onde |
|---|---|---|
| 1 | Baixar o código | Terminal |
| 2 | Instalar as dependências do backend | `backend/` |
| 3 | Configurar o backend (arquivo `.env`) | `backend/.env` |
| 4 | Criar as tabelas no banco (*migrations*) | `backend/` |
| 5 | Ligar o backend e conferir | `backend/` → <http://localhost:3000/api/docs> |
| 6 | Criar a organização e o primeiro usuário | Prisma Studio ou SQL |
| 7 | Instalar e configurar o frontend | `frontend/SistemaFinanceiro/` |
| 8 | Ligar o frontend e entrar no sistema | <http://localhost:8443> |

> 💡 Você vai precisar de **dois terminais abertos ao mesmo tempo** no final: um para o backend e outro para o frontend. Cada um fica "ocupado" rodando seu servidor.

---

## Passo 1 — Baixar o código

Escolha uma pasta para guardar o projeto (ex.: `Documentos`) e, no terminal, rode:

```bash
cd Documentos
git clone https://github.com/Grupo1-eng/mdca.git
cd mdca
```

✅ **Resultado esperado:** uma pasta `mdca` com as pastas `backend`, `frontend` e `docs` dentro.

> 💡 **O que é `git clone`?** Faz uma cópia completa do projeto, com todo o histórico, do GitHub para o seu computador. Se você recebeu o projeto num arquivo `.zip`, basta descompactar e pular este passo.

**Já tem o projeto e quer só atualizar?** Dentro da pasta `mdca`:

```bash
git checkout main
git pull
```

Depois de atualizar, **sempre** rode de novo a instalação das dependências (passos 2 e 7) e as migrations (passo 4): outras pessoas podem ter adicionado bibliotecas ou tabelas novas.

---

## Passo 2 — Instalar as dependências do backend

```bash
cd backend
npm install
```

Isso demora de 1 a 5 minutos na primeira vez.

✅ **Resultado esperado:** uma mensagem como `added 700 packages` e uma pasta nova `backend/node_modules`.

> 💡 **O que são dependências?** São bibliotecas escritas por outras pessoas que o projeto usa (NestJS, Prisma, bcrypt...). A lista fica no arquivo `package.json`, e o `npm install` baixa tudo para a pasta `node_modules`. Essa pasta é grande e **não** vai para o GitHub: cada computador baixa a sua.

> ℹ️ Avisos (`npm warn`) amarelos são normais. Só se preocupe com mensagens `npm error` em vermelho; veja [Problemas comuns](05-problemas-comuns.md).

---

## Passo 3 — Configurar o backend (arquivo `.env`)

O backend lê suas configurações de um arquivo chamado `.env`. O projeto traz um **modelo**, o `.env.example`. Copie o modelo:

```bash
# macOS, Linux ou Git Bash
cp .env.example .env

# Windows PowerShell
Copy-Item .env.example .env
```

Abra o arquivo `backend/.env` num editor de texto (VS Code ou Bloco de Notas) e preencha:

| Variável | Obrigatória? | O que colocar | Exemplo |
|---|---|---|---|
| `DATABASE_URL` | ✅ Sim | A *connection string* do banco que você criou no [capítulo 2](02-pre-requisitos.md#4-um-banco-de-dados-postgresql). | `postgresql://postgres:minhasenha@localhost:5432/mdca` |
| `JWT_SECRET` | ✅ Sim | Um texto longo e aleatório, usado para "assinar" os tokens de login. **Sem ele, o backend não liga.** | (gere com o comando abaixo) |
| `PORT` | Não | Porta da API. Padrão `3000`. | `3000` |
| `JWT_EXPIRES_IN` | Não | Quanto tempo o login vale, em segundos. Padrão `28800` (8 horas). | `28800` |
| `LOGIN_RATE_LIMIT` | Não | Quantas tentativas de login por e-mail/IP dentro da janela. Padrão `5`. | `5` |
| `LOGIN_RATE_TTL` | Não | Tamanho da janela do limite de login, em milissegundos. Padrão `60000` (1 minuto). | `60000` |
| `TRUST_PROXY` | Não | Só em servidor na internet, atrás de um *proxy* (Render, Railway, Nginx): o número de proxies, normalmente `1`. No seu computador, deixe vazio. | `1` |

**Como gerar o `JWT_SECRET`** (rode no terminal, dentro de `backend`):

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('base64'))"
```

Copie o texto que aparecer e cole depois de `JWT_SECRET=`. O arquivo fica parecido com:

```ini
DATABASE_URL=postgresql://postgres:minhasenha@localhost:5432/mdca
PORT=3000
JWT_SECRET=q8Zt3k...um-texto-bem-longo...Xw==
JWT_EXPIRES_IN=28800
LOGIN_RATE_LIMIT=5
LOGIN_RATE_TTL=60000
TRUST_PROXY=
```

> ⚠️ **Segurança:**
> - O `.env` guarda senhas. Ele **já está configurado para não ir para o GitHub** (arquivo `.gitignore`). Nunca o envie por e-mail ou mensagem.
> - Use um `JWT_SECRET` diferente em cada instalação. Se ele vazar, troque: todos precisarão entrar de novo, mas ninguém conseguirá falsificar um login.

> 💡 **Por que um arquivo `.env` e não escrever direto no código?** Porque o mesmo código roda em lugares diferentes (seu computador, o servidor da MDCA, o computador de um aluno), cada um com seu banco e suas senhas. O código fica igual para todos; só o `.env` muda.

---

## Passo 4 — Criar as tabelas no banco (*migrations*)

Ainda dentro de `backend`:

```bash
npx prisma migrate deploy
npx prisma generate
```

✅ **Resultado esperado:**
- O primeiro comando lista as migrations aplicadas e termina com `All migrations have been successfully applied.`
- O segundo termina com `✔ Generated Prisma Client`.

> 💡 **O que é uma migration?** É uma "receita" que cria ou altera tabelas no banco. Elas ficam em `backend/prisma/migrations/`, numeradas por data, e são aplicadas em ordem. Assim, qualquer banco vazio chega exatamente na mesma estrutura do banco da equipe. O `prisma generate` lê o arquivo `schema.prisma` e gera o código que o backend usa para conversar com essas tabelas.

> ⚠️ Use `migrate deploy` para instalar. O comando `npx prisma migrate dev` é só para **desenvolvedores que estão criando tabelas novas**, e ele pode oferecer **apagar todos os dados** do banco (*reset*). Nunca o rode no banco usado pela MDCA.

---

## Passo 5 — Ligar o backend e conferir

```bash
npm run start:dev
```

✅ **Resultado esperado:** depois de alguns segundos, aparecem as linhas:

```
MDCA backend (NestJS) rodando em http://localhost:3000
Swagger disponível em http://localhost:3000/api/docs
```

Abra <http://localhost:3000/api/docs> no navegador. Você verá a página do **Swagger**, com a lista de todas as rotas da API (auth, usuarios, educandos, lancamentos...).

**Deixe este terminal aberto.** Se fechar, o backend desliga. Para desligar de propósito, tecle `Ctrl + C`.

> 💡 O `start:dev` fica "vigiando" o código: se você alterar e salvar um arquivo do backend, ele reinicia sozinho. Isso é ótimo nas aulas.

---

## Passo 6 — Criar a organização e o primeiro usuário

O sistema **não tem cadastro público** (por segurança, ninguém de fora consegue criar uma conta). Os usuários são criados pela **coordenação**, dentro do sistema. Mas, num banco novo, ainda não existe nenhuma coordenação. Então o primeiro usuário é criado direto no banco, **uma única vez**.

Você vai criar:
1. a **organização** (a MDCA), e
2. um **usuário com perfil `coordenador`**, ligado a ela.

### 6.1 — Gerar o *hash* da senha

O banco não guarda a senha, e sim um *hash* dela (uma versão embaralhada que não dá para "desembaralhar"). Abra **outro terminal**, entre na pasta `backend` e rode, trocando `TroqueEstaSenha123` pela senha que você quer usar (mínimo de 8 caracteres):

```bash
cd mdca/backend
node -e "console.log(require('bcrypt').hashSync('TroqueEstaSenha123', 10))"
```

✅ **Resultado esperado:** um texto começando com `$2b$10$`, por exemplo:

```
$2b$10$Vb0k1m7oI3o0b7vI9cHk1eYJ1i0wQ6sX6rN0pA1lY8kq2f8mB0r3W
```

Copie esse texto inteiro (ele é diferente a cada vez, e tudo bem).

> 💡 **Por que guardar só o hash?** Se alguém roubar uma cópia do banco, não descobre as senhas. No login, o sistema embaralha a senha digitada do mesmo jeito e compara os dois hashes.

### 6.2 — Opção A: pelo Prisma Studio (com telas, mais fácil)

O **Prisma Studio** é uma tela no navegador para ver e editar as tabelas do banco. No mesmo terminal do passo 6.1:

```bash
npx prisma studio
```

Ele abre <http://localhost:5555> no navegador. Então:

1. Clique no modelo **Organizacao** → botão **Add record**.
   - `nome`: `MDCA` (os demais campos são opcionais).
   - Clique em **Save 1 change**. Anote o `id` que aparecer (num banco novo, será `1`).
2. Volte e clique no modelo **Usuario** → **Add record**.
   - `organizacaoId` (ou o campo `organizacao`): escolha a organização criada (id `1`).
   - `nome`: o nome da pessoa da coordenação, ex.: `Coordenação MDCA`.
   - `email`: o e-mail de login, **todo em minúsculas**, ex.: `coordenacao@mdca.org.br`.
   - `senhaHash`: cole o hash do passo 6.1.
   - `perfil`: `coordenador` (exatamente assim, minúsculo e sem acento).
   - `ativo`: deixe `true`. `criadoEm`: deixe o padrão.
   - Clique em **Save 1 change**.
3. Feche o Prisma Studio com `Ctrl + C` no terminal.

### 6.2 — Opção B: por SQL

Se preferir, rode os comandos SQL abaixo no **SQL Editor** do Neon (menu lateral do painel do projeto), no **pgAdmin** (*Query Tool*) ou no `psql`. Troque o nome, o e-mail e o hash pelos seus:

```sql
-- 1) Cria a organização e mostra o id dela
INSERT INTO public.organizacao (nome) VALUES ('MDCA') RETURNING id;

-- 2) Cria o primeiro usuário (coordenação). Use o id retornado acima no lugar do 1.
INSERT INTO public.usuario (organizacao_id, nome, email, senha_hash, perfil)
VALUES (1, 'Coordenação MDCA', 'coordenacao@mdca.org.br',
        '$2b$10$COLE_AQUI_O_HASH_GERADO_NO_PASSO_6_1', 'coordenador');
```

### 6.3 — Testar o login pelo Swagger (opcional, mas recomendado)

Com o backend ligado (passo 5), em <http://localhost:3000/api/docs>:

1. Abra **POST /api/auth/login** → **Try it out**.
2. No corpo, coloque:
   ```json
   { "email": "coordenacao@mdca.org.br", "senha": "TroqueEstaSenha123" }
   ```
3. Clique em **Execute**.

✅ **Resultado esperado:** código `200` e uma resposta com `accessToken` (um texto longo) e os dados do `usuario`.

Se vier `401`, confira o e-mail (minúsculas), a senha e se o hash foi colado inteiro. Mais dicas em [Problemas comuns](05-problemas-comuns.md).

> 🔐 **Depois de entrar no sistema pela primeira vez**, a coordenação pode trocar a própria senha e criar as contas de toda a equipe pela tela **Usuários**. Não é preciso mexer no banco de novo.

---

## Passo 7 — Instalar e configurar o frontend

Abra **um novo terminal** (o do backend continua rodando) e vá para a pasta do site:

```bash
cd mdca/frontend/SistemaFinanceiro
```

Instale as dependências (escolha **um** dos dois):

```bash
pnpm install     # recomendado
# ou
npm install
```

Crie o arquivo de configuração a partir do modelo:

```bash
# macOS, Linux ou Git Bash
cp .env.example .env

# Windows PowerShell
Copy-Item .env.example .env
```

O arquivo `frontend/SistemaFinanceiro/.env` tem uma única variável:

| Variável | O que é | Valor para rodar no seu computador |
|---|---|---|
| `VITE_API_URL` | Endereço do backend que o site vai chamar. | `http://localhost:3000` |

> Se você mudou a `PORT` do backend no passo 3, use a mesma porta aqui. Se não criar o `.env`, o site usa `http://localhost:3000` automaticamente.

---

## Passo 8 — Ligar o frontend e entrar no sistema

```bash
pnpm dev
# ou
npm run dev
```

✅ **Resultado esperado:** uma mensagem do Vite com o endereço local:

```
  VITE v8.x  ready in 900 ms
  ➜  Local:   http://localhost:8443/
```

Abra <http://localhost:8443> no navegador:

1. Na tela de entrada, escolha o sistema: **FINANCEIRO** ou **GESTÃO**.
2. Digite o e-mail e a senha do usuário criado no passo 6.
3. Clique em **Entrar**.

🎉 **Pronto! O sistema está funcionando.** A coordenação pode alternar entre os módulos pelos botões **Ir para Gestão** / **Ir para Financeiro**, no canto superior direito.

Agora siga para o [Tutorial de teste](04-tutorial-de-teste.md) para conhecer e testar todas as funções.

---

## Ligando o sistema nos próximos dias

Depois da primeira instalação, para usar de novo basta abrir **dois terminais**:

```bash
# Terminal 1 — backend
cd mdca/backend
npm run start:dev

# Terminal 2 — frontend
cd mdca/frontend/SistemaFinanceiro
pnpm dev        # ou: npm run dev
```

E abrir <http://localhost:8443>.

---

## Colocando em produção (servidor da MDCA)

"Produção" é a versão que a equipe usa de verdade, num servidor sempre ligado, em vez do modo de desenvolvimento. Resumo para quem for publicar:

### Backend

```bash
cd backend
npm ci                        # instala exatamente as versões do package-lock.json
npx prisma migrate deploy     # aplica migrations novas no banco de produção
npm run build                 # gera a versão compilada em dist/
npm run start:prod            # liga a API (node dist/main)
```

- Defina as variáveis de ambiente (`DATABASE_URL`, `JWT_SECRET` e, atrás de proxy, `TRUST_PROXY=1`) no painel do serviço de hospedagem (Render, Railway, uma VPS...).
- Use um gerenciador de processos (ex.: o próprio serviço de hospedagem, ou `pm2` numa VPS) para religar a API se ela cair.
- Rode `prisma migrate deploy` **a cada atualização** do código, antes de ligar a nova versão.

### Frontend

```bash
cd frontend/SistemaFinanceiro
# o endereço público da API entra na hora do build.
# Coloque no .env:  VITE_API_URL=https://api.seu-dominio.org.br
pnpm build        # ou: npm run build
```

> ⚠️ O `VITE_API_URL` é "gravado" dentro dos arquivos no momento do build. Se o endereço da API mudar, é preciso gerar o build de novo.

- O resultado fica em `frontend/SistemaFinanceiro/dist/`: são arquivos estáticos (HTML, CSS, JS) que podem ser publicados em qualquer hospedagem de sites (Netlify, Vercel, Cloudflare Pages, Nginx...).
- O site usa rotas como `/gestao/educandos`. Configure a hospedagem para **devolver o `index.html` para qualquer endereço** (*SPA fallback*), senão recarregar uma página interna dá erro 404.
- Para conferir o build no seu computador antes de publicar: `pnpm preview`.

### Antes de abrir para a equipe

- [ ] HTTPS ativo no site e na API (cadeado no navegador).
- [ ] `JWT_SECRET` exclusivo da produção, guardado só no servidor.
- [ ] Backup automático do banco ativado (o Neon tem *point-in-time restore*).
- [ ] Primeiro usuário coordenador criado (passo 6) e senha trocada.

---

← [2. Pré-requisitos](02-pre-requisitos.md) · Próximo: [4. Tutorial de teste](04-tutorial-de-teste.md) →
