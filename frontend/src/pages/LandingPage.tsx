import { useEffect, useState } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { api } from "../api/client";
import {
  ArrowRightIcon,
  AwardIcon,
  CheckCircleIcon,
  ClockIcon,
  SparkleIcon,
} from "../components/common/Icons";
import { Reveal } from "../components/common/Reveal";
import { StatusBanner } from "../components/common/StatusBanner";
import { CourseCard } from "../components/courses/CourseCard";
import { useAuth } from "../context/AuthContext";
import type { Course } from "../types";

interface TrackDetail {
  id: string;
  label: string;
  headline: string;
  summary: string;
  duration: string;
  image: string;
  imageAlt: string;
  deliverables: string[];
}

const TRACK_DETAILS: TrackDetail[] = [
  {
    id: "UI/UX Design",
    label: "UI/UX Design",
    headline: "From sticky-note user flows to developer-ready Figma systems",
    summary:
      "Practice real usability audits, responsive grid systems, WCAG contrast checks, and interactive component handoffs reviewed by senior product designers.",
    duration: "2–3 week sprints",
    image: "/images/track-design.jpg",
    imageAlt: "UI/UX wireframe tablet and sketch notebook on light oak studio desk",
    deliverables: [
      "5-screen clickable product prototype",
      "Accessibility & responsive breakpoint audit",
      "Clean component library ready for React",
    ],
  },
  {
    id: "Web Development",
    label: "Full-Stack Web",
    headline: "Ship production MERN apps with real validation & role security",
    summary:
      "Move past toy tutorials. Build modular TypeScript Express APIs with Zod schemas, centralized global error handling, JWT guards, and responsive React workspaces.",
    duration: "4–6 week cohorts",
    image: "/images/track-coding.jpg",
    imageAlt: "Laptop running code editor and analytics dashboard on wooden desk",
    deliverables: [
      "TypeScript REST API with Zod & global error middleware",
      "MongoDB Atlas schema & unique enrollment constraints",
      "Deployed React dashboard on Vercel",
    ],
  },
  {
    id: "AI & Data",
    label: "AI & Analytics",
    headline: "Practical prompting, deterministic guardrails & KPI storytelling",
    summary:
      "Built for analysts, PMs, and engineers who need reliable workflows—from SQL cohort funnels to prompt evaluation harnesses without fluff.",
    duration: "1–4 week sprints",
    image: "/images/hero-cohort.jpg",
    imageAlt: "Small product cohort reviewing notebooks and laptop workflows together",
    deliverables: [
      "Structured prompt & evaluation checklist",
      "Funnel retention SQL dashboard case study",
      "Live peer critique session",
    ],
  },
];

const TESTIMONIALS = [
  {
    quote:
      "I finished the UI/UX Wireframing Sprint in three weeks and walked into my internship interview with a documented 5-screen case study instead of generic Dribbble shots.",
    name: "Aarav Kulkarni",
    role: "Product Design Intern, Bengaluru",
    track: "UI/UX Design",
  },
  {
    quote:
      "The MERN Bootcamp focused on the exact things real teams ask for—Zod validation, clean service layers, and JWT role separation—without dragging on for six months.",
    name: "Neha Deshmukh",
    role: "Associate Frontend Engineer, Pune",
    track: "Web Development",
  },
  {
    quote:
      "Having a dedicated student dashboard to track module milestones kept me accountable after college classes. Finished both SQL Analytics and Prompt Engineering.",
    name: "Karanveer Singh",
    role: "Business Analyst Trainee, Delhi NCR",
    track: "AI & Data",
  },
];

const FAQS = [
  {
    q: "How does the interface change after I log in?",
    a: "Visitors explore this landing page and public catalog. As soon as you sign in, SkillNest transitions into a focused sidebar workspace (with no marketing header or footer) tailored to either Student learning tools or Admin course CRUD.",
  },
  {
    q: "Can I preview both Student and Admin portals right away?",
    a: "Yes. Visit Sign In or Get Started and click the 1-click seeded Student Demo or Admin Demo buttons to explore enrollments, progress tracking, and catalog management immediately.",
  },
  {
    q: "Are the courses, seats, and progress bars backed by a real database?",
    a: "Yes—every cohort, seat count, user account, and progress milestone is persisted live in MongoDB Atlas via our TypeScript Express REST API.",
  },
  {
    q: "How long do SkillNest programs take to complete?",
    a: "Weekend workshops run 1–2 weeks, while deeper full-stack and analytics sprints run 3–6 weeks with clear weekly deliverables.",
  },
];

