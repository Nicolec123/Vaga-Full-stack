# Calendar Backend API

Backend API for the calendar application built with Express, TypeScript, and MongoDB.

## Setup

1. Install dependencies:
```bash
npm install
```

2. Create a `.env` file based on `.env.example`:
```bash
PORT=5000
MONGODB_URI=mongodb://localhost:27017/calendar-app
NODE_ENV=development
```

3. Make sure MongoDB is running on your system.

4. Run the development server:
```bash
npm run dev
```

The API will be available at `http://localhost:5000`

## API Endpoints

- `GET /api/events` - Get all events
- `GET /api/events/:id` - Get event by ID
- `POST /api/events` - Create a new event
- `PUT /api/events/:id` - Update an event
- `DELETE /api/events/:id` - Delete an event

