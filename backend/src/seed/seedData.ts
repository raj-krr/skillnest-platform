import { pathToFileURL } from "node:url";
import { connectDatabase, disconnectDatabase } from "../config/db.js";
import { env } from "../config/env.js";
import { Course } from "../models/Course.model.js";
import { User } from "../models/User.model.js";
import type { CourseCategory, CourseFormat, CourseLevel } from "../types/domain.js";

interface SeedCourse {
  title: string;
  shortDescription: string;
  description: string;
  category: CourseCategory;
  format: CourseFormat;
  level: CourseLevel;
  durationWeeks: number;
  priceInr: number;
  instructor: string;
  syllabus: string[];
  maxSeats: number;
  isPublished: boolean;
}

const SAMPLE_COURSES: SeedCourse[] = [
  {
    title: "UI/UX Wireframing & Prototyping Sprint",
    shortDescription:
      "Master user flows, low-fidelity wireframes, and interactive Figma prototypes in 3 weeks.",
    description:
      "A hands-on short course designed for aspiring product designers. Learn information architecture, WCAG accessibility checks, component libraries, and developer handoff workflows in Figma.",
    category: "UI/UX Design",
    format: "Course",
    level: "Beginner",
    durationWeeks: 3,
    priceInr: 1499,
    instructor: "Ananya Verma",
    syllabus: [
      "Week 1: User Research & Journey Mapping",
      "Week 2: Wireframing & Responsive Grid Systems",
      "Week 3: Interactive Prototyping & Design Handoff",
    ],
    maxSeats: 45,
    isPublished: true,
  },
  {
    title: "Full-Stack MERN Bootcamp for Beginners",
    shortDescription:
      "Build and deploy production-ready REST APIs and React dashboards with JWT auth.",
    description:
      "Learn MongoDB schema modeling, Express middleware architecture, Zod input validation, JWT authentication, and modern React state management by shipping a real capstone app.",
    category: "Web Development",
    format: "Course",
    level: "Intermediate",
    durationWeeks: 6,
    priceInr: 2999,
    instructor: "Rohan Malhotra",
    syllabus: [
      "Modules 1-2: Express Architecture & Global Error Handling",
      "Modules 3-4: MongoDB, Mongoose & JWT Security",
      "Modules 5-6: React Dashboard, State & Cloud Deployment",
    ],
    maxSeats: 60,
    isPublished: true,
  },
  {
    title: "Weekend Workshop: Practical Prompt Engineering",
    shortDescription:
      "Interactive weekend workshop on structured prompting, evals, and AI workflow design.",
    description:
      "Designed for non-technical and technical learners alike. Practice writing reliable system prompts, building deterministic guardrails, and automating everyday workflows safely.",
    category: "AI & Data",
    format: "Workshop",
    level: "Beginner",
    durationWeeks: 1,
    priceInr: 499,
    instructor: "Dr. Kabir Sethi",
    syllabus: [
      "Session 1: Prompt Anatomy & Few-Shot Examples",
      "Session 2: Guardrails, Hallucination Checks & Live Demo",
    ],
    maxSeats: 80,
    isPublished: true,
  },
  {
    title: "Responsive Design & Accessibility (WCAG) Lab",
    shortDescription:
      "Ship mobile-first CSS layouts and keyboard-accessible web interfaces that pass audits.",
    description:
      "Deep dive into CSS Grid, Flexbox, semantic HTML5 landmarks, color contrast ratios, and screen-reader testing so every user can navigate your product effortlessly.",
    category: "UI/UX Design",
    format: "Workshop",
    level: "Intermediate",
    durationWeeks: 2,
    priceInr: 799,
    instructor: "Meera Nair",
    syllabus: [
      "Part 1: Fluid Typography & Mobile-First Breakpoints",
      "Part 2: ARIA Roles, Focus Management & Contrast Testing",
    ],
    maxSeats: 35,
    isPublished: true,
  },
  {
    title: "Data Analytics with SQL & Business Dashboards",
    shortDescription:
      "Turn raw business datasets into executive KPI dashboards using SQL and storytelling.",
    description:
      "Practical analytics track covering relational queries, cohort analysis, metric definitions, and clear visual reporting for product and business teams.",
    category: "AI & Data",
    format: "Course",
    level: "Beginner",
    durationWeeks: 4,
    priceInr: 1999,
    instructor: "Siddharth Rao",
    syllabus: [
      "Week 1: SQL Foundations & Filtering",
      "Week 2: Aggregations, Joins & Funnel Metrics",
      "Week 3-4: KPI Dashboard Design & Case Study",
    ],
    maxSeats: 50,
    isPublished: true,
  },
  {
    title: "Cloud Deployment & CI/CD Essentials",
    shortDescription:
      "Deploy full-stack apps reliably with environment secrets, GitHub Actions, and monitoring.",
    description:
      "Bridge the gap between localhost and production. Configure Vercel, Render, MongoDB Atlas, CORS policies, health checks, and automated CI checks.",
    category: "Cloud & DevOps",
    format: "Workshop",
    level: "Intermediate",
    durationWeeks: 2,
    priceInr: 999,
    instructor: "Vikram Joshi",
    syllabus: [
      "Session 1: Environment Variables, TLS & CORS",
      "Session 2: Automated CI Pipelines & Zero-Downtime Deploys",
    ],
    maxSeats: 40,
    isPublished: true,
  },
  {
    title: "Product Discovery & SaaS Roadmapping",
    shortDescription:
      "Learn customer interviews, opportunity solution trees, and MVP scoping for startups.",
    description:
      "Designed for aspiring PMs and founders. Practice structuring user interviews, writing sharp PRDs, prioritizing features with RICE, and aligning engineering and design.",
    category: "Product & Career",
    format: "Course",
    level: "Beginner",
    durationWeeks: 3,
    priceInr: 1699,
    instructor: "Ishita Kapoor",
    syllabus: [
      "Week 1: Problem Discovery & User Interview Scripts",
      "Week 2: Writing Crisp PRDs & Success Metrics",
      "Week 3: Prioritization & Stakeholder Pitch",
    ],
    maxSeats: 40,
    isPublished: true,
  },
  {
    title: "React Performance & TypeScript Patterns",
    shortDescription:
      "Write maintainable frontend architectures with strict types, custom hooks, and bundle tuning.",
    description:
      "Level up existing React skills with reusable hook patterns, memoization profiling, accessible component composition, and error boundary strategies.",
    category: "Web Development",
    format: "Course",
    level: "Advanced",
    durationWeeks: 4,
    priceInr: 2499,
    instructor: "Rohan Malhotra",
    syllabus: [
      "Week 1: Component Composition & State Modeling",
      "Week 2: Render Profiling & Code Splitting",
      "Week 3-4: Resilient Error Boundaries & API Caching",
    ],
    maxSeats: 35,
    isPublished: true,
  },
  {
    title: "Design Systems & Token Architecture in Figma",
    shortDescription:
      "Build scalable color tokens, typography scales, and multi-brand Figma libraries.",
    description:
      "Create systematic design tokens that translate directly into CSS variables, document component states cleanly, and streamline engineering collaboration.",
    category: "UI/UX Design",
    format: "Course",
    level: "Intermediate",
    durationWeeks: 3,
    priceInr: 1799,
    instructor: "Ananya Verma",
    syllabus: [
      "Week 1: Semantic Color & Spacing Tokens",
      "Week 2: Variant Architecture & Auto Layout",
      "Week 3: Token Sync to CSS Variables",
    ],
    maxSeats: 30,
    isPublished: true,
  },
  {
    title: "Docker Containers & Microservice Basics",
    shortDescription:
      "Package Node.js APIs and databases cleanly using Dockerfiles and Compose.",
    description:
      "Hands-on weekend lab teaching multi-stage Docker builds, container networking, healthchecks, and reproducible local development environments.",
    category: "Cloud & DevOps",
    format: "Workshop",
    level: "Beginner",
    durationWeeks: 2,
    priceInr: 1199,
    instructor: "Vikram Joshi",
    syllabus: [
      "Session 1: Images, Layers & Multi-Stage Builds",
      "Session 2: Docker Compose for Full-Stack Apps",
    ],
    maxSeats: 45,
    isPublished: true,
  },
  {
    title: "Portfolio & Technical Interview Sprint",
    shortDescription:
      "Turn side projects into high-signal case studies and practice live technical walkthroughs.",
    description:
      "Free community cohort helping students refine GitHub READMEs, record crisp 2-minute product demos, and communicate architectural decisions clearly.",
    category: "Product & Career",
    format: "Workshop",
    level: "Beginner",
    durationWeeks: 1,
    priceInr: 0,
    instructor: "Ishita Kapoor",
    syllabus: [
      "Session 1: Case Study Storytelling & Repo Polish",
      "Session 2: Mock Live Walkthrough & Q&A",
    ],
    maxSeats: 120,
    isPublished: true,
  },
  {
    title: "Python & FastAPI for Agentic AI Workflows",
    shortDescription:
      "Build structured multi-stage AI pipelines with Pydantic validation and guardrails.",
    description:
      "Learn how to design deterministic validation layers, prompt-injection defenses, and explainable REST endpoints in Python without overspending on LLM calls.",
    category: "AI & Data",
    format: "Course",
    level: "Intermediate",
    durationWeeks: 4,
    priceInr: 2299,
    instructor: "Dr. Kabir Sethi",
    syllabus: [
      "Week 1: Pydantic Schemas & FastAPI Architecture",
      "Week 2: Multi-Stage Agent Workflows",
      "Week 3-4: Guardrails, Confidence Scoring & Testing",
    ],
    maxSeats: 40,
    isPublished: true,
  },
];

