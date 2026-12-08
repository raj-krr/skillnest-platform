# SkillNest — Short Courses & Workshops Platform

A production-grade, full-stack **TypeScript MERN** web platform built for the SMARRTIF AI *UI/UX and Web Developer Intern* assignment. SkillNest pairs a high-craft public marketing landing page with a role-isolated sidebar SaaS workspace—giving **Students** interactive milestone roadmaps and one-click enrollment, and giving **Admins** full catalog CRUD, cloning, visibility toggles, and learner enrollment governance.

---

## Live Deployed Links

| Service | Live URL |
| --- | --- |
| **Frontend Application (Vercel)** | https://skillnest-platform-one.vercel.app/ |
| **Backend REST API (Render)** | https://skillnest-platform.onrender.com/ |
| **API Health Check** | https://skillnest-platform.onrender.com/api/v1/health |
| **GitHub Repository** | https://github.com/raj-krr/skillnest-platform |

---

## Key Highlights & Implemented Features

### 1. Role-Adaptive Frontend Architecture
- **Public Marketing Landing Page (`/`)**:
  - Floating rounded-bubble navbar with smooth scroll-spy navigation (`Home`, `Tracks`, `How It Works`, `Programs`, `Stories`, `FAQ`, `Catalog`).
  - Editorial daylight split hero with bespoke local imagery (`public/images/`), interactive curriculum track switcher (`UI/UX Design`, `Full-Stack Web`, `AI & Analytics`), live MongoDB course preview with category filter pills, learner testimonials, and an interactive FAQ accordion.
  - Scroll-reveal animations powered by `IntersectionObserver` (`Reveal.jsx`), respecting `prefers-reduced-motion`.
- **Standalone Authentication Pages (`/login` & `/register`)**:
  - Dedicated full-viewport split authentication pages (no marketing header or footer) with 1-click seeded demo login helpers.
- **Student Sidebar Workspace (`/dashboard*`)** *(strictly separated from Admin routes)*:
  - **Overview** (`/dashboard`): Active learner KPIs, enrolled cohort cards, and recommended next programs.
  - **My Enrolled Courses** (`/dashboard/my-courses`): Progress controls (`+25% Progress`), course details link, and unenrollment.
  - **Browse Catalog** (`/courses`): Live search, category pills, format/level filters, and sorting (`Newest`, `Most Enrolled`, `Price: Low/High`).
  - **Progress & Milestones** (`/dashboard/milestones`): Visual **SVG Overall Mastery Ring**, domain completion bars, an **interactive 5-stage Learning Journey Flowchart** (`0% Enrolled → 25% Foundations → 50% Guided Build → 75% Capstone → 100% Certified`) synced live to MongoDB, and unlocked completion certificates.
  - **Account & Security** (`/dashboard/account`): Verified profile details, JWT scope overview, and sign-out.
- **Admin Governance Console (`/admin*`)** *(zero student-only navigation)*:
  - **Admin Overview** (`/admin`): Total offerings, published live count, active enrollments, estimated cohort revenue (`₹`), domain breakdown bars, and top-enrolling cohorts leaderboard.
  - **Manage Courses (CRUD)** (`/admin/courses`): Searchable, filterable catalog table with **Create Course**, **Edit**, **Clone Course**, **One-Click Publish/Draft Toggle**, and **Delete** (cascading cleanly to enrollments).
  - **Learners & Enrollments** (`/admin/enrollments`): Full student roster showing learner details, module progress bars, completion status, gross tuition value, and admin revocation controls.
  - **Catalog Preview** (`/courses`) & **Account & Security** (`/admin/account`).

---

## System Architecture

![SkillNest System Architecture](docs/architecture.svg)

```text
  [WordPress Site] ──▶ [React 18 Frontend (Vercel)]
                             │
                             ├─ Logged Out ──▶ Public Landing (/) & Standalone (/login, /register)
                             ├─ Student    ──▶ Student Sidebar (/dashboard*, Interactive Flowchart)
                             └─ Admin      ──▶ Admin Sidebar (/admin*, Course CRUD & Learner Roster)
                                                    │
                                       HTTPS + Bearer JWT
                                                    ▼
                               [Express REST API /api/v1 (Render)]
                                 ├─ Security Edge (Helmet · CORS · Rate Limiter)
                                 ├─ JWT & Role Guards (requireAuth · requireRole)
                                 ├─ Zod Validation Middleware (.strict() schemas)
                                 ├─ Routes ─▶ Controllers ─▶ Services ─▶ Mongoose
                                 └─ Global Error Handler (error.middleware.js)
                                                    │
                                                    ▼
                                       [MongoDB Atlas (skillnest DB)]
```

