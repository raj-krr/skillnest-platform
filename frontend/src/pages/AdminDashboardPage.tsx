import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/client";
import { ArrowRightIcon, PlusIcon, SearchIcon } from "../components/common/Icons";
import { StatusBanner } from "../components/common/StatusBanner";
import { CourseFormModal } from "../components/courses/CourseFormModal";
import { useAuth } from "../context/AuthContext";
import type { Course, CoursePayload } from "../types";

export function AdminDashboardPage({ mode = "overview" }: { mode?: "overview" | "courses" }) {
  const { token } = useAuth();
  const [courses, setCourses] = useState<Course[]>([]);
  const [filterText, setFilterText] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [modalError, setModalError] = useState("");

  const loadCourses = useCallback(() => {
    setLoading(true);
    api
      .listCourses({ includeDrafts: "true" }, token)
      .then((res) => setCourses(res.data.courses || []))
      .catch((err: unknown) =>
        setError(err instanceof Error ? err.message : "Failed to load catalog")
      )
      .finally(() => setLoading(false));
  }, [token]);

  useEffect(() => {
    loadCourses();
  }, [loadCourses]);

  const openCreate = () => {
    setEditingCourse(null);
    setModalError("");
    setModalOpen(true);
  };

  const openEdit = (course: Course) => {
    setEditingCourse(course);
    setModalError("");
    setModalOpen(true);
  };

  const openClone = (course: Course) => {
    setEditingCourse({
      ...course,
      id: "",
      isClone: true,
      title: `${course.title} (Cohort Copy)`,
      isPublished: false,
    });
    setModalError("");
    setModalOpen(true);
  };

  const handleSave = async (payload: CoursePayload) => {
    setSubmitting(true);
    setModalError("");
    setNotice("");
    try {
      if (editingCourse && editingCourse.id && !editingCourse.isClone) {
        const res = await api.updateCourse(editingCourse.id, payload, token);
        setCourses((prev) =>
          prev.map((c) => (c.id === editingCourse.id ? res.data.course : c))
        );
        setNotice(`Updated "${res.data.course.title}".`);
      } else {
        const res = await api.createCourse(payload, token);
        setCourses((prev) => [res.data.course, ...prev]);
        setNotice(`Created "${res.data.course.title}".`);
      }
      setModalOpen(false);
    } catch (err: unknown) {
      setModalError(err instanceof Error ? err.message : "Failed to save course");
    } finally {
      setSubmitting(false);
    }
  };

  const handleTogglePublish = async (course: Course) => {
    setError("");
    setNotice("");
    try {
      const res = await api.updateCourse(
        course.id,
        { isPublished: !course.isPublished },
        token
      );
      setCourses((prev) => prev.map((c) => (c.id === course.id ? res.data.course : c)));
      setNotice(
        res.data.course.isPublished
          ? `Published "${course.title}" to live catalog.`
          : `Moved "${course.title}" to Drafts.`
      );
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to update visibility");
    }
  };

  const handleDelete = async (course: Course) => {
    if (!window.confirm(`Delete "${course.title}" and remove its enrollments?`)) {
      return;
    }
    setError("");
    setNotice("");
    try {
      await api.deleteCourse(course.id, token);
      setCourses((prev) => prev.filter((c) => c.id !== course.id));
      setNotice(`Deleted "${course.title}".`);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to delete course");
    }
  };

  const filtered = courses.filter((c) => {
    if (categoryFilter && c.category !== categoryFilter) return false;
    if (statusFilter === "published" && !c.isPublished) return false;
    if (statusFilter === "draft" && c.isPublished) return false;
    if (!filterText.trim()) return true;
    const q = filterText.toLowerCase();
    return (
      c.title.toLowerCase().includes(q) ||
      c.category.toLowerCase().includes(q) ||
      c.instructor.toLowerCase().includes(q)
    );
  });

  const totalEnrollments = courses.reduce((sum, c) => sum + (c.enrolledCount || 0), 0);
  const estRevenue = courses.reduce(
    (sum, c) => sum + (c.enrolledCount || 0) * (c.priceInr || 0),
    0
  );
  const categoryBreakdown = courses.reduce<Record<string, number>>((acc, c) => {
    acc[c.category] = (acc[c.category] || 0) + 1;
    return acc;
  }, {});
  const topCourses = [...courses]
    .sort((a, b) => (b.enrolledCount || 0) - (a.enrolledCount || 0))
    .slice(0, 4);

  return (
    <div className="container">
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "1rem",
          marginBottom: "1.5rem",
        }}
      >
        <div>
          <span className="badge badge-indigo">Admin Governance</span>
          <h1 style={{ margin: "0.4rem 0 0.2rem", fontSize: "1.85rem" }}>
            {mode === "courses" ? "Manage Courses (CRUD)" : "Admin Platform Overview"}
          </h1>
          <p style={{ margin: 0, color: "var(--text-muted)" }}>
            Create, clone, toggle visibility, edit, or delete SkillNest cohorts in MongoDB.
          </p>
        </div>
        <div style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap" }}>
          {mode === "overview" && (
            <Link to="/admin/enrollments" className="btn btn-outline">
              View Learners <ArrowRightIcon size={15} />
            </Link>
          )}
          <button type="button" className="btn btn-primary" onClick={openCreate}>
            <PlusIcon size={16} /> Create Course
          </button>
        </div>
      </div>

      <div className="stats-strip" style={{ marginBottom: "1.5rem" }}>
        <div className="stat-card">
          <div className="stat-value">{courses.length}</div>
          <div className="stat-label">Total Catalog Offerings</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{courses.filter((c) => c.isPublished).length}</div>
          <div className="stat-label">Published Live</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{totalEnrollments}</div>
          <div className="stat-label">Active Enrollments</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">₹{estRevenue.toLocaleString("en-IN")}</div>
          <div className="stat-label">Est. Cohort Revenue</div>
        </div>
      </div>

      <StatusBanner type="error" message={error} />
      <StatusBanner type="success" message={notice} />

      {mode === "overview" && (
        <div className="grid-2" style={{ marginBottom: "1.75rem" }}>
          <div className="card">
            <h2 style={{ marginTop: 0, fontSize: "1.15rem" }}>Courses by Domain</h2>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
              {Object.entries(categoryBreakdown).map(([cat, count]) => (
                <div key={cat}>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      fontSize: "0.88rem",
                      marginBottom: "0.25rem",
                    }}
                  >
                    <span>{cat}</span>
                    <strong>{count}</strong>
                  </div>
                  <div className="progress-track">
                    <div
                      className="progress-fill"
                      style={{
                        width: `${Math.round((count / Math.max(1, courses.length)) * 100)}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="card">
            <h2 style={{ marginTop: 0, fontSize: "1.15rem" }}>Top Enrolling Cohorts</h2>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.65rem" }}>
              {topCourses.map((c) => (
                <div
                  key={c.id}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    padding: "0.55rem 0.75rem",
                    borderRadius: "10px",
                    background: "var(--surface-subtle)",
                    fontSize: "0.88rem",
                  }}
                >
                  <span style={{ fontWeight: 600 }}>{c.title}</span>
                  <span className="badge badge-neutral">
                    {c.enrolledCount || 0} / {c.maxSeats}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <div className="card" style={{ padding: 0, overflow: "hidden" }}>
        <div
          style={{
            padding: "1rem 1.25rem",
            borderBottom: "1px solid var(--border)",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "0.75rem",
          }}
        >
          <strong style={{ fontSize: "0.96rem" }}>Catalog Inventory ({filtered.length})</strong>
          <div style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap" }}>
            <div className="input-icon-wrap" style={{ minWidth: "220px" }}>
              <SearchIcon size={15} />
              <input
                aria-label="Filter admin table"
                className="input"
                placeholder="Filter courses..."
                value={filterText}
                onChange={(e) => setFilterText(e.target.value)}
              />
            </div>
            <select
              aria-label="Filter by category"
              className="select"
              style={{ width: "auto" }}
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              <option value="">All Domains</option>
              <option value="Web Development">Web Development</option>
              <option value="UI/UX Design">UI/UX Design</option>
              <option value="AI & Data">AI &amp; Data</option>
              <option value="Product & Career">Product &amp; Career</option>
              <option value="Cloud & DevOps">Cloud &amp; DevOps</option>
            </select>
            <select
              aria-label="Filter by status"
              className="select"
              style={{ width: "auto" }}
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="">All Status</option>
              <option value="published">Published</option>
              <option value="draft">Drafts</option>
            </select>
          </div>
        </div>

        <div className="table-wrap">
          {loading ? (
            <p style={{ padding: "1.5rem", color: "var(--text-muted)" }}>Loading catalog...</p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Program</th>
                  <th>Category</th>
                  <th>Format</th>
                  <th>Fee</th>
                  <th>Capacity</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((course) => (
                  <tr key={course.id}>
                    <td>
                      <strong>{course.title}</strong>
                      <div style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>
                        {course.instructor} · {course.durationWeeks} wks
                      </div>
                    </td>
                    <td>{course.category}</td>
                    <td>{course.format}</td>
                    <td>
                      {course.priceInr === 0 ? "Free" : `₹${course.priceInr.toLocaleString("en-IN")}`}
                    </td>
                    <td>
                      {course.enrolledCount || 0} / {course.maxSeats}
                    </td>
                    <td>
                      <button
                        type="button"
                        onClick={() => void handleTogglePublish(course)}
                        className={`badge ${course.isPublished ? "badge-success" : "badge-neutral"}`}
                        style={{ cursor: "pointer" }}
                        title="Click to toggle Published / Draft"
                      >
                        {course.isPublished ? "● Published" : "Draft"}
                      </button>
                    </td>
                    <td>
                      <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap" }}>
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          onClick={() => openEdit(course)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          onClick={() => openClone(course)}
                        >
                          Clone
                        </button>
                        <button
                          type="button"
                          className="btn btn-danger-soft btn-sm"
                          onClick={() => void handleDelete(course)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      <CourseFormModal
        isOpen={modalOpen}
        initialCourse={editingCourse}
        onClose={() => setModalOpen(false)}
        onSubmit={handleSave}
        submitting={submitting}
        error={modalError}
      />
    </div>
  );
}
