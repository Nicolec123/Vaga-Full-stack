# Full Stack Calendar Challenge

Uma aplicação completa de calendário para gestão de eventos, desenvolvida com React, TypeScript, Node.js e MongoDB.

## Tecnologias

### Frontend
- React 18 com Vite
- TypeScript
- TailwindCSS
- Axios para requisições HTTP

### Backend
- Node.js com Express
- TypeScript
- MongoDB com Mongoose
- Validação de dados

## Funcionalidades

- Visualização mensal do calendário
- Navegação entre meses
- Criação de eventos com modal
- Clique no dia para criar evento naquela data
- Marcação visual dos eventos no calendário
- Visualização de detalhes do evento
- Edição de eventos
- Exclusão de eventos
- Tratamento de erros da API
- Interface moderna e responsiva

## Instalação e Execução

### Pré-requisitos
- Node.js (v18 ou superior)
- MongoDB (local ou MongoDB Atlas)

**Para instruções detalhadas de configuração do MongoDB, veja: [MONGODB_SETUP.md](backend/MONGODB_SETUP.md)**

### Backend

1. Navegue até a pasta do backend:
```bash
cd backend
```

2. Instale as dependências:
```bash
npm install
```

3. Crie um arquivo `.env` na pasta `backend`:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/calendar-app
NODE_ENV=development
```

4. Inicie o servidor:
```bash
npm run dev
```

O backend estará rodando em `http://localhost:5000`

### Frontend

1. Navegue até a pasta do frontend:
```bash
cd frontend
```

2. Instale as dependências:
```bash
npm install
```

3. Inicie o servidor de desenvolvimento:
```bash
npm run dev
```

O frontend estará rodando em `http://localhost:3000`



## API Endpoints

- `GET /api/events` - Lista todos os eventos
- `GET /api/events/:id` - Busca evento por ID
- `POST /api/events` - Cria um novo evento
- `PUT /api/events/:id` - Atualiza um evento
- `DELETE /api/events/:id` - Remove um evento

## Validações

O backend valida:
- Título (obrigatório, 1-100 caracteres)
- Descrição (obrigatório, até 500 caracteres)
- Cor do tema (deve ser uma das opções válidas)
- Data (formato YYYY-MM-DD)
- Hora (formato HH:MM em 24 horas)



