# Employee Task Tracker

A full-stack application for managing employees and tasks, built with Node.js, Express, MySQL, and React.

![Login Screen](./docs/login.png)

## Stack

- **Backend**: Node.js, Express, MySQL (via mysql2), JWT, bcrypt
- **Frontend**: React 18, React Router v6, Axios, react-hot-toast, date-fns
- **Bonus**: Docker, activity logs, filters, pagination, role-based route protection

---

## Project Structure

```
employee-task-tracker/
├── backend/
│   ├── config/       # DB connection pool
│   ├── controllers/  # Request handlers
│   ├── middleware/   # JWT auth, role guard
│   ├── models/       # SQL queries per entity
│   ├── routes/       # Express routers
│   ├── services/     # Business logic layer
│   ├── index.js      # Entry point
│   └── Dockerfile
├── frontend/
│   └── src/
│       ├── components/   # Navbar, modals, badges
│       ├── context/      # Auth context + provider
│       ├── pages/        # Login, AdminDashboard, EmployeeDashboard
│       └── services/     # Axios instance
├── schema.sql           # Database schema + seed
├── docker-compose.yml
└── TaskTracker.postman_collection.json
```

---

## Setup

### Option A: Docker (recommended)

```bash
git clone <repo>
cd employee-task-tracker

docker-compose up --build
```

The database is initialized automatically from `schema.sql`. Backend runs on port `5001`, connect frontend separately (see Option B).

### Option B: Manual

#### 1. Database

```bash
mysql -u root -p < schema.sql
```

Or run manually:
```sql
CREATE DATABASE task_tracker;
USE task_tracker;
-- then paste contents of schema.sql
```

#### 2. Backend

```bash
cd backend
cp .env.example .env
# edit .env with your DB credentials and a strong JWT_SECRET
npm install
npm run dev
```

#### 3. Frontend

```bash
cd frontend
cp .env.example .env
# set REACT_APP_API_URL=http://localhost:5001 if not using proxy
npm install
npm start
```

App opens at `http://localhost:3000`.

---

## Default Credentials

| Role     | Email                       | Password  |
|----------|-----------------------------|-----------|
| Admin    | admin@example.com           | admin1234  |

Register new employees via `POST /auth/register` or use the API.

---

## API Reference

Base URL: `http://localhost:5001`

All protected routes require: `Authorization: Bearer <token>`

### Auth

| Method | Endpoint         | Auth | Description          |
|--------|------------------|------|----------------------|
| POST   | /auth/register   | No   | Register user        |
| POST   | /auth/login      | No   | Login, get JWT token |

**Register body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "secret123",
  "role": "employee"
}
```

**Login response:**
```json
{
  "token": "eyJ...",
  "user": { "id": 1, "name": "Admin User", "email": "...", "role": "admin" }
}
```

### Users

| Method | Endpoint             | Auth         | Description              |
|--------|----------------------|--------------|--------------------------|
| GET    | /users               | Admin only   | List all users           |
| GET    | /users/employees     | Admin only   | List employees only      |
| GET    | /users/activity      | Admin only   | Recent activity logs     |
| GET    | /users/:id/tasks     | Auth         | Get tasks for a user     |

`/users/:id/tasks` supports `?status=pending|in_progress|completed`

### Tasks

| Method | Endpoint    | Auth         | Description              |
|--------|-------------|--------------|--------------------------|
| POST   | /tasks      | Admin only   | Create task              |
| GET    | /tasks      | Auth         | Get all tasks (paginated)|
| GET    | /tasks/:id  | Auth         | Get task + activity log  |
| PUT    | /tasks/:id  | Auth         | Update task              |

**GET /tasks** query params:
- `status` — filter by status
- `due_date` — filter by date (YYYY-MM-DD)
- `page` — page number (default: 1)
- `limit` — per page (default: 20)

**Create task body:**
```json
{
  "title": "Design landing page",
  "description": "Based on the Figma mockup",
  "assigned_to": 2,
  "due_date": "2025-03-01"
}
```

**Update task (employee):** can only change `status`, only for their own tasks. Transitions: `pending → in_progress → completed`.

**Update task (admin):** can update any field on any task.

---

## Features

- JWT authentication with token stored in localStorage
- bcrypt password hashing (salt rounds: 10)
- Role-based access control (admin vs employee)
- Activity log for every task creation/update
- Overdue task highlighting
- Status filters + date filters
- Pagination on task list
- Task card view for employees
- SQL JOINs to fetch assignee info alongside tasks

---

## Postman

Import `TaskTracker.postman_collection.json`. The Login request auto-saves the token to the collection variable so subsequent requests use it automatically.

---

## Known Trade-offs / Notes

- Passwords are validated for minimum length (6 chars) but not complexity — a real app would want more.
- The default admin seed uses a placeholder bcrypt hash; change the password immediately after setup.
- No refresh token flow — the JWT expires after 7 days and the user is redirected to login.
- `mysql2` connection pooling is set to 10 connections which is fine for a small deployment.