---

## Project Structure

```text
skillnest-platform/
├── .gitignore
├── README.md
├── backend/
│   ├── .env.example
│   ├── package.json
│   ├── tsconfig.json                # Strict TypeScript config (ES2022 + NodeNext)
│   ├── tests/
│   │   └── api.test.ts              # 10 automated TS tests (Zod, GlobalErrorHandler, RBAC, CORS, 404)
│   └── src/
│       ├── app.ts                   # Express app (helmet, cors, JSON limit, routes, 404, globalErrorHandler)
│       ├── server.ts                # Bootstrap DB, optional auto-seed, graceful port & signal handling
│       ├── types/domain.ts          # Shared interfaces & Express Request user augmentation
│       ├── config/                  # Zod-validated env loader & Mongoose connection helper
│       ├── controllers/             # Thin typed HTTP controllers wrapped in asyncHandler
│       ├── middlewares/             # auth, global error handler, notFound, Zod validate middleware
│       ├── models/                  # Typed User, Course, Enrollment Mongoose schemas
│       ├── routes/                  # /health, /auth, /courses, /enrollments
│       ├── seed/seedData.ts         # Idempotent TS seed: Admin, Student, and 12 SkillNest courses
│       ├── services/                # Business logic, seat caps, admin roster aggregation
│       ├── utils/                   # ApiError, ApiResponse<T>, asyncHandler
│       └── validators/              # Strict Zod schemas & inferred TS input types
├── frontend/
│   ├── .env.example
│   ├── tsconfig.json                # Strict React TSX TypeScript configuration
│   ├── vite.config.ts
│   ├── vercel.json                  # SPA rewrite rules for deep routes
│   ├── public/images/               # Local studio imagery (hero-cohort, track-design, track-coding)
│   └── src/
│       ├── types/index.ts           # Shared frontend domain types (Course, User, Enrollment, AdminEnrollment)
│       ├── api/client.ts            # Typed fetch wrapper with JWT injection & error parsing
│       ├── context/AuthContext.tsx  # Persistent typed JWT auth context & role flags
│       ├── components/
│       │   ├── common/              # Navbar, Footer, Icons, ProtectedRoute, Reveal, StatusBanner
│       │   ├── courses/             # CourseCard, CourseFormModal (Create/Edit/Clone)
│       │   ├── dashboard/           # MilestonesVisualView (Donut ring + Flowchart + Certificates)
│       │   └── layout/              # PublicLayout, WorkspaceLayout, AdaptiveLayout, Sidebar
│       └── pages/                   # LandingPage, AuthPage, CourseListingPage, CourseDetailPage,
│                                    # StudentDashboardPage, AdminDashboardPage, AdminEnrollmentsPage, AccountPage
└── docs/
    ├── architecture.svg             # Full system architecture diagram
    ├── wireframes/
    │   ├── wireframes.html          # Browser-viewable 5-screen wireframe showcase
    │   └── ui-ux-wireframes.md      # Design tokens, WCAG notes, and user flow
    ├── wordpress-guide.md           # 4-page WordPress marketing site guide & copy
    ├── deployment-guide.md          # MongoDB Atlas + Render + Vercel deployment steps
    └── submission-pdf-outline.md    # 10-page PDF structure & 2-minute video walkthrough script
```

---

## Backend Engineering & Error-Handling Standards

- **Centralized Global Error Handler** ([error.middleware.ts](backend/src/middlewares/error.middleware.ts)):
  | Error Source | HTTP Status | Error Code | Behavior |
  | --- | --- | --- | --- |
  | Custom operational `ApiError` | Custom (`4xx`/`5xx`) | Custom code | Structured JSON envelope |
  | `ZodError` schema violation | `400 Bad Request` | `VALIDATION_ERROR` | Field-level issue array |
  | Malformed JSON body (`SyntaxError`) | `400 Bad Request` | `MALFORMED_JSON` | Clean error response |
  | Mongoose `CastError` | `400 Bad Request` | `INVALID_ID` | Invalid ObjectId handling |
  | Mongoose `ValidationError` | `400 Bad Request` | `SCHEMA_VALIDATION_ERROR` | Schema constraint summary |
  | MongoDB duplicate key (`11000`) | `409 Conflict` | `DUPLICATE_RESOURCE` | Prevents duplicate emails/enrollments |
  | `JsonWebTokenError` / `TokenExpiredError` | `401 Unauthorized` | `INVALID_TOKEN` / `TOKEN_EXPIRED` | Rejects tampered/expired JWTs |
  | Uncaught server exceptions | `500 Internal Server Error` | `INTERNAL_SERVER_ERROR` | Stack trace hidden outside `development` |