interface LandingLocationState {
  scrollTo?: string;
}

export function LandingPage() {
  const { isAuthenticated, isAdmin, loading: authLoading } = useAuth();
  const location = useLocation();

  const [courses, setCourses] = useState<Course[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [activeTrackIdx, setActiveTrackIdx] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>("");

  useEffect(() => {
    api
      .listCourses()
      .then((res) => setCourses(res.data.courses || []))
      .catch((err: unknown) => setError(err instanceof Error ? err.message : "Failed to load courses"))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const state = location.state as LandingLocationState | null;
    const scrollTarget = state?.scrollTo;
    if (scrollTarget) {
      setTimeout(() => {
        const el = document.getElementById(scrollTarget);
        if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 80);
    }
  }, [location.state]);

  if (!authLoading && isAuthenticated) {
    return <Navigate to={isAdmin ? "/admin" : "/dashboard"} replace />;
  }

  const activeTrack = TRACK_DETAILS[activeTrackIdx] ?? TRACK_DETAILS[0]!;
  const visibleCourses =
    selectedCategory === "All"
      ? courses.slice(0, 6)
      : courses.filter((c) => c.category === selectedCategory).slice(0, 6);

  return (
    <div id="top" className="container">
      <section className="editorial-hero">
        <Reveal>
          <span className="hero-eyebrow">
            <SparkleIcon size={14} /> Small-Cohort Learning Platform
          </span>
          <h1>
            Learn practical skills you can{" "}
            <span className="serif-accent">actually ship</span> this month.
          </h1>
          <p className="hero-lead">
            SkillNest pairs focused 1–6 week courses and weekend workshops with real mentor feedback
            and a calm, distraction-free workspace to track every milestone.
          </p>

          <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
            <Link to="/register" className="btn btn-primary btn-lg">
              Create Free Account <ArrowRightIcon size={17} />
            </Link>
            <button
              type="button"
              className="btn btn-outline btn-lg"
              onClick={() =>
                document.getElementById("programs")?.scrollIntoView({ behavior: "smooth" })
              }
            >
              Explore Live Cohorts
            </button>
          </div>

          <div className="avatar-stack">
            <div className="avatar-stack-circles" aria-hidden="true">
              <span style={{ background: "#c94a1e" }}>AK</span>
              <span style={{ background: "#0f766e" }}>ND</span>
              <span style={{ background: "#1e3a5f" }}>KS</span>
              <span style={{ background: "#475569" }}>RM</span>
            </div>
            <div style={{ fontSize: "0.86rem", color: "var(--text-secondary)" }}>
              <strong>2,400+ learners</strong> across Design, Full-Stack &amp; Data sprints
            </div>
          </div>
        </Reveal>

        <Reveal delay={120}>
          <div className="hero-media-frame">
            <div className="hero-media-inner">
              <img
                src="/images/hero-cohort.jpg"
                alt="Designers and developers collaborating in a sunlit SkillNest cohort session"
              />
            </div>

            <div className="float-badge float-badge-top">
              <div style={{ display: "flex", alignItems: "center", gap: "0.45rem", fontWeight: 700 }}>
                <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#0f766e" }} />
                Next Cohort Starts Monday
              </div>
              <div style={{ color: "var(--text-muted)", fontSize: "0.76rem" }}>
                Live seats synced with MongoDB
              </div>
            </div>

            <div className="float-badge float-badge-bottom">
              <div style={{ fontWeight: 800, fontSize: "1.02rem", color: "var(--primary)" }}>
                94% Completion Rate
              </div>
              <div style={{ color: "var(--text-muted)", fontSize: "0.76rem" }}>
                1–6 week hands-on sprint format
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      <Reveal>
        <div className="tool-strip">
          <span
            style={{
              fontSize: "0.82rem",
              fontWeight: 600,
              color: "var(--text-muted)",
              textTransform: "uppercase",
              letterSpacing: "0.06em",
            }}
          >
            Tools You Build With
          </span>
          <div className="tool-logos">
            <span>Figma</span>
            <span>React + TypeScript</span>
            <span>Node.js &amp; Express</span>
            <span>MongoDB Atlas</span>
            <span>SQL Analytics</span>
            <span>Vercel &amp; CI/CD</span>
          </div>
        </div>
      </Reveal>

      <section id="tracks" className="landing-section">
        <Reveal>
          <div className="section-header">
            <span className="badge badge-indigo">Curriculum Tracks</span>
            <h2>Pick a focused craft, leave with portfolio proof.</h2>
            <p style={{ margin: 0, color: "var(--text-secondary)" }}>
              Switch domains below to preview real cohort deliverables before you enroll.
            </p>
          </div>
        </Reveal>

        <Reveal delay={80}>
          <div style={{ display: "flex", gap: "0.55rem", flexWrap: "wrap", marginBottom: "1.25rem" }}>
            {TRACK_DETAILS.map((track, idx) => (
              <button
                key={track.id}
                type="button"
                className={`pill-tab ${activeTrackIdx === idx ? "active" : ""}`}
                onClick={() => setActiveTrackIdx(idx)}
              >
                {track.label}
              </button>
            ))}
          </div>

          <div className="track-showcase">
            <div className="track-image-box">
              <img key={activeTrack.image} src={activeTrack.image} alt={activeTrack.imageAlt} />
            </div>

            <div style={{ padding: "0.5rem 0.25rem" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", marginBottom: "0.75rem" }}>
                <span className="badge">{activeTrack.label}</span>
                <span className="badge badge-neutral">
                  <ClockIcon size={13} /> {activeTrack.duration}
                </span>
              </div>
              <h3 style={{ fontSize: "1.55rem", margin: "0 0 0.75rem", lineHeight: 1.2 }}>
                {activeTrack.headline}
              </h3>
              <p style={{ color: "var(--text-secondary)", margin: "0 0 1.25rem" }}>
                {activeTrack.summary}
              </p>

              <div style={{ display: "flex", flexDirection: "column", gap: "0.55rem", marginBottom: "1.5rem" }}>
                {activeTrack.deliverables.map((item) => (
                  <div
                    key={item}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "0.55rem",
                      fontSize: "0.92rem",
                      fontWeight: 500,
                    }}
                  >
                    <span style={{ color: "var(--secondary)", display: "inline-flex" }}>
                      <CheckCircleIcon size={17} />
                    </span>
                    {item}
                  </div>
                ))}
              </div>

              <Link to="/courses" className="btn btn-dark">
                View {activeTrack.label} Cohorts <ArrowRightIcon size={15} />
              </Link>
            </div>
          </div>
        </Reveal>
      </section>

      <section id="how-it-works" className="landing-section">
        <Reveal>
          <div className="section-header">
            <span className="badge">How SkillNest Works</span>
            <h2>Built to take you from browsing to shipping in three steps.</h2>
          </div>
        </Reveal>

        <div className="grid-3">
          <Reveal delay={0}>
            <div className="card card-hover" style={{ height: "100%" }}>
              <span className="step-badge">01</span>
              <h3 style={{ marginTop: 0 }}>Compare Live Cohorts</h3>
              <p style={{ marginBottom: 0, color: "var(--text-muted)", fontSize: "0.94rem" }}>
                Inspect weekly syllabi, instructor details, and real-time seat availability before
                registering.
              </p>
            </div>
          </Reveal>
          <Reveal delay={90}>
            <div className="card card-hover" style={{ height: "100%" }}>
              <span className="step-badge">02</span>
              <h3 style={{ marginTop: 0 }}>Step Into Your Sidebar Workspace</h3>
              <p style={{ marginBottom: 0, color: "var(--text-muted)", fontSize: "0.94rem" }}>
                Signing in switches the entire interface into a clean distraction-free dashboard with
                sidebar navigation for Students or Admins.
              </p>
            </div>
          </Reveal>
          <Reveal delay={180}>
            <div className="card card-hover" style={{ height: "100%" }}>
              <span className="step-badge">03</span>
              <h3 style={{ marginTop: 0 }}>Enroll &amp; Earn Completion Badges</h3>
              <p style={{ marginBottom: 0, color: "var(--text-muted)", fontSize: "0.94rem" }}>
                Reserve seats in one click, log milestone progress from 0% to 100%, and unlock
                verified track completion badges.
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      <section id="programs" className="landing-section">
        <Reveal>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-end",
              flexWrap: "wrap",
              gap: "1rem",
              marginBottom: "1.25rem",
            }}
          >
            <div className="section-header" style={{ marginBottom: 0 }}>
              <span className="badge badge-success">● Live Database Catalog</span>
              <h2>Upcoming Short Courses &amp; Workshops</h2>
            </div>
            <Link to="/courses" className="btn btn-outline btn-sm">
              Open Full Catalog <ArrowRightIcon size={14} />
            </Link>
          </div>
        </Reveal>

        <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", marginBottom: "1.35rem" }}>
          {["All", "UI/UX Design", "Web Development", "AI & Data", "Cloud & DevOps"].map((cat) => (
            <button
              key={cat}
              type="button"
              className={`pill-tab ${selectedCategory === cat ? "active" : ""}`}
              onClick={() => setSelectedCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        <StatusBanner type="error" message={error} />

        {loading ? (
          <div className="grid-3">
            <div className="skeleton" />
            <div className="skeleton" />
            <div className="skeleton" />
          </div>
        ) : visibleCourses.length === 0 ? (
          <div className="card">No courses listed in this category yet.</div>
        ) : (
          <div className="grid-3">
            {visibleCourses.map((course, idx) => (
              <Reveal key={course.id} delay={idx * 60}>
                <CourseCard course={course} />
              </Reveal>
            ))}
          </div>
        )}
      </section>

      <section id="stories" className="landing-section">
        <Reveal>
          <div className="section-header">
            <span className="badge badge-neutral">Learner Outcomes</span>
            <h2>Trusted by students &amp; early-career builders.</h2>
          </div>
        </Reveal>

        <div className="grid-3">
          {TESTIMONIALS.map((item, idx) => (
            <Reveal key={item.name} delay={idx * 80}>
              <article className="testimonial-card" style={{ height: "100%" }}>
                <div>
                  <span className="badge" style={{ marginBottom: "0.85rem" }}>
                    {item.track}
                  </span>
                  <p style={{ margin: 0, color: "var(--text)", fontSize: "0.96rem", lineHeight: 1.65 }}>
                    “{item.quote}”
                  </p>
                </div>
                <div style={{ borderTop: "1px solid var(--border)", paddingTop: "0.9rem" }}>
                  <strong style={{ display: "block", fontSize: "0.92rem" }}>{item.name}</strong>
                  <span style={{ fontSize: "0.82rem", color: "var(--text-muted)" }}>{item.role}</span>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      <section id="faq" className="landing-section">
        <Reveal>
          <div className="section-header">
            <span className="badge badge-neutral">Questions</span>
            <h2>Everything you might want to know before starting.</h2>
          </div>
        </Reveal>

        <Reveal delay={60}>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
            {FAQS.map((item) => (
              <details key={item.q} className="faq-item">
                <summary>
                  <span>{item.q}</span>
                  <span style={{ color: "var(--primary)", fontWeight: 700, fontSize: "1.15rem" }}>
                    +
                  </span>
                </summary>
                <p>{item.a}</p>
              </details>
            ))}
          </div>
        </Reveal>
      </section>

      <Reveal>
        <section className="cta-dark-band">
          <div style={{ maxWidth: "600px" }}>
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "0.45rem",
                fontWeight: 600,
                color: "#fdba74",
                fontSize: "0.85rem",
                marginBottom: "0.5rem",
              }}
            >
              <AwardIcon size={16} /> Ready to step inside?
            </div>
            <h2 style={{ margin: "0 0 0.45rem", fontSize: "clamp(1.5rem, 2.6vw, 2rem)" }}>
              Start your next cohort or preview the Admin Console today.
            </h2>
            <p style={{ margin: 0, color: "#cbd5e1", fontSize: "0.96rem" }}>
              Create a free student account in seconds or use our 1-click seeded demo logins.
            </p>
          </div>
          <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
            <Link to="/register" className="btn btn-primary btn-lg">
              Get Started Free <ArrowRightIcon size={16} />
            </Link>
            <Link
              to="/login"
              className="btn btn-outline btn-lg"
              style={{
                background: "rgba(255,255,255,0.08)",
                color: "#fff",
                borderColor: "rgba(255,255,255,0.22)",
              }}
            >
              Sign In
            </Link>
          </div>
        </section>
      </Reveal>
    </div>
  );
}
