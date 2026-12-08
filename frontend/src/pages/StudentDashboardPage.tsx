import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/client";
import {
  ArrowRightIcon,
  CheckCircleIcon,
  PlusIcon,
} from "../components/common/Icons";
import { StatusBanner } from "../components/common/StatusBanner";
import { CourseCard } from "../components/courses/CourseCard";
import { MilestonesVisualView } from "../components/dashboard/MilestonesVisualView";
import { useAuth } from "../context/AuthContext";
import type { Course, Enrollment } from "../types";

export function StudentDashboardPage({
  section = "overview",
}: {
  section?: "overview" | "courses" | "milestones";
}) {
  const { user, token } = useAuth();
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [recommended, setRecommended] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const fetchDashboardData = useCallback(() => {
    setLoading(true);
    Promise.all([api.myEnrollments(token), api.listCourses()])
      .then(([enrRes, courseRes]) => {
        const myItems = enrRes.data.enrollments || [];
        setEnrollments(myItems);
        const enrolledIds = new Set(myItems.map((e) => e.course?.id));
        const available = (courseRes.data.courses || [])
          .filter((c) => !enrolledIds.has(c.id))
          .slice(0, 3);
        setRecommended(available);
      })
      .catch((err: unknown) =>
        setError(err instanceof Error ? err.message : "Failed to load dashboard")
      )
      .finally(() => setLoading(false));
  }, [token]);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  const handleSetProgress = async (enrollment: Enrollment, targetPercent: number) => {
    setError("");
    setUpdatingId(enrollment.id);
    try {
      const res = await api.updateProgress(enrollment.id, targetPercent, token);
      setEnrollments((prev) =>
        prev.map((item) =>
          item.id === enrollment.id ? { ...item, ...res.data.enrollment } : item
        )
      );
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to update progress");
    } finally {
      setUpdatingId(null);
    }
  };

  const handleProgressBump = async (enrollment: Enrollment) => {
    const nextProgress = Math.min(100, (enrollment.progressPercent || 0) + 25);
    await handleSetProgress(enrollment, nextProgress);
  };

  const handleUnenroll = async (enrollmentId: string) => {
    setError("");
    setNotice("");
    try {
      await api.unenroll(enrollmentId, token);
      setEnrollments((prev) => prev.filter((item) => item.id !== enrollmentId));
      setNotice("Removed course from your learning workspace.");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to unenroll");
    }
  };

  const completedList = enrollments.filter((e) => e.progressPercent >= 100);
  const avgProgress = enrollments.length
    ? Math.round(
        enrollments.reduce((sum, e) => sum + (e.progressPercent || 0), 0) / enrollments.length
      )
    : 0;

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
          <h1 style={{ margin: "0 0 0.2rem", fontSize: "1.85rem" }}>
            {section === "milestones"
              ? "Progress & Milestones"
              : section === "courses"
                ? "My Enrolled Courses"
                : `Welcome back, ${user?.name}`}
          </h1>
          <p style={{ margin: 0, color: "var(--text-muted)" }}>
            {section === "milestones"
              ? "Track module completion and review finished cohorts."
              : "Manage active cohorts, update progress, and discover new tracks."}
          </p>
        </div>
        <Link to="/courses" className="btn btn-primary">
          <PlusIcon size={16} /> Browse Catalog
        </Link>
      </div>

      <div className="stats-strip" style={{ marginBottom: "1.75rem" }}>
        <div className="stat-card">
          <div className="stat-value">{enrollments.length}</div>
          <div className="stat-label">Enrolled Programs</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{completedList.length}</div>
          <div className="stat-label">Completed Tracks</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{avgProgress}%</div>
          <div className="stat-label">Average Completion</div>
        </div>
      </div>

      <StatusBanner type="error" message={error} />
      <StatusBanner type="success" message={notice} />

      {loading ? (
        <div className="grid-3">
          <div className="skeleton" />
          <div className="skeleton" />
        </div>
      ) : section === "milestones" ? (
        <MilestonesVisualView
          enrollments={enrollments}
          onSetProgress={handleSetProgress}
          updatingId={updatingId}
        />
      ) : (
        <>
          {enrollments.length === 0 ? (
            <div
              className="card"
              style={{ textAlign: "center", padding: "2.75rem 1.5rem", marginBottom: "2rem" }}
            >
              <h3 style={{ marginTop: 0 }}>You have no active enrollments yet</h3>
              <p style={{ color: "var(--text-muted)", maxWidth: 420, margin: "0 auto 1.25rem" }}>
                Pick any course below or explore the full catalog to enroll with one click.
              </p>
              <Link to="/courses" className="btn btn-primary">
                Explore Course Catalog <ArrowRightIcon size={15} />
              </Link>
            </div>
          ) : (
            <div className="grid-3" style={{ marginBottom: "2.25rem" }}>
              {enrollments.map((item) => (
                <article key={item.id} className="card card-hover course-card">
                  <div className="course-card-top">
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        marginBottom: "0.5rem",
                      }}
                    >
                      <span className="badge">{item.course.category}</span>
                      <span
                        className={`badge ${item.status === "completed" ? "badge-success" : "badge-neutral"}`}
                      >
                        {item.status === "completed" ? "Completed" : "In Progress"}
                      </span>
                    </div>
                    <h3 style={{ margin: 0, fontSize: "1.12rem" }}>{item.course.title}</h3>
                  </div>

                  <div className="course-card-body">
                    <p style={{ margin: 0, color: "var(--text-muted)", fontSize: "0.88rem" }}>
                      Instructor: <strong>{item.course.instructor}</strong> ·{" "}
                      {item.course.durationWeeks} weeks
                    </p>

                    <div>
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          fontSize: "0.82rem",
                          marginBottom: "0.35rem",
                        }}
                      >
                        <span style={{ color: "var(--text-muted)" }}>Module Progress</span>
                        <strong>{item.progressPercent}%</strong>
                      </div>
                      <div className="progress-track">
                        <div
                          className="progress-fill"
                          style={{
                            width: `${item.progressPercent}%`,
                            background:
                              item.progressPercent >= 100
                                ? "linear-gradient(90deg, #16a34a, #15803d)"
                                : undefined,
                          }}
                        />
                      </div>
                    </div>

                    <div
                      style={{
                        display: "flex",
                        gap: "0.5rem",
                        marginTop: "auto",
                        paddingTop: "0.5rem",
                        flexWrap: "wrap",
                      }}
                    >
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        disabled={item.progressPercent >= 100 || updatingId === item.id}
                        onClick={() => void handleProgressBump(item)}
                      >
                        {item.progressPercent >= 100 ? (
                          <>
                            <CheckCircleIcon size={14} /> Completed
                          </>
                        ) : (
                          "+25% Progress"
                        )}
                      </button>
                      <Link to={`/courses/${item.course.id}`} className="btn btn-outline btn-sm">
                        Details
                      </Link>
                      <button
                        type="button"
                        className="btn btn-danger-soft btn-sm"
                        onClick={() => void handleUnenroll(item.id)}
                      >
                        Unenroll
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}

          {section === "overview" && recommended.length > 0 && (
            <section>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: "1rem",
                }}
              >
                <h2 style={{ margin: 0, fontSize: "1.35rem" }}>Recommended Next Cohorts</h2>
                <Link to="/courses" className="btn btn-outline btn-sm">
                  View All <ArrowRightIcon size={14} />
                </Link>
              </div>
              <div className="grid-3">
                {recommended.map((course) => (
                  <CourseCard key={course.id} course={course} />
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}
