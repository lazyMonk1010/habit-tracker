# Habit Tracker

A full-stack Habit Tracker web app with authentication, habit management, friends feed, and progress tracking.

## Tech Stack
- Frontend: React + Vite + TypeScript + TailwindCSS
- Backend: Node.js + Express
- Database: MongoDB (Mongoose)

## Monorepo Structure
```
/
├─ backend/          # Express API
│  ├─ server.js
│  ├─ config/db.js
│  ├─ middleware/auth.js
│  ├─ models/ (User, Habit, Checkin, Follow)
│  ├─ controllers/ (auth, habits, checkins, friends)
│  └─ routes/ (auth, habits, checkins, friends)
└─ frontend/         # React + Vite app
   ├─ vite.config.ts (proxy to backend)
   ├─ tailwind.config.js
   ├─ src/
   │  ├─ context/AuthContext.tsx
   │  ├─ services/api.ts
   │  ├─ components/ (Navbar, HabitCard, FriendActivity, ProtectedRoute)
   │  └─ pages/ (Login, Register, Dashboard, FriendsFeed, CreateEditHabit, Profile)
```

## Prerequisites
- Node.js 18+
- npm 9+
- MongoDB running locally (or a connection string)

## Setup

### 1) Backend
Create `backend/.env`:
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/habit-tracker
JWT_SECRET=your-super-secret-jwt-key-here
NODE_ENV=development
```
Install and run:
```bash
cd backend
npm install
npm run dev
```
API will run at `http://localhost:5000` with a health check at `/api/health`.

### 2) Frontend
Install and run:
```bash
cd frontend
npm install
npm run dev
```
App will run at `http://localhost:5173`.

Proxy (`frontend/vite.config.ts`) forwards `/api` to `http://localhost:5000`.

### Production deployment

Backend (Render/Railway/Fly):
- Build/Start: `node server.js`
- Env vars: `PORT`, `MONGODB_URI`, `JWT_SECRET`, `NODE_ENV=production`, optionally `FRONTEND_URL=https://your-frontend-domain`
- CORS: backend uses `FRONTEND_URL` or allowlist your domain

Frontend (Vercel/Netlify):
- Build command: `npm run build`
- Output: `dist`
- Env var: `VITE_API_BASE_URL=https://your-backend-domain`
- Remove local proxy for production or leave as dev-only

## Available API Endpoints (summary)
- Auth: `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`, `PUT /api/auth/profile`
- Habits: `GET /api/habits`, `POST /api/habits`, `GET /api/habits/:id`, `PUT /api/habits/:id`, `DELETE /api/habits/:id`, `GET /api/habits/:id/stats`
- Checkins: `GET /api/checkins`, `GET /api/checkins/date/:date`, `POST /api/checkins`, `DELETE /api/checkins/:id`
- Friends: `GET /api/friends/search`, `POST /api/friends/follow/:userId`, `DELETE /api/friends/unfollow/:userId`, `GET /api/friends/following`, `GET /api/friends/followers`, `GET /api/friends/activity`, `GET /api/friends/profile/:username`

## Scripts
- Backend: `npm run dev` (nodemon), `npm start`
- Frontend: `npm run dev`, `npm run build`, `npm run preview`

## Notes
- Ensure MongoDB is running. Change `MONGODB_URI` if needed.
- Auth token is stored in `localStorage` and attached to requests.
- Tailwind is preconfigured; utility classes are available in `src/index.css`.
