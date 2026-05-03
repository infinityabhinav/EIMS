# Read Implementation - EIMS (readimplementatoon)

This document explains how this project is implemented, why each folder/file exists, and how data/security/integrity flows work end-to-end.

## 1. What This Project Is

**EIMS (Examination Integrity Management System)** is a MERN application for online exams with blockchain-inspired tamper detection.

Core idea:
- Students submit exam answers.
- System computes marks.
- Each result is saved as a chained record using:
  - `previousHash`
  - `currentHash`
- Later, integrity verification recomputes hashes and detects tampering.

This is not a distributed blockchain network. It is a secure, tamper-evident chain of database records.

## 2. Monorepo Layout

```text
MajorProject(EIMS)
├─ package.json              # Root workspace scripts (runs client + server)
├─ README.md                 # Main project overview
├─ readimplementatoon.md     # This deep implementation document
├─ server/                   # Express + MongoDB backend
└─ client/                   # React frontend
```

## 3. Root Files

### `package.json` (root)
Purpose:
- Defines npm workspaces (`server`, `client`)
- Lets you run both apps from root:
  - `npm run dev`
  - `npm run start`

### `README.md`
Purpose:
- Setup and quick usage documentation.

### `package-lock.json`
Purpose:
- Exact dependency lock for reproducible installs.

---

## 4. Backend (`server/`) Deep Explanation

## 4.1 Backend Entry

### `server/server.js`
Main backend bootstrap.
Responsibilities:
- Load app security middleware:
  - `helmet`
  - `cors`
  - rate limiter
  - `morgan`
- Parse JSON requests
- Mount all routes under `/api/*`
- Connect to MongoDB
- Start Express server on `PORT`

Route mount map:
- `/api/auth`
- `/api/exam`
- `/api/question`
- `/api/result`
- `/api/integrity`
- `/api/logs`

## 4.2 Config

### `server/config/env.js`
Validates required environment variables (`MONGO_URI`, `JWT_SECRET`).
Exports normalized env object used across backend.

### `server/config/db.js`
Creates Mongoose connection with `mongoose.connect`.
Stops process on DB connection failure.

## 4.3 Models (MongoDB Collections)

### `server/models/User.js`
Stores users.
Fields:
- `name`, `email`, `password`, `role`
- roles: `student`, `admin`, `admin`

### `server/models/Exam.js`
Stores exam metadata.
Fields:
- `title`, `description`, `duration`
- `startTime`, `endTime`
- `isPublished`, `createdBy`

### `server/models/Question.js`
Stores MCQ question items.
Fields:
- `examId`, `question`, `options`, `correctAnswer`
- `encryptedPayload` (optional encrypted raw payload)

### `server/models/Result.js`
Most important integrity model.
Fields:
- `studentId`, `examId`, `answers`, `marks`, `timestamp`
- `previousHash`, `currentHash`
- `integrityStatus`: `valid` or `tampered`

Also has unique index on `studentId + examId` to prevent duplicate submission.

### `server/models/Log.js`
Audit log collection.
Fields:
- `userId`, `action`, `status`, `ip`, `timestamp`

## 4.4 Middleware

### `server/middleware/authMiddleware.js`
Security gate.
Contains:
- `verifyToken`: validates JWT, attaches `req.user`
- `checkRole(...roles)`: enforces role-based API access

Also writes failure logs for unauthorized access/token issues.

### `server/middleware/errorMiddleware.js`
- `notFound` handler for unknown routes
- `errorHandler` centralized server error response

## 4.5 Utilities

### `server/utils/hash.js`
Cryptographic utility center.
Contains:
- `computeResultHash(...)`
  - Canonicalizes answers
  - Builds deterministic payload
  - SHA-256 hash generation
- `encryptText(...)` / `decryptText(...)`
  - AES-256-CBC for optional question encryption

Important: integrity chain is on **results** via `computeResultHash`.

### `server/utils/logger.js`
Simple helper to insert records into `Log` collection.
Used by controllers/middleware.

## 4.6 Services

