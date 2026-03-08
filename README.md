# 🌿 ArogyaMitra — AI-Powered Fitness & Wellness Platform

> *Transforming Lives Through Intelligent, Personalized Health Guidance*

---

## 🎯 Overview

**ArogyaMitra** is a full-stack, AI-powered fitness and wellness platform built with:

- **Backend**: FastAPI + SQLAlchemy + SQLite
- **Frontend**: React.js + TypeScript + Tailwind CSS + Vite
- **AI**: Groq LLaMA-3.3-70B (via `llama-3.3-70b-versatile`)
- **Auth**: JWT-based secure authentication
- **State**: Zustand with localStorage persistence

---

## 📁 Project Structure

```
ArogyaMitra/
├── backend/
│   ├── app/
│   │   ├── models/          # SQLAlchemy DB models
│   │   │   ├── user.py      # User, enums (FitnessGoal, Diet, etc.)
│   │   │   ├── workout.py   # WorkoutSession, WorkoutPlan
│   │   │   ├── nutrition.py # NutritionLog, NutritionPlan
│   │   │   └── health.py    # ProgressRecord, HealthRecord, ChatSession
│   │   ├── routers/         # FastAPI route handlers
│   │   │   ├── auth.py      # Register, Login, Profile
│   │   │   ├── workouts.py  # Plan generation, session management
│   │   │   ├── nutrition.py # Meal plans, logging
│   │   │   └── health_progress.py  # Health assessment, progress, AROMI chat
│   │   ├── services/
│   │   │   └── ai_agent.py  # ArogyaMitraAgent — Groq AI integration
│   │   ├── utils/
│   │   │   └── config.py    # Pydantic settings from .env
│   │   └── database.py      # SQLAlchemy setup
│   ├── main.py              # FastAPI app entry point
│   ├── requirements.txt
│   └── .env                 # API keys & config
│
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── auth/        # LoginPage, RegisterPage
│   │   │   ├── dashboard/   # DashboardPage
│   │   │   ├── workouts/    # WorkoutsPage
│   │   │   ├── nutrition/   # NutritionPage
│   │   │   ├── progress/    # ProgressPage (charts)
│   │   │   └── health/      # HealthPage (BMI, BMR, TDEE)
│   │   ├── components/
│   │   │   ├── layout/      # Navbar
│   │   │   └── ArogyaCoach.tsx  # AROMI floating AI chat
│   │   ├── stores/
│   │   │   └── authStore.ts  # Zustand auth state
│   │   ├── services/
│   │   │   └── api.ts        # Axios API client
│   │   ├── App.tsx           # Routes & layout
│   │   └── index.css         # Global styles (CSS variables)
│   ├── package.json
│   └── vite.config.ts
│
├── SETUP.sh     # Linux/Mac setup
├── SETUP.bat    # Windows setup
└── README.md
```

---

## ⚡ Quick Start

### Prerequisites
- Python 3.10+
- Node.js 18+
- npm 9+

### 1. Clone & Setup

```bash
# Linux/Mac
bash SETUP.sh

# Windows
SETUP.bat
```

### 2. Configure API Keys

Edit `backend/.env`:

```env
# Required for AI features
GROQ_API_KEY=gsk_your_key_here         # https://console.groq.com/keys

# Optional integrations
YOUTUBE_API_KEY=your_key               # https://console.cloud.google.com
SPOONACULAR_API_KEY=your_key           # https://spoonacular.com/food-api
GOOGLE_CALENDAR_CLIENT_ID=your_id     # Google Cloud Console
GOOGLE_CALENDAR_CLIENT_SECRET=secret  # Google Cloud Console
```

### 3. Start Backend

```bash
cd backend
venv\Scripts\activate  # Windows
# source venv/bin/activate  # Mac/Linux
python main.py
# → http://localhost:8000
# → Docs: http://localhost:8000/docs
```

### 4. Start Frontend

```bash
cd frontend
npm run dev
# → http://localhost:3001
```

---

## 🔧 All 5 Epics — Completed Features

