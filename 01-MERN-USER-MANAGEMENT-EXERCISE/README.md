# MERN FSD User Management Exercise

Layered REST API built with Node.js, Express, Mongoose, MongoDB, and bcryptjs.

## Setup

```bash
npm install
copy .env.example .env
npm start
```

The API runs on `http://localhost:5000` by default. Ensure MongoDB is running and update `MONGO_URI` when needed.

## Endpoints

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/health` | Health check |
| POST | `/api/users` | Create a user |
| GET | `/api/users` | List users |
| GET | `/api/users/:id` | Get one user |
| PATCH | `/api/users/:id` | Update selected fields |
| DELETE | `/api/users/:id` | Delete a user |

Passwords are validated and hashed before storage and are never returned by the API.

Import `postman/User-Management.postman_collection.json` into Postman to run the request set.
