# MERN FSD Exercises 01–04 — Completion Summary

## Repository

Repository: MERN-FSD

The repository contains four numbered exercises. Exercises 01–03 are backend APIs. Exercise 04 is the React frontend that consumes the authentication API from Exercise 03.

## Exercise 01 — User Management

Folder: 01-MERN-USER-MANAGEMENT-EXERCISE

Completed functionality:

- Node.js and Express REST API
- MongoDB and Mongoose user model
- Layered routes, controllers, services, middleware, and configuration
- User creation and user-management endpoints
- Validation and centralized error handling
- Postman collection for endpoint testing

## Exercise 02 — JWT Authentication

Folder: 02-MERN-JWT-AUTH-EXERCISE

Completed functionality:

- User registration and login
- Password hashing and password comparison
- JWT authentication
- JWT stored in a secure httpOnly cookie
- Logout and current-user session endpoint
- Protected routes and role-based admin access
- User profile read, update, and admin deletion endpoints
- Admin creation script
- Postman authentication collection

Important security behavior:

- The JWT payload contains only the user id.
- Protected requests load the current user from MongoDB.
- The token is not exposed to frontend JavaScript.

## Exercise 03 — User and Request Models

Folder: 03-MERN-USER-REQUEST-EXERCISE

Completed functionality:

- Reused the Exercise 02 authentication flow
- Bank loan request model and owner relationship
- Create and list the current user's requests
- Admin list of all requests with safe user/reviewer population
- Owner-only request editing
- Owner cancellation of pending requests
- Admin approval and rejection workflow
- Rejection remarks validation
- Request lifecycle: PENDING, APPROVED, REJECTED, and CANCELLED
- User profile and user-request administration endpoints
- Cascade deletion of a user's requests
- Protection against deleting admin accounts
- Invalid-id and unknown-resource handling
- Postman acceptance collection covering the PDF's numbered cases

Main API endpoints:

- GET /health
- POST /api/auth/register
- POST /api/auth/login
- POST /api/auth/logout
- GET /api/auth/me
- POST /api/requests
- GET /api/requests/my
- GET /api/requests
- PATCH /api/requests/:id
- PATCH /api/requests/:id/cancel
- PATCH /api/requests/:id/status
- GET /api/users
- GET /api/users/:id
- GET /api/users/:id/requests
- DELETE /api/users/:id

## Exercise 04 — Frontend Authentication Workflow

Folder: 04-MERN-AUTH-FRONTEND-EXERCISE

Technology:

- React with Vite
- Axios 1.21.1
- React Router 7
- React Context API

Completed frontend functionality:

- Registration page with name, email, age, and password validation
- Login page with backend response messages
- Protected dashboard page
- Public-only login and register routes
- Logout flow
- Dashboard profile display for name, email, age, and role
- Role-based dashboard heading
- Reload-profile action using the backend
- Session restoration using GET /api/auth/me
- Loading states that prevent a login-page flash during session restore
- Disabled submit buttons while requests are running
- Friendly network failure message
- Handling for validation, 401, 404, and 409 backend responses
- Axios 401 interceptor for expired sessions
- No localStorage token storage
- No JavaScript access to the httpOnly token cookie

Frontend architecture:

- src/api.js contains one Axios instance with baseURL /api and credentials enabled.
- src/auth.jsx owns the shared authentication Context and session restore.
- src/components.jsx contains route guards and shared error handling.
- src/App.jsx contains layout, forms, routing, and dashboard screens.
- src/styles.css contains responsive styling.
- vite.config.js contains the local /api proxy.
- vercel.json contains the Vercel API rewrite and SPA fallback.

## Verification completed

- Dependencies installed successfully.
- Production build completed successfully with npm run build.
- node_modules and dist are excluded through .gitignore.
- Root README updated with Exercise 04 documentation.
- Existing Exercises 01–03 were preserved.

## Deployment work completed

- Render Web Service configuration was prepared for the Exercise 03 backend.
- Required Render root directory: 03-MERN-USER-REQUEST-EXERCISE
- Required build command: npm install
- Required start command: npm start
- Required frontend proxy files were prepared.
- GitHub remote is configured for Nikhil010607/MERN-FSD.

## Current deployment status

The live deployment is not finished yet.

Still required:

1. Configure Render environment variables: MONGO_URI, JWT_SECRET, JWT_EXPIRES_IN, ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD, and ADMIN_AGE.
2. Use a MongoDB database named mern_fsd_bank_requests. The existing MongoDB cluster can be reused with this separate database name.
3. Deploy the Exercise 03 backend and copy its generated .onrender.com URL.
4. Replace YOUR-BACKEND.onrender.com in vite.config.js and vercel.json.
5. Test /health and the authentication workflow against the live backend.
6. Deploy the frontend to Vercel.
7. Run the browser acceptance checklist and capture the required cookie/network screenshot.
8. Push the final completed changes to GitHub.

## Final assessment

Exercises 01–03 backend implementation is complete in the repository. Exercise 04 frontend implementation is complete and builds successfully. Only live database/backend/frontend deployment and final browser acceptance verification remain.
