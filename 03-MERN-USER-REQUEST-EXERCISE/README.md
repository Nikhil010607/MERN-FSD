# MERN FSD Exercise 03: User and Request Models

Standalone Express/Mongoose REST API for bank loan requests. It reuses Exercise 2's cookie-based JWT authentication and user schema, then adds owner-scoped requests, an admin decision lifecycle, safe population, and cascade deletion.

## Setup

```bash
npm install
copy .env.example .env
```

Set a new, long `JWT_SECRET` in `.env`. This exercise uses the separate `mern_fsd_bank_requests` database. Start MongoDB, then run:

```bash
npm run create-admin
npm start
```

Remove `ADMIN_PASSWORD` from `.env` after creating the administrator. The server listens on port 5000 by default.

## API

Authentication routes (`/api/auth`) are unchanged from Exercise 2: register, login, logout, and me. Authenticated routes use the `httpOnly` `token` cookie.

| Method | Route | Access | Purpose |
| --- | --- | --- | --- |
| GET | `/health` | Public | Health check |
| POST | `/api/requests` | USER | Create a request; owner comes from the login cookie |
| GET | `/api/requests/my` | USER | List own requests |
| GET | `/api/requests` | ADMIN | List all requests with safe user/reviewer population |
| GET | `/api/requests/:id` | Owner or ADMIN | Read a request |
| PATCH | `/api/requests/:id` | Owner | Edit pending request details |
| PATCH | `/api/requests/:id/cancel` | Owner | Cancel a pending request |
| PATCH | `/api/requests/:id/status` | ADMIN | Approve or reject a pending request |
| GET | `/api/users` | ADMIN | List users |
| GET | `/api/users/:id` | ADMIN | Read a user |
| GET | `/api/users/:id/requests` | ADMIN | List one user's requests |
| DELETE | `/api/users/:id` | ADMIN (USER accounts only) | Delete a user and their requests |

Requests progress from `PENDING` to `APPROVED`, `REJECTED`, or `CANCELLED`. Decided requests cannot be changed. Rejection requires remarks. There is deliberately no request DELETE endpoint; owners cancel instead. Deleting a USER cascades to their requests, while ADMIN accounts cannot be deleted.

Request fields: `loanType` (`HOME`, `PERSONAL`, `EDUCATION`, `VEHICLE`), `amount` (10,000–10,000,000), `tenureMonths` (integer 6–360), and `purpose` (10–200 characters). Server-controlled ownership, status, and review fields are never accepted from the create body.

## Project layout

Layered `routes`, `controller`, `service`, `model`, `middleware`, and `config` folders mirror Exercise 2. The User model and auth flow remain unchanged; request-to-user relationships are stored on the Request documents.

## PDF acceptance collection

Import [`postman/MERN-FSD-Bank-Requests.postman_collection.json`](./postman/MERN-FSD-Bank-Requests.postman_collection.json) into Postman and run it in order against a fresh Exercise 03 database. It contains the PDF's 42 numbered cases, response assertions, role-specific cookie setup, validation variants, and the additional requests needed to check decision and cascade behavior. Case 02 logs in the pre-created ADMIN; case 03 creates and logs in unique USER A and USER B accounts. The collection stores IDs and role cookies in its variables. The collection can be regenerated from [`postman/generate-acceptance-collection.js`](./postman/generate-acceptance-collection.js).

To run the exported collection from the terminal with Newman:

```bash
npm exec --yes --package=newman -- newman run postman/MERN-FSD-Bank-Requests.postman_collection.json
```

After the run, inspect `mern_fsd_bank_requests` in MongoDB Compass. It should contain `users` and `requests`; request ownership is an ObjectId reference. A new pending request omits `reviewedBy` and `reviewedAt`, while approved and rejected requests include both review fields. User A's requests should be removed by case 38 while USER B's request remains.
