# Gestion des évaluations de stagiaires

![CI](https://github.com/nader00001/Gestion-des-evaluations-de-stagiaire/actions/workflows/ci.yml/badge.svg)
![Angular](https://img.shields.io/badge/Angular-14-DD0031)
![Express](https://img.shields.io/badge/Express-4-000000)
![MySQL](https://img.shields.io/badge/MySQL-8-4479A1)

Web application built during my summer internship at the **CNI** (Centre National de l'Informatique, Tunisia) to digitalise the follow-up of interns:
interns register their internship, host companies fill in a satisfaction questionnaire and submit an evaluation score, and an administrator reviews, edits and exports everything from a dashboard.

## ✨ Features

- **Internship registration**: title, intern, supervisor, school, location, start / end dates.
- **Evaluation** of each intern (score out of 20).
- **Satisfaction questionnaire** for host companies.
- **Admin dashboard**: list, edit and delete internships, evaluations and questionnaires.

## 🔐 Security & quality (refactoring)

The API was refactored to production standards:

| Before | After |
|---|---|
| SQL built by string concatenation (SQL injection) | Prepared statements only (`pool.execute(sql, params)`) |
| Admin login done in the browser after downloading every admin password | Server-side login, **bcrypt** hashes, **JWT** returned to the client |
| Route guard that always let users through | Guard checks a valid, non-expired token; API rejects requests without it |
| No input validation | **express-validator** rules (dates, score 0–20, e-mail, phone...) |
| Requests hanging on empty results, routes `//:id` unreachable, deleting an evaluation deleted a user | Fixed, with `404` for unknown ids |
| Database password in the source code | Configuration from environment variables (`.env.example`) |
| `node_modules` and Angular cache committed (44,000 files) | Clean repository (≈100 files) |

Also: `helmet` security headers, CORS allow-list, centralised error handling that never leaks SQL errors, and **15 automated tests** (Jest + Supertest) running in CI without a database thanks to dependency injection.

## 🏗️ Architecture

```
backend/                     Node.js · Express · MySQL
├── src/app.js               Express app factory (DB injected → testable)
├── src/routes/              admin (login) · stagiaires · evaluations · questionnaires
├── src/middleware/          JWT auth · validation · error handling
├── database/schema.sql      MySQL schema
├── scripts/create-admin.js  Creates an admin with a hashed password
└── tests/                   Jest + Supertest
frontend/                    Angular 14 · Bootstrap · JWT interceptor & route guard
```

## 🔌 API

| Method | Endpoint | Access |
|---|---|---|
| `POST` | `/admin/login` | public → `{ token }` |
| `POST` | `/user`, `/eval`, `/quest` | public (forms) |
| `GET` / `PUT` / `DELETE` | `/user/:id`, `/eval/:id`, `/quest/:id` | admin (Bearer token) |
| `GET` | `/user`, `/eval`, `/quest` | admin |

## 🚀 Getting started

```bash
# 1. Database + API
docker compose up --build                      # MySQL with schema + API on http://localhost:3000

# 2. First administrator
cd backend && cp .env.example .env             # fill DB_PASSWORD and JWT_SECRET
npm install
ADMIN_EMAIL=admin@example.com ADMIN_PASSWORD='ChangeMe123' npm run create-admin

# 3. Front-end
cd ../frontend && npm install && npm start     # http://localhost:4200
```

### Tests

```bash
cd backend && npm test
```