### `server/services/integrityService.js`
Integrity-specific domain logic.
Contains:
- `getPreviousHash()`
  - gets latest result hash or returns `GENESIS`
- `verifyIntegrity()`
  - sorts all results chronologically
  - recomputes expected hash for each record
  - compares `previousHash` and `currentHash`
  - flags tampered records (`integrityStatus = tampered`)
  - returns report summary

## 4.7 Controllers

### `server/controllers/authController.js`
Handles:
- `register`
  - bcrypt hash password
  - create user
  - issue JWT
- `login`
  - verify password with bcrypt
  - issue JWT

Both create audit logs.

### `server/controllers/examController.js`
Handles exam CRUD-lite endpoints:
- `createExam`
- `getAllExams`
- `getExamById`

Students only see published exams.

### `server/controllers/questionController.js`
Handles:
- `addQuestion` (admin/admin)
- `getQuestionsByExam`

Behavior:
- Students can access questions only during exam window.
- Optional encryption storage support.

### `server/controllers/resultController.js`
Core exam submission + scoring logic.
Handles:
- `submitExam`
  - validates exam window
  - prevents duplicate submissions
  - computes marks
  - computes hash chain (`previousHash`, `currentHash`)
  - stores result
- `getStudentResults`
- `getAllResults`
- `getStudents`
- `getAdminDashboard`

### `server/controllers/integrityController.js`
Admin endpoint wrapper for `verifyIntegrity()`.
Also logs the verification action.

### `server/controllers/logController.js`
Returns recent audit logs.

## 4.8 Routes

### `server/routes/authRoutes.js`
- `POST /api/auth/register`
- `POST /api/auth/login`

### `server/routes/examRoutes.js`
- `POST /api/exam/create` (admin)
- `GET /api/exam/all`
- `GET /api/exam/:id`
- `POST /api/exam/submit` (student)

### `server/routes/questionRoutes.js`
- `POST /api/question/add` (admin)
- `GET /api/question/exam/:examId`

### `server/routes/resultRoutes.js`
- `POST /api/result/submit` (student alias)
- result read/admin endpoints

### `server/routes/integrityRoutes.js`
- `GET /api/integrity/verify` (admin)

### `server/routes/logRoutes.js`
- `GET /api/logs` (admin)

## 4.9 Backend Environment Files

### `server/.env.example`
Template config values.

### `server/.env`
Your active local config.

---

## 5. Frontend (`client/`) Deep Explanation

## 5.1 Frontend Entry and Build

### `client/index.html`
Vite HTML entry.

### `client/src/main.jsx`
React root render with:
- `BrowserRouter`
- `AuthProvider`

### `client/vite.config.js`
Vite + React plugin config.

### `client/tailwind.config.js`
Tailwind scan paths and theme extension.

### `client/postcss.config.js`
Tailwind + autoprefixer integration.

### `client/src/styles/index.css`
Global utility classes and app-wide styling tokens.

## 5.2 Context and Services

### `client/src/context/AuthContext.jsx`
Auth state manager.
- Stores token/user in `localStorage`
- Exposes `login`, `logout`, `isAuthenticated`

### `client/src/services/api.js`
Axios instance.
- reads stored token
- injects `Authorization: Bearer <token>` header

### `client/src/services/authService.js`
Auth API wrappers:
- `registerUser`
- `loginUser`

### `client/src/services/examService.js`
All exam/result/integrity/log API wrappers.

## 5.3 Route Guards

### `client/src/routes/ProtectedRoute.jsx`
Prevents access when not authenticated.

### `client/src/routes/RoleRoute.jsx`
Role-based UI route protection.
Redirects to correct home route by role.

## 5.4 App-Level Routing

### `client/src/App.jsx`
Defines all page routes for:
- public pages (login/register)
- student pages
- admin pages
- Admin page

Includes `HomeRedirect` logic by role.

## 5.5 Layout and Common Components

### `client/src/components/layout/AppShell.jsx`
Main app frame:
- sidebar links by role
- top bar with user info
- outlet for routed pages

### `client/src/components/common/Loader.jsx`
Simple loading placeholder.

