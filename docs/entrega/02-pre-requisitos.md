# 2. Pré-requisitos

Aqui você instala os programas de que o sistema precisa para funcionar. Cada um só precisa ser instalado **uma vez** por computador.

← [1. Conhecendo o projeto](01-conhecendo-o-projeto.md) · Próximo: [3. Instalação e configuração](03-instalacao-e-configuracao.md) →

---

## 2.1 Computador necessário

| Item | Mínimo | Recomendado |
|---|---|---|
| Sistema operacional | Windows 10, macOS 12 ou Linux (Ubuntu 22.04 ou parecido) | Windows 11 / macOS / Linux atualizados |
| Memória (RAM) | 4 GB | 8 GB ou mais |
| Espaço em disco livre | 2 GB | 5 GB |
| Internet | Necessária para instalar, e para usar o banco Neon (na nuvem) | — |
| Navegador | Chrome, Edge ou Firefox atualizados | Chrome ou Edge |

---

## 2.2 O terminal (a "tela preta")

Muitos passos deste manual são **comandos** digitados num programa chamado **terminal**. É só um jeito de conversar com o computador por texto, em vez de clicar.

| Sistema | Como abrir o terminal |
|---|---|
| Windows | Tecle `Windows`, digite **PowerShell** ou **Terminal** e abra. (Se instalar o Git, também pode usar o **Git Bash**.) |
| macOS | Tecle `Cmd + Espaço`, digite **Terminal** e abra. |
| Linux | `Ctrl + Alt + T`. |

Como usar:

1. Digite (ou copie e cole) o comando.
2. Tecle `Enter`.
3. Espere terminar: o terminal volta a mostrar o cursor piscando quando acabou.

> 💡 **Comandos que você vai ver muito:**
> - `cd nome-da-pasta` → entra numa pasta ("*change directory*"). `cd ..` volta uma pasta.
> - `ls` (ou `dir` no Windows) → lista o que tem na pasta atual.
> - Para **parar** um programa que está rodando no terminal (como o servidor), tecle `Ctrl + C`.

> ⚠️ Nos blocos de código deste manual, linhas que começam com `#` são **comentários**: explicações para você ler, não precisam ser digitadas.

---

## 2.3 Programas para instalar

### 1) Git — para baixar o código

O **Git** guarda o histórico de todas as versões do código, e é com ele que você baixa o projeto do GitHub.

- **Download:** <https://git-scm.com/downloads>
- No Windows, pode aceitar todas as opções padrão do instalador.

Confira se deu certo (feche e abra o terminal depois de instalar):

```bash
git --version
```

✅ **Resultado esperado:** algo como `git version 2.47.0` (o número pode ser outro).

---

### 2) Node.js — para rodar o backend e o frontend

O **Node.js** executa os programas em JavaScript/TypeScript. Junto com ele vem o **npm**, que baixa as bibliotecas (dependências) do projeto.

- **Versão recomendada:** **Node.js 22 LTS** (é a versão definida no projeto, em `frontend/SistemaFinanceiro/.mise.toml`). O Node 24 também funciona.
- **Download:** <https://nodejs.org/> → escolha a versão **LTS**.
- No Windows, aceite as opções padrão. Se o instalador perguntar sobre "Tools for Native Modules", pode deixar desmarcado.

Confira:

```bash
node --version
npm --version
```

✅ **Resultado esperado:** `v22.x.x` (ou `v24.x.x`) e um número de versão do npm (`10.x` ou `11.x`).

> 💡 **O que é LTS?** *Long Term Support*: versão com suporte por mais tempo, a mais estável. Para um sistema em uso, é sempre a melhor escolha.

---

### 3) pnpm — gerenciador de pacotes do frontend (recomendado)

O frontend foi configurado para usar o **pnpm** (versão 10), que é parecido com o npm, porém mais rápido. Ele já vem "embutido" no Node; basta ativar:

```bash
corepack enable
pnpm --version
```

✅ **Resultado esperado:** um número como `10.x.x`.

Se `corepack enable` der erro de permissão:
- **Windows:** abra o PowerShell como **Administrador** (botão direito → "Executar como administrador") e rode de novo.
- **macOS/Linux:** use `sudo corepack enable`.
- Alternativa: `npm install -g pnpm@10`.

