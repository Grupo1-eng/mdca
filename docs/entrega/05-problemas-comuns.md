# 5. Problemas comuns

Deu erro? Calma: erro faz parte da programação, e a mensagem quase sempre diz o que está errado. Procure abaixo a mensagem (ou parte dela) que apareceu para você.

← [4. Tutorial de teste](04-tutorial-de-teste.md) · Próximo: [6. Aprendendo com o projeto](06-aprendendo-com-o-projeto.md) →

---

## Como ler uma mensagem de erro

1. **Leia de baixo para cima** e procure a primeira linha que fala de um arquivo do projeto (`src/...`) ou uma frase em português.
2. **Copie a frase principal** e procure nesta página (`Ctrl + F`).
3. Se não encontrar, pesquise a frase na internet: quase sempre alguém já teve o mesmo problema.

> 💡 Programadores experientes também erram o tempo todo. A diferença é que eles aprenderam a **ler** o erro com calma, em vez de se assustar com ele.

---

## Instalação

### `'node' não é reconhecido como um comando` / `command not found: node`

O Node.js não está instalado, ou o terminal foi aberto antes da instalação. **Feche e abra o terminal** de novo. Se continuar, reinstale o Node.js ([capítulo 2](02-pre-requisitos.md#2-nodejs--para-rodar-o-backend-e-o-frontend)) e reinicie o computador.

### `'pnpm' não é reconhecido` / `command not found: pnpm`

Rode `corepack enable` (como administrador no Windows) ou use `npm install` / `npm run dev` no lugar dos comandos `pnpm`.

### `npm error` durante o `npm install`

- Confira a internet.
- Confira a versão do Node (`node --version`): use a 22 ou a 24.
- Apague a pasta `node_modules` e rode `npm install` de novo.
- Avisos amarelos `npm warn` (inclusive os de `allow-scripts`) **não** são erro.

### Erro com `bcrypt` (ex.: `Cannot find module ... bcrypt_lib.node`)

O bcrypt tem uma parte compilada para cada sistema. Dentro de `backend`, rode:

```bash
npm rebuild bcrypt
```

Se o seu npm bloquear scripts de instalação, autorize o bcrypt e o prisma: `npm approve-scripts bcrypt prisma` e rode `npm install` de novo.

### `Cannot find module 'exceljs'` (ou outro módulo) ao rodar o backend ou os testes

Alguém adicionou uma biblioteca nova e o seu `node_modules` está desatualizado. Rode `npm install` na pasta `backend` (ou `pnpm install` no frontend). **Sempre faça isso depois de um `git pull`.**

---

## Backend

### `JWT_SECRET não definido. Configure a variável no .env antes de iniciar a aplicação.`

O arquivo `backend/.env` não existe, está em outra pasta ou está sem o `JWT_SECRET`. Veja o [capítulo 3, passo 3](03-instalacao-e-configuracao.md#passo-3--configurar-o-backend-arquivo-env).

> 💡 Isso é proposital: sem uma chave secreta, qualquer pessoa conseguiria falsificar logins. O sistema prefere não ligar a ligar inseguro.

### `Environment variable not found: DATABASE_URL`

Falta a `DATABASE_URL` no `backend/.env`. Confira também se você está rodando o comando **dentro** da pasta `backend`.

### `Can't reach database server at ...` / `P1001`

O backend não consegue falar com o banco:

- **Neon:** confira a internet e se a connection string termina com `?sslmode=require`. Se o projeto ficou parado, espere alguns segundos e tente de novo (o banco "acorda").
- **Local:** o PostgreSQL está ligado? No Windows, procure "Serviços" e veja se o serviço `postgresql` está *Em execução*. Confira usuário, senha, porta (`5432`) e o nome do banco.

### `Authentication failed against database server` / `P1000`

Usuário ou senha da `DATABASE_URL` errados. Se a senha tiver caracteres especiais (`@`, `#`, `/`, `:`), eles precisam ser codificados: `@` vira `%40`, `#` vira `%23`, `/` vira `%2F`, `:` vira `%3A`.

### `Error: listen EADDRINUSE: address already in use :::3000`

Já tem um programa usando a porta 3000 (provavelmente outro backend esquecido aberto). Feche o outro terminal, ou mude a `PORT` no `.env` (e o `VITE_API_URL` do frontend junto).

### `The table ... does not exist` / `P2021`

As tabelas não foram criadas. Rode `npx prisma migrate deploy` dentro de `backend`.

### `Erro interno ao acessar o banco de dados`

Mensagem genérica de problema no banco. Olhe o terminal do backend: o erro detalhado aparece lá. Se acontecer logo na primeira tela usando Neon, espere alguns segundos e tente de novo.

### `migrate dev` perguntou se quero resetar o banco

Responda **não** (`N`). Para instalar e atualizar, use `npx prisma migrate deploy`. Veja o [capítulo 3, passo 4](03-instalacao-e-configuracao.md#passo-4--criar-as-tabelas-no-banco-migrations).

---

## Login

### "E-mail ou senha inválidos" / `401` mesmo com a senha certa

- O e-mail precisa ser digitado **igualzinho** ao cadastrado (use sempre minúsculas).
- O usuário pode estar **inativo**: veja em Usuários (ou no Prisma Studio, campo `ativo`).
- Se você criou o primeiro usuário à mão, o `senhaHash` precisa ser o hash **inteiro** (começa com `$2b$10$`), gerado com a mesma senha que você está digitando. Gere de novo ([capítulo 3, passo 6.1](03-instalacao-e-configuracao.md#61--gerar-o-hash-da-senha)) e substitua.

### `429 Too Many Requests` / muitas tentativas

Mais de 5 tentativas em 1 minuto para o mesmo e-mail. Espere 1 minuto.

### Entro, mas sou mandado para o outro módulo

É o comportamento esperado: o perfil não tem acesso ao módulo escolhido. Ex.: educador escolhendo FINANCEIRO vai para a Gestão. Veja a tabela de perfis no [capítulo 1](01-conhecendo-o-projeto.md#14-perfis-de-acesso).

### Fui deslogado sozinho

O login vale por 8 horas (`JWT_EXPIRES_IN`). Também acontece se a coordenação inativar o seu usuário.

---

## Frontend

### A tela de login aparece, mas ao entrar dá "Failed to fetch" / erro de rede

O site não está conseguindo falar com o backend:

1. O backend está ligado? Veja o terminal dele e abra <http://localhost:3000/api/docs>.
2. O `VITE_API_URL` em `frontend/SistemaFinanceiro/.env` aponta para a porta certa?
3. Mudou o `.env` do frontend? **Pare** (`Ctrl + C`) e ligue de novo o `pnpm dev`: o Vite só lê o `.env` ao iniciar.

### `Port 8443 is already in use`

O frontend já está rodando em outro terminal. Feche o outro, ou escolha outra porta:

```bash
# macOS, Linux ou Git Bash
PORT=5173 pnpm dev

# Windows PowerShell
$env:PORT=5173; pnpm dev
```

### Abri pelo celular/outro computador e não funciona

O endereço `localhost` significa "este computador". Em outro aparelho da mesma rede, use o IP do computador que roda o sistema (ex.: `http://192.168.0.10:8443`) **e** coloque esse IP também no `VITE_API_URL` (ex.: `http://192.168.0.10:3000`). Pode ser preciso liberar as portas no firewall.

### Recarregar uma página interna (ex.: `/gestao/educandos`) dá 404 no servidor de produção

Falta configurar a hospedagem para devolver o `index.html` em qualquer endereço. Veja o [capítulo 3, produção](03-instalacao-e-configuracao.md#frontend).

### Enviar comprovante no Financeiro dá erro

Limitação conhecida: o backend ainda não tem a rota de anexos. Veja [Limitações conhecidas](04-tutorial-de-teste.md#limitações-conhecidas).

---

## Testes automáticos

### Os testes do backend falham com `Cannot find module`

Rode `npm install` em `backend` e tente de novo (veja acima).

### Os testes passam no meu computador e falham no do colega

Confiram se os dois estão na mesma versão do código (`git pull`), com as dependências atualizadas (`npm install` / `pnpm install`) e com a mesma versão principal do Node.

---

## Ainda com problema?

Anote:

1. O passo do manual em que você estava.
2. O comando que rodou.
3. A mensagem de erro completa (copie o texto, não só um print).
4. As versões: `node --version`, `npm --version`, sistema operacional.

E fale com a equipe de desenvolvimento.

---

← [4. Tutorial de teste](04-tutorial-de-teste.md) · Próximo: [6. Aprendendo com o projeto](06-aprendendo-com-o-projeto.md) →
