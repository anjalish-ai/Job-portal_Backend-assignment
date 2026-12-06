# Job & Internship Portal

A full-stack MERN web app connecting candidates with employers. Employers publish jobs and internships and manage applicants. Candidates search, apply with a PDF resume and track their application status.

- Live site: https://job-portalbackend-assignment-client.vercel.app
- Backend API: https://job-portal-backend-assignment.onrender.com/api
- Note: the backend is on a free plan, so the first request can take about 50 seconds.

## Features

- Register, login and logout with bcrypt password hashing and JWT
- Role-based access (candidate, employer and admin), enforced on the backend
- Employer: company profile, create, view and delete jobs, view applicants and resumes, set status (shortlisted, interview, rejected)
- Candidate: search and filter jobs, apply once per job with a PDF resume and cover note, track applications
- Notifications to the candidate when the status changes
- Admin: platform counts, list and delete users, list and remove jobs
- Validation, duplicate-application protection, loading and empty states, pagination

## Tech stack

- Frontend: React (Vite), React Router, Axios
- Backend: Node.js, Express 5, Mongoose
- Database: MongoDB Atlas
- Auth and uploads: JWT, bcryptjs, multer
- Hosting: Vercel (client), Render (server)

## Folder structure

    client/   React app (src/pages, src/api.js)
    server/   controllers, middleware, models, routes, index.js

## Setup

1. Clone the repo.
2. Backend:

        cd server
        npm install
        npx nodemon index.js
   Create `server/.env` with these names:

      Create the admin account once with: node createAdmin.js admin@example.com Admin@1234

        PORT=5050
        MONGO_URI=your_mongodb_atlas_connection_string
        JWT_SECRET=a_long_random_string

3. Frontend:

        cd client
        npm install
        npm run dev

   For deployment set `VITE_API_URL` to your backend URL plus `/api`.
   Locally it defaults to `http://localhost:5050/api`.

## Database models

- User (name, email, passwordHash, role)
- Company (ownerId, name, description, website)
- Job (companyId, title, description, type, location, skills, salary, deadline, status)
- Application (jobId, candidateId, coverNote, resume, status) with a unique index on jobId and candidateId
- Notification (userId, message, readAt)

## API endpoints

Auth
- POST /api/auth/register
- POST /api/auth/login

Company (employer only)
- GET /api/company/me
- PUT /api/company/me

Jobs
- GET /api/jobs (search, type, location, page)
- GET /api/jobs/:id
- POST /api/jobs (employer)
- PUT /api/jobs/:id (owner employer)
- DELETE /api/jobs/:id (owner employer)

Applications (login required)
- POST /api/applications/job/:jobId (candidate, PDF upload)
- GET /api/applications/mine (candidate)
- GET /api/applications/job/:jobId (job owner)
- PATCH /api/applications/:id/status (job owner)
- GET /api/applications/:id/resume (applicant or job owner)
- GET /api/applications/notifications
Admin (admin only)
- GET /api/admin/stats, /api/admin/users, /api/admin/jobs
- DELETE /api/admin/users/:id, /api/admin/jobs/:id

## Demo accounts

- Employer: employer@example.com / Demo@1234
- Candidate: candidate@example.com / Demo@1234
- Admin: admin@example.com / Admin@1234

## Not implemented yet

Forgot/reset password, candidate profile page, and mark-as-read for notifications.

## Credits

Built with help from Claude (AI) for code guidance and frontend. Libraries used: React, Express, Mongoose, multer, bcryptjs, jsonwebtoken, axios, react-router-dom.