export async function seedDatabaseIfEmpty(syncMissingCourses = false): Promise<void> {
  let admin = await User.findOne({ email: "admin@skillnest.demo" });
  if (!admin) {
    admin = await User.create({
      name: "SkillNest Admin",
      email: "admin@skillnest.demo",
      password: "AdminPass123!",
      role: "admin",
    });
    console.log("Seeded demo admin: admin@skillnest.demo");
  }

  const student = await User.findOne({ email: "student@skillnest.demo" });
  if (!student) {
    await User.create({
      name: "Demo Student",
      email: "student@skillnest.demo",
      password: "StudentPass123!",
      role: "student",
    });
    console.log("Seeded demo student: student@skillnest.demo");
  }

  const existingCourses = await Course.find({}, { title: 1 }).lean();
  if (existingCourses.length === 0) {
    await Course.insertMany(
      SAMPLE_COURSES.map((course) => ({
        ...course,
        createdBy: admin._id,
      }))
    );
    console.log(`Seeded ${SAMPLE_COURSES.length} SkillNest courses`);
  } else if (syncMissingCourses) {
    const existingTitles = new Set(existingCourses.map((c) => c.title));
    const missing = SAMPLE_COURSES.filter((c) => !existingTitles.has(c.title));
    if (missing.length > 0) {
      await Course.insertMany(
        missing.map((course) => ({
          ...course,
          createdBy: admin._id,
        }))
      );
      console.log(`Added ${missing.length} new SkillNest courses`);
    }
  }
}

const invokedDirectly =
  process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;

if (invokedDirectly) {
  connectDatabase(env.MONGO_URI)
    .then(() => seedDatabaseIfEmpty(true))
    .then(() => disconnectDatabase())
    .then(() => {
      console.log("Seed completed.");
      process.exit(0);
    })
    .catch((err: unknown) => {
      console.error("Seed failed:", err);
      process.exit(1);
    });
}
