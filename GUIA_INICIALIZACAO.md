# Guia de Inicialização - Frontend e Backend

## Pré-requisitos

Antes de começar, certifique-se de ter instalado:

- **Node.js** (versão 18 ou superior)
- **npm** (geralmente vem com Node.js)
- **MongoDB** (local ou MongoDB Atlas)

Para verificar se estão instalados:
```bash
node --version
npm --version
mongod --version  # Se tiver MongoDB local
```

---

##  PASSO 1: Configurar o Backend

### 1.1. Navegar para a pasta do backend

```bash
cd backend
```

### 1.2. Instalar dependências

```bash
npm install
```

Isso instalará todas as dependências listadas no `package.json`:
- express
- mongoose
- cors
- dotenv
- TypeScript e tipos

### 1.3. Criar arquivo `.env`

Crie um arquivo chamado `.env` na pasta `backend` com o seguinte conteúdo:

**Para MongoDB Local:**
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/calendar-app
NODE_ENV=development
```

**Para MongoDB Atlas (Cloud):**
```env
PORT=5000
MONGODB_URI=mongodb+srv://usuario:senha@cluster.mongodb.net/calendar-app?retryWrites=true&w=majority
NODE_ENV=development
```

>  **Nota:** Para instruções detalhadas sobre configuração do MongoDB, veja: [MONGODB_SETUP.md](backend/MONGODB_SETUP.md)

### 1.4. Iniciar o servidor backend

```bash
npm run dev
```

**O que acontece:**
- O servidor inicia na porta 5000
- Conecta ao MongoDB
- Hot-reload ativado (reinicia automaticamente ao salvar arquivos)

**Saída esperada:**
```
 Server running on http://localhost:5000
Connected to MongoDB
```

**Para parar o servidor:** Pressione `Ctrl + C` no terminal

---

##  PASSO 2: Configurar o Frontend

### 2.1. Abrir um NOVO terminal

**IMPORTANTE:** Deixe o backend rodando e abra um **novo terminal** para o frontend.

### 2.2. Navegar para a pasta do frontend

```bash
cd frontend
```

### 2.3. Instalar dependências

```bash
npm install
```

Isso instalará:
- react
- react-dom
- axios
- tailwindcss
- vite
- TypeScript e tipos

### 2.4. Iniciar o servidor de desenvolvimento

```bash
npm run dev
```

**O que acontece:**
- Vite inicia o servidor de desenvolvimento
- Compila o código TypeScript/React
- Hot Module Replacement (HMR) ativado

**Saída esperada:**
```
  VITE v6.4.1  ready in XXX ms

  ➜  Local:   http://localhost:5173/
  ➜  Network:  use --host to expose
```

> **Nota:** A porta pode variar (geralmente 5173 ou 3000). O Vite mostrará a URL correta.

**Para parar o servidor:** Pressione `Ctrl + C` no terminal

---

##  PASSO 3: Verificar se está funcionando

### 3.1. Backend

Abra no navegador ou use curl:
```
http://localhost:5000/api/health
```

**Resposta esperada:**
```json
{
  "status": "OK",
  "message": "Calendar API is running"
}
```

### 3.2. Frontend

Abra no navegador:
```
http://localhost:5173
```

Você deve ver:
- Calendário renderizado
- Botão "Adicionar Evento"
- Interface funcionando

### 3.3. Testar integração

1. Clique em "Adicionar Evento"
2. Preencha o formulário
3. Salve o evento
4. Verifique se aparece no calendário

Se funcionar, está tudo configurado! 🎉

---

## Inicialização Rápida (Resumo)

### Terminal 1 - Backend:
```bash
cd backend
npm install
# Criar .env com MONGODB_URI
npm run dev
```

### Terminal 2 - Frontend:
```bash
cd frontend
npm install
npm run dev
```

---

## Solução de Problemas Comuns

### Erro: "Cannot find module"
**Solução:** Execute `npm install` novamente na pasta correspondente

### Erro: "Port 5000 already in use"
**Solução:** 
- Feche outros processos usando a porta 5000
- Ou altere a porta no `.env`: `PORT=5001`

### Erro: "MongoDB connection failed"
**Solução:**
- Verifique se o MongoDB está rodando (se for local)
- Verifique a string de conexão no `.env`
- Veja [MONGODB_SETUP.md](backend/MONGODB_SETUP.md) para mais detalhes

### Erro: "Network Error" no frontend
**Solução:**
- Verifique se o backend está rodando na porta 5000
- Verifique o console do navegador para mais detalhes
- O frontend está configurado para usar `/api` que é proxyado para `http://localhost:5000`

### Frontend não conecta com backend
**Solução:**
- Verifique se ambos estão rodando
- Backend deve estar em `http://localhost:5000`
- Frontend usa proxy automático via Vite (configurado em `vite.config.ts`)

---

##  Scripts Disponíveis

### Backend (`backend/package.json`):
- `npm run dev` - Inicia servidor em modo desenvolvimento (hot-reload)
- `npm run build` - Compila TypeScript para JavaScript
- `npm start` - Inicia servidor em modo produção (requer build antes)

### Frontend (`frontend/package.json`):
- `npm run dev` - Inicia servidor de desenvolvimento (Vite)
- `npm run build` - Compila para produção
- `npm run preview` - Preview da build de produção

---

## URLs e Portas

| Serviço | URL | Porta |
|---------|-----|-------|
| Backend API | http://localhost:5000 | 5000 |
| Frontend | http://localhost:5173 | 5173 (ou outra) |
| API Health Check | http://localhost:5000/api/health | - |
| API Events | http://localhost:5000/api/events | - |

---



---



## Documentação Adicional

- [README.md](README.md) - Visão geral do projeto
- [MONGODB_SETUP.md](backend/MONGODB_SETUP.md) - Guia completo de setup do MongoDB

---



