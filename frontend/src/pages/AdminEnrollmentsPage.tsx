import { useCallback, useEffect, useState } from "react";
import { api } from "../api/client";
import { SearchIcon } from "../components/common/Icons";
import { StatusBanner } from "../components/common/StatusBanner";
import { useAuth } from "../context/AuthContext";
import type { AdminEnrollment } from "../types";

export function AdminEnrollmentsPage() {
  const { token } = useAuth();
  const [enrollments, setEnrollments] = useState<AdminEnrollment[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadEnrollments = useCallback(() => {
    setLoading(true);
    api
      .adminListEnrollments(token)
      .then((res) => setEnrollments(res.data.enrollments || []))
      .catch((err: unknown) =>
        setError(err instanceof Error ? err.message : "Failed to load enrollments")
      )
      .finally(() => setLoading(false));
  }, [token]);

  useEffect(() => {
    loadEnrollments();
  }, [loadEnrollments]);

  const handleRemove = async (item: AdminEnrollment) => {
    if (
      !window.confirm(
        `Remove ${item.student.name}'s enrollment from "${item.course.title}"?`
      )
    ) {
      return;
    }
    setError("");
    setNotice("");
    try {
      await api.adminRemoveEnrollment(item.id, token);
      setEnrollments((prev) => prev.filter((e) => e.id !== item.id));
      setNotice(`Removed enrollment for ${item.student.email}.`);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to remove enrollment");
    }
  };

  const filtered = enrollments.filter((item) => {
    if (statusFilter && item.status !== statusFilter) return false;
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      item.student.name.toLowerCase().includes(q) ||
      item.student.email.toLowerCase().includes(q) ||
      item.course.title.toLowerCase().includes(q)
    );
  });

  const uniqueStudents = new Set(enrollments.map((e) => e.student.id)).size;
  const completedCount = enrollments.filter((e) => e.status === "completed").length;
  const estRevenue = enrollments.reduce((sum, e) => sum + (e.course.priceInr || 0), 0);

  return (
    <div className="container">
      <div style={{ marginBottom: "1.5rem" }}>
        <span className="badge badge-indigo">Learner Roster</span>
        <h1 style={{ margin: "0.4rem 0 0.2rem", fontSize: "1.85rem" }}>
          Learners &amp; Enrollments
        </h1>
        <p style={{ margin: 0, color: "var(--text-muted)" }}>
          Monitor student sign-ups, module progress, and cohort seat utilization across SkillNest.
        </p>
      </div>

      <div className="stats-strip" style={{ marginBottom: "1.5rem" }}>
        <div className="stat-card">
          <div className="stat-value">{enrollments.length}</div>
          <div className="stat-label">Total Enrollments</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{uniqueStudents}</div>
          <div className="stat-label">Unique Active Learners</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{completedCount}</div>
          <div className="stat-label">Completed Cohorts</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">₹{estRevenue.toLocaleString("en-IN")}</div>
          <div className="stat-label">Gross Tuition Value</div>
        </div>
      </div>

      <StatusBanner type="error" message={error} />
      <StatusBanner type="success" message={notice} />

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
          <strong style={{ fontSize: "0.96rem" }}>Enrollment Records ({filtered.length})</strong>
          <div style={{ display: "flex", gap: "0.65rem", flexWrap: "wrap" }}>
            <div className="input-icon-wrap" style={{ minWidth: "230px" }}>
              <SearchIcon size={15} />
              <input
                aria-label="Search enrollments"
                className="input"
                placeholder="Search learner or course..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <select
              aria-label="Filter enrollment status"
              className="select"
              style={{ width: "auto" }}
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="">All Statuses</option>
              <option value="active">Active</option>
              <option value="completed">Completed</option>
            </select>
          </div>
        </div>

        <div className="table-wrap">
          {loading ? (
            <p style={{ padding: "1.5rem", color: "var(--text-muted)" }}>Loading enrollments...</p>
          ) : filtered.length === 0 ? (
            <p style={{ padding: "1.5rem", color: "var(--text-muted)" }}>
              No enrollment records match your filters.
            </p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Learner</th>
                  <th>Course</th>
                  <th>Category</th>
                  <th>Progress</th>
                  <th>Status</th>
                  <th>Enrolled On</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <strong>{item.student.name}</strong>
                      <div style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>
                        {item.student.email}
                      </div>
                    </td>
                    <td>
                      <strong>{item.course.title}</strong>
                      <div style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>
                        {item.course.instructor}
                      </div>
                    </td>
                    <td>{item.course.category}</td>
                    <td style={{ minWidth: "140px" }}>
                      <div style={{ fontSize: "0.8rem", fontWeight: 600, marginBottom: "0.25rem" }}>
                        {item.progressPercent}%
                      </div>
                      <div className="progress-track">
                        <div
                          className="progress-fill"
                          style={{
                            width: `${item.progressPercent}%`,
                            background: item.progressPercent >= 100 ? "var(--success)" : undefined,
                          }}
                        />
                      </div>
                    </td>
                    <td>
                      <span
                        className={`badge ${item.status === "completed" ? "badge-success" : "badge-neutral"}`}
                      >
                        {item.status}
                      </span>
                    </td>
                    <td>{new Date(item.enrolledAt).toLocaleDateString()}</td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-danger-soft btn-sm"
                        onClick={() => void handleRemove(item)}
                      >
                        Revoke
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