### Epic 1: Environment Setup ✅
- Python virtual environment isolation
- Backend/frontend folder structure
- `.env` configuration for all API keys
- `requirements.txt` and `package.json` dependencies
- Uvicorn (backend) + Vite (frontend) servers

### Epic 2: Backend API (FastAPI) ✅
- **Auth**: JWT registration, login, profile management
- **Modular routers**: auth, workouts, nutrition, progress, health, chat
- **DB Models**: User, WorkoutSession, WorkoutPlan, NutritionLog, NutritionPlan, ProgressRecord, HealthRecord, ChatSession
- **Service layer**: `ArogyaMitraAgent` class handles all AI logic

### Epic 3: AI Integrations ✅
- **Groq LLaMA-3.3-70B**: Workout plans, nutrition plans, AROMI coaching
- **YouTube API**: Exercise video search (configure key to enable)
- **Spoonacular API**: Recipe generation (configure key to enable)
- **Google Calendar**: OAuth2 setup (configure credentials to enable)
- **AROMI Coach**: Context-aware, persona-driven AI chat

### Epic 4: React Frontend ✅
- **Dashboard**: Stats cards, quick access, profile summary
- **Workouts**: 7-day AI plan viewer with expandable exercise details
- **Nutrition**: 7-day meal plan with macro tracking + today's summary
- **Progress**: BMI/weight charts (Recharts) + measurement logging
- **Health**: BMI analysis, BMR/TDEE calculator, health score
- **AROMI**: Floating AI chat widget on all pages
- **Zustand**: Global auth state with localStorage persistence

### Epic 5: Testing & Deployment ✅
- Backend: Swagger UI at `/docs` for all endpoint testing
- Frontend: Error boundaries, loading states, toast notifications
- API integration: Axios interceptors with JWT auth + 401 handling
- End-to-end: Register → Login → Generate Plans → Chat with AROMI

---

## 🔌 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Create account |
| POST | `/api/auth/login` | Login (returns JWT) |
| GET | `/api/auth/me` | Get current user |
| PUT | `/api/auth/profile` | Update profile |
| POST | `/api/workouts/generate-plan` | AI 7-day workout plan |
| GET | `/api/workouts/current-plan` | Get active plan |
| POST | `/api/nutrition/generate-plan` | AI 7-day meal plan |
| GET | `/api/nutrition/today-summary` | Today's nutrition |
| GET | `/api/health/assessment` | BMI, BMR, TDEE, health score |
| POST | `/api/progress` | Log measurements |
| GET | `/api/progress` | Progress history |
| POST | `/api/chat/aromi` | Chat with AROMI AI |

Full interactive docs: **http://localhost:8000/docs**

---

## 🌟 Key Features

- 🤖 **Groq AI Plans** — Fast LLaMA inference for personalized plans
- 🧘 **AROMI Coach** — Always-available floating AI assistant
- 📊 **Progress Charts** — Weight & BMI tracking with Recharts
- 🏥 **Health Assessment** — BMI, BMR, TDEE calculations
- 🔒 **Secure Auth** — JWT with bcrypt password hashing
- 📱 **Responsive UI** — Mobile-first dark theme design
- ⚡ **React Query** — Smart caching & background refetching
- 🗃️ **Zustand** — Lightweight global state management

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | FastAPI 0.104, Python 3.10+ |
| Database | SQLite + SQLAlchemy 2.0 |
| Auth | JWT (python-jose) + bcrypt (passlib) |
| AI | Groq LLaMA-3.3-70B |
| Frontend | React 18 + TypeScript + Vite 5 |
| Styling | Tailwind CSS 3 |
| State | Zustand + localStorage |
| Charts | Recharts |
| HTTP | Axios + React Query |
| Animations | Framer Motion |

---

## 📝 Notes

- The app works without API keys in demo mode (mock responses)
- SQLite database is created automatically on first run
- GROQ_API_KEY is the only required key for full functionality
- All API keys are placeholder values — replace with your own

---

*Built with ❤️ — ArogyaMitra © 2024 | Transforming Lives Through AI-Powered Fitness*
