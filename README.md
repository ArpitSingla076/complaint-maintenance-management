# UpKeep — Smart Complaint & Maintenance Management System

A full MERN-stack platform for colleges, hostels, offices, apartment societies, and hospitals to
digitally manage maintenance complaints — replacing phone calls, WhatsApp threads, and paper
registers with a tracked, real-time workflow.

## Roles
- **User** — submits complaints (with photos), tracks status in real time, gets notified, leaves feedback after resolution.
- **Technician** — sees assigned tasks, accepts them, posts progress notes, uploads completion photos, marks resolved.
- **Admin** — manages users/technicians, views all complaints, assigns technicians, sets priority, views analytics, exports CSV reports.

## Stack
**Backend:** Node.js, Express, MongoDB/Mongoose, JWT (access + refresh), Cloudinary, Socket.io, Nodemailer, Multer
**Frontend:** React (Vite), React Router, Context API, Axios, Socket.io-client, Recharts, Tailwind CSS, lucide-react

---

## Project structure

```
complaint-management-system/
├── server/                    Express API
│   ├── config/                 db, cloudinary, socket.io setup
│   ├── models/                  User, Complaint, Feedback, Notification
│   ├── controllers/             auth, users, complaints, technician, analytics, notifications
│   ├── routes/
│   ├── middleware/              JWT auth, RBAC, multer upload, error handler
│   ├── utils/                   token generation, email sending, notification helper
│   └── server.js
└── client/                    React app (Vite)
    └── src/
        ├── components/          DashboardLayout, ComplaintTicket, StatusPill, ProtectedRoute
        ├── context/              AuthContext (session, login/register/logout, socket lifecycle)
        ├── services/             api.js (axios + auto token refresh), socket.js
        └── pages/
            ├── Login.jsx, Register.jsx, ComplaintDetail.jsx (shared, role-aware), NotFound.jsx
            ├── User/               Dashboard, NewComplaint, MyComplaints
            ├── Technician/         Dashboard, AssignedComplaints
            └── Admin/              Dashboard (Overview), AllComplaints, ManageUsers, Analytics
```

---

## Setup

### 1. Backend

```bash
cd server
npm install
cp .env.example .env
```

Fill in `.env`:
- `MONGO_URI` — local MongoDB or a free MongoDB Atlas cluster
- `JWT_ACCESS_SECRET` / `JWT_REFRESH_SECRET` — any long random strings
- Cloudinary credentials (free tier at cloudinary.com) — needed for image uploads
- SMTP credentials — a Gmail account with an **app password** works for dev (regular password won't work with 2FA)

```bash
npm run dev
```

Server runs on `http://localhost:5000`. Confirm with `GET /api/health`.

### 2. Frontend

```bash
cd client
npm install
cp .env.example .env    # defaults already point to localhost:5000, edit if different
npm run dev
```

App runs on `http://localhost:5173`.

### 3. Try it out

1. Go to `http://localhost:5173/register` → creates a `user` account, redirects to the user dashboard.
2. Submit a complaint with photos from **New Complaint**.
3. To test the technician/admin flow, you need an admin account. The *first* admin has to be created directly in MongoDB, since public registration only ever creates `user` accounts by design:
   ```js
   // In mongo shell / Compass, after registering a normal user, promote them:
   db.users.updateOne({ email: "you@example.com" }, { $set: { role: "admin" } })
   ```
4. Log in as that admin → go to **Users & Technicians** → create a technician account (this sends them a welcome email with their temp password, if SMTP is configured).
5. As admin, open the pending complaint → **Assign technician**.
6. Log in as the technician → accept the task → post a progress update → upload completion photos → mark resolved.
7. Log back in as the original user → the complaint now shows "resolved" in real time (Socket.io push, no refresh needed) → leave a star rating + comment.
8. Back on the admin side, check **Analytics** for the charts and **All Complaints** → **Export CSV report**.

---

## Design notes
The UI leans into an "operations control room" feel rather than a generic dashboard template:
ink-navy sidebar, a signature "ticket stub" complaint card with a dashed priority color bar down
the left edge (a nod to the paper work-order registers this app replaces), and a monospace face
(IBM Plex Mono) reserved for IDs, timestamps, and status labels to keep operational data legible
and distinct from prose.

## Security notes
- Access tokens live in memory (React state), not localStorage, to reduce XSS blast radius.
- Refresh tokens are httpOnly cookies, unreadable to JS.
- Public registration always creates `role: "user"` — technician/admin accounts can only be created by an existing admin, closing off privilege escalation via the public API.
- All complaint/technician/analytics/user-management routes are protected by JWT + role-based middleware (`protect` + `authorize(...)`).

## Known limitations / good next steps
- No automated test suite yet (Jest + Supertest for API, React Testing Library for client would be the natural additions).
- No pagination UI on the frontend lists yet (backend already supports `page`/`limit` params).
- No password reset flow (forgot-password email + token) — straightforward to add on top of the existing Nodemailer setup.
- Rate limiting is currently only applied to `/api/auth`; consider extending to complaint creation if abuse becomes a concern.
- For production, put the app behind HTTPS (required for secure cookies) and set `NODE_ENV=production`.
