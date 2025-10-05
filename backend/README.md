# Backend (Node + Express + Prisma + SQLite)

## Setup
```bash
cd backend
npm install
npm run prisma:generate
npm run prisma:migrate
npm run seed   # optional demo data
npm run dev    # starts http://localhost:4000
```
Configure CORS origin via `.env` (default http://localhost:5173).

## API
- `GET /api/health`
- `GET /api/categories`
- `POST /api/categories` { name }
- `GET /api/expenses?categoryId=&from=&to=`
- `POST /api/expenses` { amount:number, date:string(YYYY-MM-DD), note?:string, categoryId?:number }
- `PUT /api/expenses/:id` same body as POST
- `DELETE /api/expenses/:id`
- `GET /api/expenses/summary?group=category|month`