- **Security Hardening**:
  - `helmet` HTTP security headers and configurable `CORS_ORIGIN`.
  - `express-rate-limit` on `/api/v1/auth/*` (40 requests / 15 min window).
  - Strict Zod `.strict()` schemas on `/auth/register` preventing privilege-escalation (`role: "admin"` rejected).
  - Password hashing via `bcryptjs` and compound unique index `{ user: 1, course: 1 }` on enrollments.

---

## API Reference (`/api/v1`)

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/health` | Public | API & MongoDB connection readiness check |
| `POST` | `/auth/register` | Public | Register a student account (returns JWT) |
| `POST` | `/auth/login` | Public | Authenticate user (returns JWT + user profile) |
| `GET` | `/auth/me` | Authenticated | Retrieve current authenticated user |
| `GET` | `/courses` | Public / Optional Admin | List courses with `search`, `category`, `level`, `format`, `sort`, `includeDrafts` |
| `GET` | `/courses/:id` | Public | Get full course details, syllabus & remaining seats |
| `POST` | `/courses` | Admin Only | Create a new course or workshop |
| `PUT` | `/courses/:id` | Admin Only | Update course fields or toggle publish status |
| `DELETE` | `/courses/:id` | Admin Only | Delete a course and cascade-remove its enrollments |
| `GET` | `/enrollments/my` | Authenticated | List caller's enrolled courses & progress |
| `POST` | `/enrollments` | Authenticated | Enroll in a course (prevents duplicates & overbooking) |
| `PATCH` | `/enrollments/:id/progress` | Authenticated | Update progress (`0–100%`; marks `completed` at `100%`) |
| `DELETE` | `/enrollments/:id` | Authenticated | Unenroll from a course |
| `GET` | `/enrollments/admin/all` | Admin Only | List all platform enrollments with student & course info |
| `DELETE` | `/enrollments/admin/:id` | Admin Only | Revoke a student enrollment |

---

## Local Development Setup

### 1. Backend API
```bash
cd backend
cp .env.example .env       # Set MONGO_URI, JWT_SECRET, PORT=5001, CORS_ORIGIN=http://localhost:5173
npm install
npm run seed               # Idempotently seeds Admin, Student, and 12 courses
npm run dev                # Starts API at http://localhost:5001
```

### 2. Frontend App
```bash
cd frontend
cp .env.example .env       # Set VITE_API_BASE_URL=http://localhost:5001/api/v1
npm install
npm run dev                # Starts Vite dev server at http://localhost:5173
```

### 3. Run Type Checks, Automated Tests & Production Builds
```bash
# Backend typecheck, compiled build & automated tests (10 tests)
cd backend
npm run typecheck
npm run build
npm test

# Frontend typecheck & production Vite bundle
cd ../frontend
npm run typecheck
npm run build
```

---

## Demo Credentials (Seeded)

| Role | Email | Password | Workspace Landing |
| --- | --- | --- | --- |
| **Admin** | `admin@skillnest.demo` | `AdminPass123!` | `/admin` (Admin Overview, Course CRUD, Learners & Enrollments) |
| **Student** | `student@skillnest.demo` | `StudentPass123!` | `/dashboard` (My Courses, Interactive Flowchart, Catalog) |

---

## Supporting Assignment Documentation

- **UI/UX Wireframes (5 Screens)**: [docs/wireframes/wireframes.html](docs/wireframes/wireframes.html) & [docs/wireframes/ui-ux-wireframes.md](docs/wireframes/ui-ux-wireframes.md)
- **WordPress Marketing Guide**: [docs/wordpress-guide.md](docs/wordpress-guide.md)
- **Deployment Guide (Atlas + Render + Vercel)**: [docs/deployment-guide.md](docs/deployment-guide.md)
- **PDF Submission Outline & Video Script**: [docs/submission-pdf-outline.md](docs/submission-pdf-outline.md)
