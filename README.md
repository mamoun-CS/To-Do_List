# TaskFlow – Enterprise To-Do App

A production-ready, full-stack task management application built with **Next.js 14**, **NestJS**, **PostgreSQL**, and **Prisma**, containerized with **Docker**.

---

## ✨ Features

- 🔐 **JWT Authentication** — Secure register/login, token refresh
- 📊 **Analytics Dashboard** — Stats cards + Recharts pie/bar charts
- ✅ **Task Management** — Full CRUD with status, priority, category, due dates, and time estimates
- 🔍 **Filters & Search** — Real-time search, status/priority filtering, multi-field sorting
- 🎨 **Premium Dark UI** — Glassmorphism design, smooth animations
- 📱 **Responsive** — Looks great on mobile, tablet, desktop
- 📖 **Swagger Docs** — Full OpenAPI documentation at `/api/docs`
- 🐳 **Docker-First** — One command to run everything

---

## 🚀 Quick Start

### Prerequisites
- [Docker](https://www.docker.com/get-started) (or Docker Desktop)
- [Node.js 20+](https://nodejs.org/) for local dev

### Option A: Docker (Recommended)

```bash
git clone <repo-url>
cd T-_Do_List

# Start all services (postgres, redis, backend, frontend)
docker compose up --build
```

Then open:
- **Frontend** → http://localhost:3000
- **Backend API** → http://localhost:3001/api
- **Swagger Docs** → http://localhost:3001/api/docs

> **First run only:** Run migrations and seed the database:
> ```bash
> docker compose exec backend npx prisma migrate deploy
> docker compose exec backend npm run seed
> ```

**Demo accounts:**
| Email | Password | Role |
|---|---|---|
| admin@todo.local | Admin@123 | Admin |
| user@todo.local | User@123 | User |

---

### Option B: Local Development

#### 1. Start the database
```bash
# Start only postgres and redis with Docker
docker compose up -d postgres redis
```

#### 2. Backend
```bash
cd backend
cp .env.example .env       # Edit DATABASE_URL if needed
npm install
npx prisma migrate dev --name init
npm run seed
npm run start:dev          # Runs on http://localhost:3001
```

#### 3. Frontend
```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev                # Runs on http://localhost:3000
```

---

## 🏗️ Project Structure

```
T-_Do_List/
├── backend/               # NestJS REST API
│   ├── src/
│   │   ├── auth/          # JWT auth (login, register, logout)
│   │   ├── users/         # User profile management
│   │   ├── tasks/         # Task CRUD, filtering, stats
│   │   ├── prisma/        # Prisma service + seed script
│   │   └── common/        # Global filters & interceptors
│   ├── prisma/
│   │   └── schema.prisma  # Database schema (User, Task)
│   └── Dockerfile
├── frontend/              # Next.js 14 App Router
│   ├── app/
│   │   ├── (app)/         # Protected routes (dashboard, tasks)
│   │   ├── login/         # Login page
│   │   └── register/      # Register page
│   ├── components/        # Reusable components (Sidebar, etc.)
│   ├── services/          # Axios API service layer
│   ├── lib/store/         # Zustand stores (auth, tasks)
│   ├── types/             # TypeScript type definitions
│   └── Dockerfile
└── docker-compose.yml     # Orchestrates all services
```

---

## 🔌 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login → returns JWT |
| POST | `/api/auth/logout` | Logout (clear refresh token) |
| GET | `/api/users/profile` | Get own profile |
| GET | `/api/tasks` | List tasks (paginated + filtered) |
| GET | `/api/tasks/stats` | Task statistics |
| POST | `/api/tasks` | Create task |
| PATCH | `/api/tasks/:id` | Update task |
| DELETE | `/api/tasks/:id` | Soft-delete task |

Full interactive docs: **http://localhost:3001/api/docs**

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 14 App Router, React 18, Tailwind CSS |
| State | Zustand (auth + task stores) |
| Forms | React Hook Form + Zod |
| Charts | Recharts |
| HTTP Client | Axios |
| Backend | NestJS 11, TypeScript |
| Database | PostgreSQL 15 + Prisma ORM |
| Auth | JWT (Passport.js), bcrypt |
| API Docs | Swagger/OpenAPI |
| DevOps | Docker, Docker Compose |

---

## 🧪 Backend Commands

```bash
npm run start:dev         # Start dev server with hot reload
npm run build             # Build for production
npm run seed              # Seed demo data
npm run migration:generate  # Generate Prisma migration
npm run migration:run     # Run pending migrations
npm run test              # Run unit tests
npm run test:e2e          # Run e2e tests
```

## 🧪 Frontend Commands

```bash
npm run dev               # Start dev server
npm run build             # Build for production
npm run lint              # Lint code
npm run type-check        # TypeScript type check
```

---

## 🔒 Environment Variables

### Backend (`backend/.env`)
```env
NODE_ENV=development
PORT=3001
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/todo_db?schema=public"
JWT_SECRET="your-secret-key"
JWT_REFRESH_SECRET="your-refresh-secret"
JWT_EXPIRATION="15m"
JWT_REFRESH_EXPIRATION="7d"
REDIS_URL="redis://localhost:6379"
CORS_ORIGIN="http://localhost:3000"
```

### Frontend (`frontend/.env.local`)
```env
NEXT_PUBLIC_API_URL=http://localhost:3001/api
NEXT_PUBLIC_APP_NAME=TaskFlow
```

---

## 📄 License

MIT — Feel free to use, modify, and distribute.
