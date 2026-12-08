# SkillNest UI/UX Design Specification

## 1. Role-Adaptive User Journey Flow

See the full visual system diagram in [docs/architecture.svg](../architecture.svg).

```text
WordPress Marketing Site (Home · About · Courses · Contact)
   │
   ▼
Public Landing Page (/)  ──▶  Public Catalog (/courses)
   │
   ▼  (Click Sign In / Get Started)
Standalone Auth Pages (/login · /register — No Header / No Footer)
   ├─▶ Student JWT ──▶ Student Sidebar Workspace (/dashboard*)
   │                     └─ Overview · My Courses · Milestone Flowchart · Catalog
   └─▶ Admin JWT   ──▶ Admin Sidebar Console (/admin*)
                         └─ Overview · Course CRUD · Learners Roster · Catalog
```

## 2. Design System & Accessibility (WCAG AA)
- **Editorial Palette**: Warm Studio Ivory (`#FBF9F6`) background, Deep Ink (`#121826`) headings/sidebar, Burnt Terracotta (`#C94A1E`) primary actions, Botanical Teal (`#0F766E`) progress/completion accents, and Warm Stone (`#F4EFE8`) muted surfaces.
- **Typography**: `Plus Jakarta Sans` for headings, `Instrument Serif` italic emphasis on hero copy, and `Inter` (`15–16px`, `1.6` line height) for high readability.
- **Motion & Accessibility**: Smooth section scrolling, `IntersectionObserver` scroll reveals honoring `prefers-reduced-motion: reduce`, semantic HTML5 landmarks, keyboard `:focus-visible` rings, and `role="alert"` error banners.
- **Responsive Breakpoints**: Floating bubble navbar collapses into a clean mobile drawer (`<= 900px`); authenticated sidebars slide cleanly from a compact mobile trigger (`<= 920px`).

## 3. Five Wireframe Screens
Open [wireframes.html](./wireframes.html) in a browser to inspect and capture clean screenshots of all 5 required screens:
1. **Landing Page**: Floating bubble navbar, editorial split hero, domain switcher, and live course cards.
2. **Login / Register**: Standalone split-screen authentication pages (`/login` and `/register`) without marketing chrome.
3. **Course Listing**: Category pill tabs, search bar, format/level/sort controls, and responsive course grid.
4. **Course Detail**: Numbered syllabus modules paired with a sticky tuition/seat availability & enrollment sidebar.
5. **Admin Dashboard**: Role-isolated Admin sidebar, KPI cards (including Est. Cohort Revenue), catalog CRUD table (Edit, Clone, Quick Publish toggle, Delete), and Learners & Enrollments view.
