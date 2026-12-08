import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api } from "../api/client";
import {
  ArrowRightIcon,
  CheckCircleIcon,
  ClockIcon,
  UsersIcon,
} from "../components/common/Icons";
import { StatusBanner } from "../components/common/StatusBanner";
import { useAuth } from "../context/AuthContext";
import type { Course } from "../types";

export function CourseDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { isAuthenticated, isAdmin, token } = useAuth();
  const navigate = useNavigate();

  const [course, setCourse] = useState<Course | null>(null);
  const [alreadyEnrolled, setAlreadyEnrolled] = useState(false);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    if (!id) return undefined;
    let active = true;
    setLoading(true);
    setError("");
    api
      .getCourse(id)
      .then((res) => {
        if (active) setCourse(res.data.course);
      })
      .catch((err: unknown) => {
        if (active) setError(err instanceof Error ? err.message : "Course not found");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  useEffect(() => {
    if (!id || !isAuthenticated || !token || isAdmin) {
      setAlreadyEnrolled(false);
      return;
    }
    api
      .myEnrollments(token)
      .then((res) => {
        const enrolled = (res.data.enrollments || []).some((item) => item.course?.id === id);
        setAlreadyEnrolled(enrolled);
      })
      .catch(() => {});
  }, [id, isAuthenticated, isAdmin, token]);

  const handleEnroll = async () => {
    if (!id) return;
    if (!isAuthenticated) {
      navigate("/login", { state: { from: `/courses/${id}` } });
      return;
    }
    setError("");
    setSuccess("");
    setEnrolling(true);
    try {
      await api.enroll(id, token);
      setAlreadyEnrolled(true);
      setSuccess("Enrolled successfully! Track your progress inside My Learning.");
      setCourse((prev) =>
        prev ? { ...prev, enrolledCount: (prev.enrolledCount || 0) + 1 } : prev
      );
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Enrollment failed");
    } finally {
      setEnrolling(false);
    }
  };

  if (loading) {
    return (
      <div className="container">
        <div className="skeleton" style={{ height: "340px" }} />
      </div>
    );
  }

  if (!course) {
    return (
      <div className="container">
        <StatusBanner type="error" message={error || "Course not found"} />
        <Link to="/courses" className="btn btn-outline">
          Back to Catalog
        </Link>
      </div>
    );
  }

  const maxSeats = course.maxSeats || 40;
  const enrolled = course.enrolledCount || 0;
  const seatsLeft = Math.max(0, maxSeats - enrolled);
  const fillPercent = Math.min(100, Math.round((enrolled / maxSeats) * 100));

  return (
    <div className="container">
      <Link
        to="/courses"
        className="nav-link"
        style={{ display: "inline-flex", marginBottom: "1rem", paddingLeft: 0 }}
      >
        ← Back to Course Catalog
      </Link>

      <StatusBanner type="error" message={error} />
      <StatusBanner type="success" message={success} />

      <div className="detail-layout">
        <div className="card" style={{ padding: "2rem" }}>
          <div style={{ display: "flex", gap: "0.5rem", marginBottom: "0.85rem", flexWrap: "wrap" }}>
            <span className="badge">{course.category}</span>
            <span className="badge badge-indigo">{course.format}</span>
            <span className="badge badge-neutral">{course.level}</span>
          </div>

          <h1 style={{ marginTop: 0, fontSize: "2rem", lineHeight: 1.2 }}>{course.title}</h1>
          <p style={{ color: "var(--text-secondary)", fontSize: "1.03rem" }}>{course.description}</p>

          <hr style={{ border: "none", borderTop: "1px solid var(--border)", margin: "1.5rem 0" }} />

          <h2 style={{ fontSize: "1.25rem", marginTop: 0 }}>Program Syllabus</h2>
          {course.syllabus?.length ? (
            <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
              {course.syllabus.map((item, idx) => (
                <div
                  key={item}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "0.85rem",
                    padding: "0.85rem 1rem",
                    borderRadius: "12px",
                    background: "var(--surface-subtle)",
                    border: "1px solid var(--border)",
                  }}
                >
                  <span
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: "8px",
                      background: "var(--primary-soft)",
                      color: "var(--primary)",
                      fontWeight: 800,
                      fontSize: "0.82rem",
                      display: "grid",
                      placeItems: "center",
                      flexShrink: 0,
                    }}
                  >
                    {idx + 1}
                  </span>
                  <span style={{ fontWeight: 500 }}>{item}</span>
                </div>
              ))}
            </div>
          ) : (
            <p style={{ color: "var(--text-muted)" }}>
              Syllabus modules will be shared upon enrollment.
            </p>
          )}
        </div>

        <aside className="card" style={{ position: "sticky", top: "90px", padding: "1.65rem" }}>
          <span style={{ fontSize: "0.8rem", fontWeight: 600, color: "var(--text-muted)" }}>
            Cohort Tuition
          </span>
          <div
            style={{
              fontSize: "2.15rem",
              fontWeight: 800,
              fontFamily: "Plus Jakarta Sans, sans-serif",
              margin: "0.15rem 0 1rem",
            }}
          >
            {course.priceInr === 0 ? "Free" : `₹${course.priceInr.toLocaleString("en-IN")}`}
          </div>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "0.65rem",
              marginBottom: "1.25rem",
              fontSize: "0.92rem",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span style={{ color: "var(--text-muted)" }}>Instructor</span>
              <strong>{course.instructor}</strong>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span
                style={{
                  color: "var(--text-muted)",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "0.3rem",
                }}
              >
                <ClockIcon size={14} /> Duration
              </span>
              <strong>{course.durationWeeks} weeks</strong>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span
                style={{
                  color: "var(--text-muted)",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "0.3rem",
                }}
              >
                <UsersIcon size={14} /> Availability
              </span>
              <strong>
                {seatsLeft} / {maxSeats} seats left
              </strong>
            </div>
            <div className="progress-track">
              <div className="progress-fill" style={{ width: `${Math.max(8, fillPercent)}%` }} />
            </div>
          </div>

          {isAdmin ? (
            <Link to="/admin/courses" className="btn btn-dark btn-lg" style={{ width: "100%" }}>
              Manage in Admin Console <ArrowRightIcon size={16} />
            </Link>
          ) : alreadyEnrolled ? (
            <Link to="/dashboard" className="btn btn-dark btn-lg" style={{ width: "100%" }}>
              Enrolled — Open My Learning <ArrowRightIcon size={16} />
            </Link>
          ) : (
            <button
              type="button"
              className="btn btn-primary btn-lg"
              style={{ width: "100%" }}
              disabled={enrolling || seatsLeft === 0}
              onClick={() => void handleEnroll()}
            >
              {seatsLeft === 0
                ? "Cohort Full"
                : enrolling
                  ? "Confirming Seat..."
                  : isAuthenticated
                    ? "Enroll in Cohort"
                    : "Sign In to Enroll"}
            </button>
          )}

          <div
            style={{
              marginTop: "1.25rem",
              paddingTop: "1rem",
              borderTop: "1px solid var(--border)",
              display: "flex",
              flexDirection: "column",
              gap: "0.45rem",
              fontSize: "0.84rem",
              color: "var(--text-muted)",
            }}
          >
            <span style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem" }}>
              <CheckCircleIcon size={15} /> Instant dashboard access
            </span>
            <span style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem" }}>
              <CheckCircleIcon size={15} /> Live progress tracking &amp; project review
            </span>
          </div>
        </aside>
      </div>
    </div>
  );
}
