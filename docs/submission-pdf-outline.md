# Submission PDF Outline (Max 10 Pages) & Video Script

## Recommended 9-Page PDF Structure

- **Page 1 — Cover, Live Links & Demo Credentials:**
  - Assignment title (*SkillNest — Mini Product Platform Challenge*), your name, live WordPress URL, live Vercel MERN Frontend URL (`https://skillnest-platform-one.vercel.app/`), live Render Backend URL (`https://skillnest-platform.onrender.com/api/v1/health`), GitHub repository link (`https://github.com/raj-krr/skillnest-platform`).
  - Seeded login credentials (`admin@skillnest.demo` / `AdminPass123!` and `student@skillnest.demo` / `StudentPass123!`).
- **Pages 2–3 — UI/UX Design & 5-Screen Wireframes:**
  - User journey diagram + screenshots of all 5 wireframe screens from `docs/wireframes/wireframes.html` (or Figma):
    1. Landing Page
    2. Login / Register
    3. Course Listing
    4. Course Detail Page
    5. Admin Dashboard
  - Color palette (`#FBF9F6` studio ivory, `#C94A1E` terracotta, `#0F766E` teal, `#121826` ink), floating bubble navbar rationale, and WCAG AA accessibility notes.
- **Page 4 — WordPress Marketing Website (4 Pages):**
  - Screenshots of your live **Home, About, Courses, Contact** WordPress pages, theme/plugin choices, and how the *Courses* CTA links seamlessly into the MERN platform.
- **Pages 5–6 — MERN Architecture, Validation & Error Handling:**
  - Modular folder structure (`routes → validators → controllers → services → models`).
  - Zod schema validation (`validate.middleware.js`), role isolation (`requireRole`), and centralized global error handler (`error.middleware.js` covering `ApiError`, `ZodError`, `CastError`, duplicate key `11000`, JWT errors).
  - Screenshot/output of `npm test` (9/9 passing automated tests).
- **Pages 7–8 — Live Application Screenshots (Role-Adaptive Experience):**
  - **Public Landing Page**: Editorial hero, floating bubble navbar, interactive track showcase, live MongoDB catalog (12 courses).
  - **Standalone `/login` & `/register` Pages**: Full-viewport distraction-free authentication.
  - **Student Sidebar Workspace**: Overview, My Enrolled Courses, and **Progress & Milestones** (interactive 5-stage Learning Journey Flowchart + SVG Mastery Ring + Certificates).
  - **Admin Sidebar Console**: Strict admin-only sidebar, Overview KPIs & revenue, Course CRUD (Create/Edit/Clone/Quick Publish/Delete), and **Learners & Enrollments** roster.
- **Page 9 — Technical Decisions & Next Steps:**
  - Why role-isolated layouts (Public Marketing vs. Standalone Auth vs. Role-Specific Sidebar Workspace), why compound unique `{ user, course }` indexes prevent double-enrollment, and future roadmap ideas (Stripe payments, live video embeds).

---

## 2.5-Minute Video Walkthrough Script (Mandatory: 1–3 Mins Max)

- **0:00–0:20 — Intro & Wireframes:** Briefly introduce SkillNest and show the 5 UI/UX wireframes + user journey.
- **0:20–0:45 — WordPress Marketing Site:** Walk through the live 4-page WordPress site (Home, About, Courses, Contact) and click the CTA button that opens the deployed MERN application.
- **0:45–1:30 — Landing Page & Student Workspace:** Scroll through the SkillNest landing page (floating bubble navbar smooth scroll, interactive tracks, 12 live courses), open standalone `/login`, sign in with the Student demo button, enroll in a course, and demonstrate the **Progress & Milestones** interactive flowchart + SVG mastery ring.
- **1:30–2:15 — Admin Console & CRUD:** Sign out, sign in as Admin, show that student options are hidden in the Admin sidebar, demonstrate **Create / Edit / Clone / Quick Publish / Delete** on courses, and open **Learners & Enrollments** to show the newly enrolled student live.
- **2:15–2:35 — Engineering & Wrap-Up:** Briefly show `error.middleware.js` + `npm test` passing, share live URLs, and thank the SMARRTIF AI team.
