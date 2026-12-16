# Exercise 04: Frontend Authentication Workflow

React + Vite frontend for the Exercise 3 authentication API.

## Setup

1. Replace `https://YOUR-BACKEND.onrender.com` in [vite.config.js](./vite.config.js) and [vercel.json](./vercel.json) with the deployed backend URL, without a trailing slash.
2. Run `npm install` and `npm run dev`.
3. The browser only calls relative `/api` endpoints. The backend JWT remains in its `httpOnly` cookie; JavaScript never reads or stores the token.

The app restores the session with `GET /api/auth/me`, shares the returned user through Context, protects `/dashboard`, and handles backend and network errors in the forms.
