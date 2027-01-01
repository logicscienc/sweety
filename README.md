# Sweety: Blood Glucose Tracker

A web app where a diabetes patient records up to 4 blood glucose readings a day and views daily, month-to-date and previous-month reports.

**Tech stack:** React (Vite), Tailwind CSS, Recharts, Node.js, Express, PostgreSQL (Neon), JWT, bcrypt, Vitest

## Features

- Sign up and log in, with passwords hashed using bcrypt
- Each user sees only their own readings
- Add, view, edit and delete readings
- Validation: whole numbers from 40 to 600 mg/dl, one reading per slot, 4 per day, no future dates
- Reports with highest, lowest, average and count
- Line chart of the selected month's readings (bonus)
- Pagination on the readings API (bonus): `GET /api/readings?page=1&limit=20`

## Prerequisites

- Node.js 22.12 or later
- A PostgreSQL database (Neon or local)

## Installation

```bash
cd server
npm install
cd ../client
npm install
```

## Database setup

1. Create a PostgreSQL database.
2. Run `server/schema.sql` on it (for Neon, use the SQL Editor).
3. Copy `server/.env.example` to `server/.env` and fill in the values.

| Variable | Description |
|---|---|
| `PORT` | Server port. Use `4000`, which the client proxy expects |
| `DATABASE_URL` | PostgreSQL connection string |
| `JWT_SECRET` | A long random string |

## Running the app

Use two terminals, each starting from the project root.

```bash
cd server
npm run dev
```

```bash
cd client
npm run dev
```

Open http://localhost:5173.

## Demo data

```bash
cd server
npm run seed
```

Log in with `demo@sweety.com` / `demo1234`. This creates 45 days of sample readings.

## Tests

```bash
cd server
npm test
```

The tests cover reading validation and report date ranges.

## Notes

### Assumptions

- The title mentions MERN, but the requirements ask for PostgreSQL, so PostgreSQL is used instead of MongoDB.
- "Today" is based on the local time zone of the machine running the app.
- Passwords must be at least 6 characters.
- A login session lasts 1 day.

### With more time

- Per-user time zones
- API and frontend tests
- Storing the token in an httpOnly cookie instead of localStorage
