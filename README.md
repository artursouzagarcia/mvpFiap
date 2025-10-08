<div align="center">

# synapseAI

Chat inteligente com memória de longo prazo e recuperação de contexto leve em um monorepo JavaScript.

Frontend (React + Vite + MUI) + Backend (Node.js + Express + sql.js) + Integração OpenAI.

</div>

## 📌 Visão Geral

O synapseAI é um MVP de um assistente conversacional capaz de reter informações pessoais do usuário ("memórias") e reutilizá‑las como contexto em respostas subsequentes. Ele combina:

-   Persistência local em SQLite (via `sql.js`, rodando em memória e persistindo em arquivo)
-   Recuperação de contexto por similaridade de embeddings + histórico recente
-   Criação automática de memórias usando uma heurística simples por palavra‑chave
-   Personalização por "personalidade" definida pelo usuário
-   Suporte a streaming de respostas do modelo

Quando a variável `OPENAI_API_KEY` não está configurada, o sistema funciona em modo degradado com respostas placeholder e embeddings de zeros (permite desenvolvimento offline).

---

## 🗂 Estrutura do Monorepo

```
.
├── package.json                # Workspaces root
├── backend/
│   ├── package.json
│   ├── data/app.sqlite         # Banco persistido (gerado em runtime)
│   └── src/
│       ├── index.js            # Bootstrap Express
│       ├── db.js               # Inicialização + persistência sql.js
│       ├── middleware/auth.js  # JWT auth middleware
│       ├── services/
│       │   ├── openai.js       # Chat + Embeddings + Streaming
│       │   └── memory.js       # Recuperação vetorial + heurística de memórias
│       └── routes/
│           ├── auth.js         # /api/auth (login/registro)
│           ├── chat.js         # /api/chat (mensagens, streaming, histórico)
│           ├── user.js         # /api/user (perfil, personalidade)
│           └── memory.js       # /api/memory (listar / remover memórias)
└── frontend/
    ├── package.json
    ├── index.html
    └── src/
        ├── main.jsx
        └── pages/ (App, Login, Register, Chat, Profile, Memory)
```

---

## ⚙️ Tecnologias Principais

Backend:

-   Node.js + Express
-   `sql.js` (SQLite em WebAssembly, persistido em arquivo)
-   Autenticação: `jsonwebtoken` + `bcryptjs`
-   Validação: `zod`
-   Integração IA: `openai` (chat + embeddings)
-   Env: `dotenv`

Frontend:

-   React 18
-   Vite
-   React Router DOM
-   Material UI (MUI) + Emotion

Monorepo:

-   Workspaces npm
-   Scripts paralelos com `npm-run-all`

---

## 🔐 Autenticação & Autorização

-   Registro e login retornam um JWT válido por 7 dias.
-   Middleware `auth` exige header `Authorization: Bearer <token>`.
-   Token inclui `id` e `name` do usuário. Segredo definido por `JWT_SECRET` (fallback `devsecret` em dev).

---

## 🧠 Memória & Recuperação de Contexto

1. Cada nova mensagem do usuário recebe um embedding (modelo `text-embedding-3-small`).
2. Histórico recente de mensagens + memórias são ranqueados por similaridade cosseno.
3. As top N (configurado: 6) peças são injetadas no prompt system como "Memórias relevantes".
4. Heurística de armazenamento automático: se a mensagem contém termos como `gosto`, `prefiro`, `meu nome`, `aniversário`, `objetivo`, ela vira uma memória persistida.
5. Memórias e mensagens guardam o embedding em JSON (array).

Fallback offline: sem chave OpenAI, embeddings = vetor zero (1536) e respostas = texto fixo.

---

## 🗃 Modelo de Dados (Resumido)

Tabela `users`:

-   id, name, email (único), password_hash, personality_json, created_at

Tabela `conversation_messages`:

-   id, user_id, role(user|assistant|system), content, embedding_json, created_at

Tabela `memory_items`:

-   id, user_id, content, embedding_json, tags, importance (float), created_at

Persistência: a cada operação de escrita (`run`) o banco é exportado novamente para `backend/data/app.sqlite`.

---

## 🔌 Endpoints REST

Base URL: `http://localhost:3001/api`

Saúde:

-   GET `/health` → `{ status: "ok" }`

Auth (`/auth`):

-   POST `/register`  
    Body: `{ name, email, password, personality? }`  
    Resposta: `{ token }`
-   POST `/login`  
    Body: `{ email, password }`  
    Resposta: `{ token }`

