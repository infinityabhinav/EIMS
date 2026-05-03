# Examination Integrity Management System (EIMS)

A full-stack MERN web application for secure online exams with blockchain-inspired integrity checks.

## Features
- JWT authentication with role-based access (`student`, `admin`)
- Online exam creation, question management, and timed exam attempts
- Automatic MCQ evaluation and result generation
- Hash-chain storage for result integrity:
  - `previousHash`
  - `currentHash`
- Tamper detection via integrity verification
- Audit logging for critical actions

## Tech Stack
- Frontend: React, React Router, Axios, TailwindCSS
- Backend: Node.js, Express.js
- Database: MongoDB + Mongoose
- Security: JWT, bcrypt, SHA-256 hashing

## Project Structure

```text
server
├─ config
├─ controllers
├─ middleware
├─ models
├─ routes
├─ services
├─ utils
└─ server.js

client
├─ src/components
├─ src/context
├─ src/pages
├─ src/routes
├─ src/services
└─ src/App.jsx
```

## Environment Configuration

### Server (`server/.env`)
```env
NODE_ENV=development
PORT=3000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_secret
JWT_EXPIRES_IN=1d
CLIENT_URL=http://localhost:5173
```

### Client (`client/.env`)
```env
VITE_API_URL=http://localhost:3000/api
```

## Installation

From project root:

```bash
npm install
```

## Run Application

From project root:

```bash
npm run dev
```

- Backend: `http://localhost:3000`
- Frontend: `http://localhost:5173`

## Core Integrity Logic

Each submitted result is chained:

`SHA256(studentId + examId + marks + timestamp + previousHash + canonicalAnswers)`

When a new result is saved:
1. Fetch previous result hash
2. Set as `previousHash`
3. Generate `currentHash`
4. Save record

This creates a tamper-evident sequence similar to blockchain block linking.

## API Endpoints

### Auth
- `POST /api/auth/register`
- `POST /api/auth/login`

### Exam
- `POST /api/exam/create` (admin)
- `GET /api/exam/all`
- `GET /api/exam/:id`
- `POST /api/exam/submit` (student)

### Questions
- `POST /api/question/add` (admin)
- `GET /api/question/exam/:examId`

### Results
- `GET /api/result/student/:id`
- `GET /api/result/all` (admin)
- `GET /api/result/students` (admin)
- `GET /api/result/dashboard/admin` (admin)
- `POST /api/result/submit` (student alias)

### Integrity
- `GET /api/integrity/verify` (admin)

### Logs
- `GET /api/logs` (admin)

## Database Models
- User: `name, email, password, role, createdAt`
- Exam: `title, description, duration, startTime, endTime, createdBy`
- Question: `examId, question, options, correctAnswer`
- Result: `studentId, examId, answers, marks, timestamp, previousHash, currentHash, integrityStatus`
- Log: `userId, action, status, timestamp, ip`

## Troubleshooting

### MongoDB Atlas connection failed
- Add current IP in Atlas Network Access whitelist
- Ensure DB user has proper permissions
- Ensure cluster is active

### `EADDRINUSE` on backend port
- Stop process using port `3000` or change `PORT` in `server/.env`
- Keep `client/.env` `VITE_API_URL` aligned with backend port

## Security Notes
- Rotate exposed DB credentials immediately if leaked
- Use strong random `JWT_SECRET`
- Disable public admin registration in production
- Add validation + tests before deployment
