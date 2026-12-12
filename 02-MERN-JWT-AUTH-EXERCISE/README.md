# MERN FSD Exercise 02: JWT Authentication

Standalone Express/Mongoose authentication API using JWTs stored only in secure, `httpOnly` cookies.

## Setup

```bash
npm install
copy .env.example .env
npm start
```

Create the single administrator with `npm run create-admin`. The script refuses to create a second admin and removes `ADMIN_PASSWORD` from `.env` after success.

## API

- `GET /health`
- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/logout`
- `GET /api/auth/me`
- `GET /api/users` (ADMIN)
- `GET /api/users/:id` (own profile or ADMIN)
- `PATCH /api/users/:id` (own profile or ADMIN)
- `DELETE /api/users/:id` (ADMIN)

The JWT payload contains only the user id. Protected requests load the current user from MongoDB, so deleted users and role changes take effect immediately. `POST /api/users` is intentionally not implemented and returns `Route not found`.
