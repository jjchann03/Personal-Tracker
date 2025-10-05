# Personal Expense Tracker — React + Node + SQLite (SQL)

A clean full-stack implementation using **React (Vite + TS)** for the UI and **Node (Express) + Prisma + SQLite** for the backend.

## Why this stack?
- **React** for a fast, simple UI
- **Express** for minimal, reliable APIs
- **SQLite** (pure SQL) for zero-config local persistence
- **Prisma** for schema & migrations while keeping SQL under the hood

## Quickstart

### 1) Backend
```bash
cd backend
npm install
npm run prisma:generate
npm run prisma:migrate
npm run seed     # optional
npm run dev      # http://localhost:4000
```

### 2) Frontend (new terminal)
```bash
cd frontend
npm install
npm run dev      # http://localhost:5173
```

> If needed, change CORS origin in `backend/.env` and API URL in `frontend/.env`.

## Deliverables Included
- Source code (frontend & backend)
- README with how to run
- Short docs in each package
- Sample seed data (`npm run seed`)

## Endpoints
- `GET /api/health`
- `GET /api/categories` · `POST /api/categories`
- `GET /api/expenses?categoryId=&from=&to=`
- `POST /api/expenses`
- `PUT /api/expenses/:id`
- `DELETE /api/expenses/:id`
- `GET /api/expenses/summary?group=category|month`

## Assumptions
- Single-user local app; no auth
- Dates are ISO `YYYY-MM-DD` strings on the wire
- Basic validation (non-negative amount, valid date, optional category)

## Design Notes
- Schema in `backend/prisma/schema.prisma`
- Summary by category uses SQL aggregate; by month uses SQLite `strftime('%Y-%m', date)`
- Simple, readable React components without UI lib to keep it lightweight