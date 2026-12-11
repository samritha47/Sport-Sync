# SportSync — MERN + RAG

A deployable starter implementation for a sports teammate-finding platform.

## Included
- `frontend/`: React + Vite + Tailwind UI
- `backend/`: Express + MongoDB Atlas, JWT cookie auth, roles, games CRUD, image upload, audit logging, Helmet, rate limiting, Jest/Supertest
- `ragfrontend/`: separate React chat/PDF upload interface
- `ragbackend/`: PDF text extraction, chunking, retrieval, Gemini answer generation

No Docker is required.

## Requirements
- Node.js 20 LTS or newer
- npm
- MongoDB Atlas database
- Gemini API key (for generated RAG answers)
- Cloudinary account (optional; without it, upload endpoint returns a clear configuration error)

## 1. Configure environment files
Copy each `.env.example` to `.env` and fill in your own values.

### backend
`backend/.env`
- `MONGODB_URI`: your Atlas connection string
- `JWT_SECRET`: long random secret (32+ characters)
- `CLIENT_ORIGIN`: frontend URL, locally `http://localhost:5173`
- `CLOUDINARY_*`: required only for image uploads

### ragbackend
`ragbackend/.env`
- `GEMINI_API_KEY`: your Gemini API key
- `RAG_MONGODB_URI`: can be the same Atlas URI
- `RAG_DB_NAME`: database name
- `RAG_CLIENT_ORIGIN`: `http://localhost:5174`

### frontend
`frontend/.env`: `VITE_API_URL=http://localhost:5000/api`
### ragfrontend
`ragfrontend/.env`: `VITE_RAG_API_URL=http://localhost:5001/api`

## 2. Install dependencies
Open four terminals from the project root:

```powershell
cd backend
npm install
```
```powershell
cd frontend
npm install
```
```powershell
cd ragbackend
npm install
```
```powershell
cd ragfrontend
npm install
```

## 3. Run locally
Run one command in each terminal:

```powershell
cd backend
npm run dev
```
```powershell
cd frontend
npm run dev
```
```powershell
cd ragbackend
npm run dev
```
```powershell
cd ragfrontend
npm run dev
```

- Main app: http://localhost:5173
- Main API: http://localhost:5000/api/health
- RAG chat: http://localhost:5174
- RAG API: http://localhost:5001/api/health

## 4. First admin account
Register normally in the app. New registrations always receive the `user` role.
For local development, promote an account manually in MongoDB Atlas:
1. Open the `users` collection.
2. Find your account by email.
3. Change `role` to `admin`.
Never expose an admin-registration endpoint publicly.

## 5. RAG usage
Open the RAG frontend, upload a PDF, then ask questions about it. PDF text and chunks are stored in MongoDB. Retrieval uses keyword scoring and the selected passages are sent to Gemini for grounded answers. If Gemini is not configured, the API returns retrieved context with a clear message instead of pretending to generate an AI answer.

## 6. Tests
```powershell
cd backend
npm test
```
Tests use mocked database models and do not modify your Atlas database.

## Deployment
- Deploy `backend/` as a Render Node web service; set its environment variables.
- Deploy `frontend/` to Vercel; set `VITE_API_URL` to your deployed backend `/api`.
- Deploy `ragbackend/` as a second Render Node web service; set its environment variables.
- Deploy `ragfrontend/` to Vercel; set `VITE_RAG_API_URL` to your deployed RAG backend `/api`.
- Add deployed frontend origins to `CLIENT_ORIGIN` and `RAG_CLIENT_ORIGIN`.
- Use HTTPS URLs in production and keep secrets only in hosting environment settings.

## Important
This is a tested-by-structure starter, not a guarantee that a third-party Atlas, Cloudinary, Gemini, or hosting account is configured correctly. Validate each external credential and deployment environment. Do not commit `.env` files.
