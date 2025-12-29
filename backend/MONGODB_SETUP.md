# Guia de Configuração do MongoDB

Este guia explica como conectar o backend ao MongoDB, seja usando uma instalação local ou MongoDB Atlas (cloud).

## Pré-requisitos

- Node.js instalado
- MongoDB instalado localmente OU conta no MongoDB Atlas

---

## Opção 1: MongoDB Local

### Passo 1: Instalar MongoDB Localmente

#### Windows:
1. Baixe o MongoDB Community Server: https://www.mongodb.com/try/download/community
2. Execute o instalador e siga as instruções
3. O MongoDB será instalado em `C:\Program Files\MongoDB\Server\[versão]\bin`

#### macOS:
```bash
brew tap mongodb/brew
brew install mongodb-community
brew services start mongodb-community
```

#### Linux (Ubuntu/Debian):
```bash
sudo apt-get update
sudo apt-get install -y mongodb
sudo systemctl start mongodb
sudo systemctl enable mongodb
```

### Passo 2: Verificar se o MongoDB está rodando

```bash
# Windows
net start MongoDB

# macOS/Linux
sudo systemctl status mongodb
# ou
brew services list
```

### Passo 3: Configurar o arquivo .env

1. Na pasta `backend`, crie um arquivo `.env` (copie do `.env.example`):
```bash
cd backend
cp .env.example .env
```

2. Edite o arquivo `.env`:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/calendar-app
NODE_ENV=development
```

### Passo 4: Iniciar o backend

```bash
cd backend
npm install
npm run dev
```

Você deve ver a mensagem: `MongoDB connected successfully`

---

## Opção 2: MongoDB Atlas (Cloud - Recomendado)

### Passo 1: Criar conta no MongoDB Atlas

1. Acesse: https://www.mongodb.com/cloud/atlas/register
2. Crie uma conta gratuita (M0 - Free Tier)

### Passo 2: Criar um Cluster

1. Após fazer login, clique em "Build a Database"
2. Escolha o plano **FREE (M0)**
3. Selecione uma região próxima (ex: AWS / São Paulo)
4. Clique em "Create"

### Passo 3: Configurar Acesso

1. **Database Access (Acesso ao Banco):**
   - Vá em "Database Access" no menu lateral
   - Clique em "Add New Database User"
   - Escolha "Password" como método de autenticação
   - Crie um usuário e senha (anote essas credenciais!)
   - Role: "Atlas admin" ou "Read and write to any database"
   - Clique em "Add User"

2. **Network Access (Acesso de Rede):**
   - Vá em "Network Access" no menu lateral
   - Clique em "Add IP Address"
   - Para desenvolvimento, clique em "Allow Access from Anywhere" (0.0.0.0/0)
   - **Atenção:** Em produção, use IPs específicos
   - Clique em "Confirm"

### Passo 4: Obter a String de Conexão

1. Vá em "Database" no menu lateral
2. Clique em "Connect" no seu cluster
3. Escolha "Connect your application"
4. Selecione "Node.js" e a versão mais recente
5. Copie a string de conexão (algo como):
   ```
   mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```

### Passo 5: Configurar o arquivo .env

1. Na pasta `backend`, crie um arquivo `.env`:
```bash
cd backend
cp .env.example .env
```

2. Edite o arquivo `.env` e substitua a string de conexão:
```env
PORT=5000
MONGODB_URI=mongodb+srv://seu-usuario:sua-senha@cluster0.xxxxx.mongodb.net/calendar-app?retryWrites=true&w=majority
NODE_ENV=development
```

**Importante:** 
- Substitua `<username>` pelo usuário criado no passo 3
- Substitua `<password>` pela senha criada no passo 3
- Substitua `cluster0.xxxxx.mongodb.net` pela URL do seu cluster
- Adicione o nome do banco (`calendar-app`) antes do `?`

### Passo 6: Iniciar o backend

```bash
cd backend
npm install
npm run dev
```

Você deve ver a mensagem: `MongoDB connected successfully`

---

## Solução de Problemas

### Erro: "MongoServerError: Authentication failed"
- Verifique se o usuário e senha estão corretos no `.env`
- Certifique-se de que o usuário tem permissões adequadas

### Erro: "MongoNetworkError: connect ECONNREFUSED"
- Verifique se o MongoDB está rodando (local)
- Verifique se o IP está liberado no MongoDB Atlas
- Verifique se a string de conexão está correta

### Erro: "MongoServerError: IP not whitelisted"
- Adicione seu IP atual no MongoDB Atlas > Network Access
- Ou use temporariamente "Allow Access from Anywhere" (0.0.0.0/0)

### Erro: "MongooseError: The `uri` parameter to `openUri()` must be a string"
- Verifique se a variável `MONGODB_URI` está definida no arquivo `.env`
- Certifique-se de que o arquivo `.env` está na pasta `backend`

---

## Verificar Conexão

Após iniciar o servidor, você deve ver:

```
MongoDB connected successfully
Database: calendar-app
Host: localhost:27017 (ou o host do Atlas)
Server running on http://localhost:5000
```

Para testar a API:
```bash
curl http://localhost:5000/api/health
```

Deve retornar:
```json
{"status":"OK","message":"Calendar API is running"}
```

---

## Próximos Passos

Após conectar ao MongoDB:
1. O backend criará automaticamente o banco de dados `calendar-app`
2. As coleções serão criadas automaticamente quando você criar o primeiro evento

---