> Se preferir não usar o pnpm, o frontend também instala com `npm install`. O manual mostra os dois jeitos.

---

### 4) Um banco de dados PostgreSQL

O sistema precisa de um banco **PostgreSQL** (versão 15 ou mais nova). Escolha **uma** das opções:

| Opção | Indicada para | Vantagens | Cuidados |
|---|---|---|---|
| **A) Neon (nuvem)** | Uso real pela MDCA e para quem não quer instalar nada | Grátis no plano inicial, sem instalação, acessível de qualquer computador, faz backup | Precisa de internet. Depois de um tempo parado, o banco "dorme" e a primeira requisição demora alguns segundos. |
| **B) PostgreSQL local** | Aulas e testes, cada aluno com seu banco | Funciona sem internet; cada um pode bagunçar o seu sem afetar ninguém | Precisa instalar; os dados ficam só naquele computador. |

#### Opção A — Neon

1. Acesse <https://neon.tech> e crie uma conta (pode entrar com a conta do Google ou do GitHub).
2. Clique em **Create project**. Dê um nome (ex.: `mdca`), escolha a região mais próxima (ex.: *São Paulo* ou *US East*) e a versão do PostgreSQL mais recente.
3. No painel do projeto, clique em **Connect** e copie a **connection string**. Ela é parecida com:

   ```
   postgresql://usuario:senha@ep-algo-123456.sa-east-1.aws.neon.tech/neondb?sslmode=require
   ```

4. Guarde esse texto num lugar seguro: ele é a "chave" do banco e será usado no [capítulo 3](03-instalacao-e-configuracao.md).

> ⚠️ **Nunca compartilhe a connection string** (em grupos, prints ou no GitHub). Quem tem esse texto consegue ler e apagar todos os dados.

#### Opção B — PostgreSQL local

1. Baixe em <https://www.postgresql.org/download/> e instale.
2. Durante a instalação, anote a **senha** que você definir para o usuário `postgres`, e mantenha a porta padrão **5432**.
3. Depois de instalado, crie um banco chamado `mdca`. Pelo programa **pgAdmin** (vem junto): botão direito em *Databases* → *Create* → *Database...* → nome `mdca`. Ou pelo terminal:

   ```bash
   psql -U postgres -c "CREATE DATABASE mdca;"
   ```

4. Sua connection string será:

   ```
   postgresql://postgres:SUA_SENHA@localhost:5432/mdca
   ```

> 💡 **Tem Docker?** Dá para subir um PostgreSQL com um comando só:
> ```bash
> docker run -d --name mdca-postgres -e POSTGRES_USER=mdca -e POSTGRES_PASSWORD=mdca -e POSTGRES_DB=mdca -p 5432:5432 postgres:16
> ```
> Connection string: `postgresql://mdca:mdca@localhost:5432/mdca`

---

### 5) Editor de código (opcional, recomendado para as aulas)

Para ler e alterar o código, recomendamos o **Visual Studio Code**:

- **Download:** <https://code.visualstudio.com/>
- Extensões úteis (aba *Extensions*, à esquerda): **Prisma**, **ESLint**, **Tailwind CSS IntelliSense** e **Portuguese (Brazil) Language Pack**.

> 💡 No VS Code dá para abrir um terminal dentro do próprio editor: menu **Terminal → New Terminal** (ou ``Ctrl + ` ``).

---

## 2.4 Lista de conferência

Antes de seguir, confirme:

- [ ] `git --version` mostra uma versão.
- [ ] `node --version` mostra `v22` (ou `v24`).
- [ ] `npm --version` mostra uma versão.
- [ ] `pnpm --version` mostra `10.x` (ou você vai usar o npm no frontend).
- [ ] Você tem a **connection string** de um banco PostgreSQL (Neon ou local).

Tudo certo? Vamos instalar o sistema!

---

← [1. Conhecendo o projeto](01-conhecendo-o-projeto.md) · Próximo: [3. Instalação e configuração](03-instalacao-e-configuracao.md) →
