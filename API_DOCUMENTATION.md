# SportSync API

Base URL: `http://localhost:5000/api`

All protected endpoints accept the HttpOnly `token` cookie. For API clients, a Bearer JWT is also accepted.

## Health
- `GET /health`

## Authentication
- `POST /auth/register` — `{ "name": "Sam", "email": "sam@example.com", "password": "password123" }`
- `POST /auth/login` — `{ "email": "...", "password": "..." }`
- `POST /auth/logout`
- `GET /auth/me` — protected

## Games (protected)
- `GET /games?search=&sport=`
- `GET /games/mine`
- `POST /games` — title, sport, location, date, description?, maxPlayers?
- `POST /games/:id/join`
- `DELETE /games/:id` — creator or admin

## Users (protected)
- `PATCH /users/me` — update name, bio, location, sports
- `POST /users/me/avatar` — multipart field `avatar`, image max 5 MB; Cloudinary configuration required
- `GET /users` — admin only
- `GET /users/audit-logs` — admin only

## RAG API
Base URL: `http://localhost:5001/api`
- `GET /health`
- `POST /documents` — multipart field `document`, PDF max 10 MB
- `POST /chat` — `{ "question": "...", "documentId": "optional MongoDB document id" }`
