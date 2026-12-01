# AuraPrep — Competitive Exam Prep & Analytics Platform

[![React](https://img.shields.io/badge/Frontend-React_19_+_TypeScript-61DAFB?logo=react&logoColor=black)](frontend/package.json)
[![Vite](https://img.shields.io/badge/Bundler-Vite_8-646CFF?logo=vite&logoColor=white)](frontend/vite.config.ts)
[![Express](https://img.shields.io/badge/Backend-Express_+_Mongoose-47A248?logo=mongodb&logoColor=white)](backend/package.json)
[![Tailwind CSS](https://img.shields.io/badge/Styling-Tailwind_CSS_4-06B6D4?logo=tailwindcss&logoColor=white)](frontend/package.json)

**AuraPrep** is a full-stack competitive exam preparation and performance analytics suite designed for **TNPSC, UPSC, SSC, Banking, Railways, and GATE** aspirants. It supports both a **live Express + MongoDB API** and a **zero-backend offline mode** backed by pre-loaded question banks and `localStorage`.

---

## Architecture Overview

```text
  [ React 19 + Vite UI ]
            │
            ├── GET /api/health (300ms probe in src/services/api.ts)
            │
            ├── Online ──▶ [ Express + TypeScript API (:5000) ] ──▶ [ MongoDB ]
            │                Auth (JWT), Tests, Analytics, Resources
            │
            └── Offline ─▶ [ Client-Side Engine (localStorage + examData.ts) ]
                             Full question bank, mock scoring, & analytics
```

---

## Features Implemented in Code

- **Multi-Exam Question Bank**: Built-in categories (`examData.ts` & `questionGenerator.ts`) plus MongoDB-seeded questions covering Quantitative Aptitude, Logical Reasoning, Verbal Ability, General Aptitude, and Technical CS.
- **Practice & Timed Exam Portal**: Subject/topic/difficulty/repeated-PYQ filters, timed test sessions, GATE-style scoring (`+4` / `-1`), an in-exam **Calculator** (`Calculator.tsx`), and a **Scratchpad** (`Scratchpad.tsx`).
- **Performance Analytics (`Analytics.tsx`)**: Tracks test accuracy, average solving speed, subject-wise and topic-wise breakdowns, score trend charts via Recharts, and targeted recommendations for weak or slow topics.
- **Study Materials & PYQs (`Materials.tsx`)**: Topic notes with formula breakdowns and Previous Year Question paper references.
- **AI Study Planner (`AIPlanner.tsx`)**: Personalized study planning workspace.
- **JWT Authentication & Profiles (`Auth.tsx`, `authController.ts`)**: User registration, login, streak tracking, and study-hour logging (with instant demo profile fallback when offline).

---

## Folder Layout

```text
exam-prep-platform/
├── package.json                 # Root workspace scripts (install:all, dev:*, build:*)
├── server.cjs                   # Zero-dependency static server for frontend/dist (Port 3013)
├── launcher.ps1                 # PowerShell launcher for Vite dev server (Port 5178)
├── LAUNCH.bat / run.bat         # Windows portable launcher (uses bundled node.exe)
├── RUN_ON_ANY_PC.bat            # Alias to LAUNCH.bat
├── backend/
│   ├── package.json             # Express, Mongoose, JWT, bcryptjs, TypeScript
│   ├── tsconfig.json
│   └── src/
│       ├── app.ts               # Express entry point, MongoDB connection & auto-seeding
│       ├── controllers/         # authController, testController, analyticsController, resourceController
│       ├── middleware/auth.ts   # JWT verification middleware
│       ├── models/              # User, Question, TestRecord, Resource
│       └── routes/              # /api/auth, /api/tests, /api/analytics, /api/resources
└── frontend/
    ├── package.json             # React 19, Vite 8, Tailwind CSS 4, Recharts, Lucide
    └── src/
        ├── App.tsx              # App shell and tab router
        ├── components/          # Header, Sidebar, Calculator, Scratchpad
        ├── pages/               # Dashboard, Practice, ExamPortal, Analytics, Materials, AIPlanner, Auth
        ├── data/                # examData.ts, questionGenerator.ts
        ├── services/api.ts      # Auto-switching live API / offline mock client
        └── types/index.ts
```

---

## Running the Platform

### Option A: Portable Offline Bundle (Windows, No Setup)

Double-click **`LAUNCH.bat`** (or `run.bat`). This runs `server.cjs` using the bundled `node.exe` and opens **`http://127.0.0.1:3013`** serving the compiled `frontend/dist` build.

### Option B: Full-Stack Development Mode (Frontend + Backend + MongoDB)

1. Install dependencies for both packages from the root directory:
   ```bash
   npm run install:all
   ```
2. Start MongoDB locally (or set `MONGODB_URI`), then start the backend API (`http://localhost:5000`):
   ```bash
   npm run dev:backend
   ```
3. In a second terminal, start the Vite frontend (`http://localhost:5173`):
   ```bash
   npm run dev:frontend
   ```
   *(Or run `launcher.ps1` on Windows to launch Vite on port `5178`.)*

### Option C: Production Build

```bash
npm run build:frontend
npm run build:backend
npm run start:backend
```

---

## Environment Variables

Configure these in `backend/.env` when running the Express backend (defaults are defined in `backend/src/app.ts`, `authController.ts`, and `middleware/auth.ts`):

| Variable | Default | Component | Description |
| :--- | :--- | :--- | :--- |
| `PORT` | `5000` | `backend` | Express API port (`3013` in root `server.cjs`) |
| `MONGODB_URI` | `mongodb://localhost:27017/exam_prep_platform` | `backend` | MongoDB connection string |
| `JWT_SECRET` | Fallback dev string in code | `backend` | Signing key for JWT auth tokens — override in production |