Usuário (`/user`):

-   GET `/me` (auth) → dados do usuário + personality
-   PUT `/personality` (auth) Body: `{ personality }` → `{ ok: true }`
-   PUT `/me` (auth) Body: `{ name, personality }` → usuário atualizado

Chat (`/chat`):

-   GET `/history` (auth) → lista de mensagens (ordenado ASC)
-   POST `/message` (auth) Body: `{ message }` → `{ reply }`
-   POST `/message/stream` (auth) Body: `{ message }` → resposta chunked (text/plain)
-   DELETE `/history` (auth) → `{ ok: true }`
-   DELETE `/message/:id` (auth) → `{ ok: true }` ou 404

Memória (`/memory`):

-   GET `/` (auth) → lista de memórias
-   DELETE `/:id` (auth) → `{ ok: true }`

Notas:

-   Todas as rotas (exceto /auth e /health) exigem JWT.
-   Retornos de erro seguem formato `{ error: string }`.

---

## 🚀 Execução Local

Pré-requisitos: Node.js 18+.

1. Instale dependências (root executa workspaces):

```
npm install
```

2. Crie `backend/.env`:

```
OPENAI_API_KEY=CHAVE_AQUI
JWT_SECRET=umseguro
PORT=3001
```

3. Suba frontend + backend em paralelo:

```
npm run dev
```

4. Acesse:

-   Frontend: http://localhost:5173
-   Backend: http://localhost:3001/api/health

Sem `OPENAI_API_KEY`: o fluxo de login/chat funciona, mas as respostas virão em modo offline.

Build (gera apenas frontend, backend não possui build dedicado):

```
npm run build
```

Preview apenas do frontend (após build):

```
cd frontend
npm run preview
```

---

## 🧪 Testes / Qualidade

Este MVP ainda não inclui testes automatizados. Sugestões:

-   Unitários para `memory.js` (similaridade + heurística)
-   Integração para fluxo auth -> chat -> memória
-   Mock de OpenAI para cenários determinísticos

Lint/format: não configurado (pode-se adicionar ESLint + Prettier futuramente).

---

## 🧵 Streaming de Respostas

`POST /api/chat/message/stream` devolve chunks conforme o modelo gera conteúdo. O cliente deve consumir como texto incremental. Cabeçalhos usados: `Transfer-Encoding: chunked` e `Content-Type: text/plain; charset=utf-8`.

---

## 🔒 Segurança (Status Atual & Gaps)

Implementado:

-   Hash de senha (`bcryptjs`)
-   JWT com expiração de 7 dias
-   Sanitização básica via validação zod no registro

Pontos a melhorar:

-   Rate limiting (ex: `express-rate-limit`)
-   Rotação de segredo JWT / refresh tokens
-   Melhoria de política de CORS conforme ambientes
-   Hardening de prompts e filtragem de conteúdo

---

## 🧩 Possíveis Evoluções

-   Substituir heurística de memórias por classificação assistida pelo modelo
-   Normalizar embeddings (para melhorar cosseno)
-   Indexação vetorial dedicada (FAISS / sqlite-vss / pgvector)
-   Paginação de histórico e memórias
-   Painel de auditoria de memórias (editar / marcar relevância)
-   Suporte multi-agente ou diferentes "perfis" de assistente
-   Exportação / importação de dados do usuário (LGPD)
-   Testes automatizados e CI
-   Modo multi-tenant / escalável em container

---

## ❓ FAQ Rápido

1. "Posso rodar sem chave OpenAI?"  
   Sim: respostas placeholder e embeddings zero.
2. "Como limpar tudo?"  
   Apague `backend/data/app.sqlite` e reinicie.
3. "Posso trocar o modelo?"  
   Ajuste em `services/openai.js` (nome do modelo chat/embeddings).

---

## 📄 Licença

Uso educacional / experimental. Adapte conforme sua necessidade antes de produção.

---

## 🗺 Resumo Rápido

| Área            | Descrição                                                 |
| --------------- | --------------------------------------------------------- |
| Memória         | Similaridade cosseno + embeddings + heurística de captura |
| Storage         | SQLite via `sql.js` persistido em arquivo                 |
| Auth            | JWT + bcrypt                                              |
| IA              | OpenAI Chat + Embeddings + Streaming                      |
| Frontend        | React + MUI + Router                                      |
| Deploy (futuro) | Containerize + volume para `data/`                        |

---

Contribuições e melhorias são bem-vindas! ✨