### `client/src/components/common/StatCard.jsx`
Dashboard stats card.

## 5.6 Pages by Role

### Auth
- `client/src/pages/auth/LoginPage.jsx`
- `client/src/pages/auth/RegisterPage.jsx`

### Student
- `StudentDashboard.jsx`: exam/result quick stats
- `AvailableExams.jsx`: published exams list
- `TakeExam.jsx`: timer, MCQ navigation, auto-submit on timeout
- `StudentResults.jsx`: marks + integrity status
- `IntegrityCheck.jsx`: client-side hash recompute check

### Admin
- `AdminDashboard.jsx`: total metrics + integrity status
- `CreateExam.jsx`: create scheduled exam
- `AddQuestions.jsx`: add MCQs and optional encryption flag
- `StudentList.jsx`: list registered students
- `AdminResults.jsx`: all results with integrity indicator
- `IntegrityMonitor.jsx`: run server `verifyIntegrity()` and show tampering alerts
- `ActivityLogs.jsx`: audit logs table

## 5.7 Frontend Environment

### `client/.env.example`
Template API URL.

### `client/.env`
Active frontend config.

---

## 6. End-to-End Flow (Important)

## 6.1 Registration/Login
1. User submits credentials from frontend.
2. Backend validates and returns JWT + user profile.
3. Frontend stores auth in localStorage.
4. Axios attaches token for protected calls.

## 6.2 Exam Creation Flow (Admin)
1. Create exam (`/api/exam/create`)
2. Add questions (`/api/question/add`)
3. Students later fetch visible exams/questions.

## 6.3 Student Submission + Hash Chain
1. Student submits answers.
2. Backend calculates marks.
3. Backend gets previous chain hash.
4. Computes `currentHash`.
5. Saves `Result` with both hashes.

## 6.4 Integrity Verification Flow
1. Admin clicks verify.
2. Backend iterates results in order.
3. Recomputes expected hashes.
4. Marks mismatches `tampered`.
5. Returns report for dashboard/monitor.

---

## 7. Security Design in This Codebase

Implemented:
- Password hashing with bcrypt
- JWT auth + role authorization middleware
- Helmet, CORS, rate limiting
- Audit logs for critical operations
- Optional question encryption
- Tamper-evident result chain

Recommended production hardening:
- Disable admin role self-registration
- Add request schema validation (`zod`/`joi`)
- Add refresh token strategy
- Add unit/integration tests
- Encrypt secrets and rotate credentials

---

## 8. How to Run

From root:

```bash
npm install
npm run dev
```

Default URLs:
- Frontend: `http://localhost:5173`
- Backend: `http://localhost:3000` (as in your current `.env`)

---

## 9. Common Issues and Fixes

### Mongo Atlas connection fails
- Whitelist current IP in Atlas Network Access
- Ensure DB user permissions are correct
- Ensure cluster is active

### Port already in use
- Stop existing process on backend port
- or change `PORT` in `server/.env` and update `client/.env`

### Admin not working
- Ensure role is `admin`
- Use `/admin/dashboard` and `/admin/add-questions`

---

## 10. Quick File Lookup (Most Important)

Backend logic hotspots:
- `server/controllers/resultController.js`
- `server/services/integrityService.js`
- `server/utils/hash.js`
- `server/middleware/authMiddleware.js`
- `server/server.js`

Frontend logic hotspots:
- `client/src/App.jsx`
- `client/src/components/layout/AppShell.jsx`
- `client/src/pages/student/TakeExam.jsx`
- `client/src/pages/admin/IntegrityMonitor.jsx`
- `client/src/context/AuthContext.jsx`
- `client/src/services/api.js`

---

## 11. Final Understanding Summary

This project separates concerns cleanly:
- **Models** define stored data.
- **Controllers** handle HTTP/business logic.
- **Services** hold reusable domain operations (integrity verification).
- **Utils** provide crypto/log helpers.
- **Middleware** enforces auth and security.
- **Frontend pages** map directly to role workflows.

The integrity guarantee is achieved by chaining result records through SHA-256 hashes, making unauthorized modification detectable.

