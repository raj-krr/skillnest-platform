import { useEffect, useState } from "react";
import { api } from "../api/client";
import { SearchIcon } from "../components/common/Icons";
import { StatusBanner } from "../components/common/StatusBanner";
import { CourseCard } from "../components/courses/CourseCard";
import type { Course, CourseListParams } from "../types";

const CATEGORIES = [
  "",
  "Web Development",
  "UI/UX Design",
  "AI & Data",
  "Cloud & DevOps",
  "Product & Career",
];

export function CourseListingPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [level, setLevel] = useState("");
  const [format, setFormat] = useState("");
  const [sort, setSort] = useState<NonNullable<CourseListParams["sort"]>>("newest");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    api
      .listCourses({ search, category, level, format, sort })
      .then((res) => {
        if (active) setCourses(res.data.courses || []);
      })
      .catch((err: unknown) => {
        if (active) setError(err instanceof Error ? err.message : "Failed to load catalog");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [search, category, level, format, sort]);

  return (
    <div className="container">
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
        <div>
          <span className="badge">SkillNest Catalog</span>
          <h1 style={{ margin: "0.45rem 0 0.25rem", fontSize: "1.95rem" }}>
            Explore Courses &amp; Workshops
          </h1>
          <p style={{ margin: 0, color: "var(--text-muted)" }}>
            Filter live offerings synced from MongoDB Atlas.
          </p>
        </div>
        {!loading && (
          <span className="badge badge-neutral">
            Showing {courses.length} program{courses.length === 1 ? "" : "s"}
          </span>
        )}
      </div>

      <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", marginBottom: "1rem" }}>
        {CATEGORIES.map((cat) => (
          <button
            key={cat || "all"}
            type="button"
            className={`pill-tab ${category === cat ? "active" : ""}`}
            onClick={() => setCategory(cat)}
          >
            {cat || "All Categories"}
          </button>
        ))}
      </div>

      <div
        className="card filter-bar"
        style={{
          marginBottom: "1.75rem",
          padding: "1rem",
        }}
      >
        <div className="input-icon-wrap">
          <SearchIcon size={16} />
          <input
            aria-label="Search courses"
            className="input"
            placeholder="Search by title, topic, or instructor..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select
          aria-label="Filter by format"
          className="select"
          value={format}
          onChange={(e) => setFormat(e.target.value)}
        >
          <option value="">All Formats</option>
          <option value="Course">Course</option>
          <option value="Workshop">Workshop</option>
        </select>
        <select
          aria-label="Filter by level"
          className="select"
          value={level}
          onChange={(e) => setLevel(e.target.value)}
        >
          <option value="">All Levels</option>
          <option value="Beginner">Beginner</option>
          <option value="Intermediate">Intermediate</option>
          <option value="Advanced">Advanced</option>
        </select>
        <select
          aria-label="Sort courses"
          className="select"
          value={sort}
          onChange={(e) => setSort(e.target.value as NonNullable<CourseListParams["sort"]>)}
        >
          <option value="newest">Sort: Newest</option>
          <option value="popular">Sort: Most Enrolled</option>
          <option value="price_asc">Price: Low to High</option>
          <option value="price_desc">Price: High to Low</option>
        </select>
      </div>

      <StatusBanner type="error" message={error} />

      {loading ? (
        <div className="grid-3">
          <div className="skeleton" />
          <div className="skeleton" />
          <div className="skeleton" />
        </div>
      ) : courses.length === 0 ? (
        <div className="card" style={{ textAlign: "center", padding: "2.5rem" }}>
          <h3 style={{ marginTop: 0 }}>No courses match these filters</h3>
          <p style={{ color: "var(--text-muted)" }}>
            Try clearing your search or switching category pills.
          </p>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => {
              setSearch("");
              setCategory("");
              setLevel("");
              setFormat("");
              setSort("newest");
            }}
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid-3">
          {courses.map((course) => (
            <CourseCard key={course.id} course={course} />
          ))}
        </div>
      )}
    </div>
  );
}
