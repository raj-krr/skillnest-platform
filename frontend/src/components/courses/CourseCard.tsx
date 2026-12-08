import { Link } from "react-router-dom";
import type { Course } from "../../types";
import { ArrowRightIcon, ClockIcon, UsersIcon } from "../common/Icons";

export function CourseCard({ course }: { course: Course }) {
  const maxSeats = course.maxSeats || 40;
  const enrolled = course.enrolledCount || 0;
  const seatsLeft = Math.max(0, maxSeats - enrolled);
  const fillPercent = Math.min(100, Math.round((enrolled / maxSeats) * 100));

  const instructorInitials = (course.instructor || "IN")
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <article className="card card-hover course-card">
      <div className="course-card-top">
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "0.5rem",
            marginBottom: "0.65rem",
          }}
        >
          <span className="badge">{course.category}</span>
          <span className="badge badge-neutral">
            {course.format} · {course.level}
          </span>
        </div>

        <h3 style={{ margin: 0, fontSize: "1.14rem", lineHeight: 1.3 }}>{course.title}</h3>
      </div>

      <div className="course-card-body">
        <p style={{ margin: 0, color: "var(--text-muted)", fontSize: "0.92rem", flex: 1 }}>
          {course.shortDescription}
        </p>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            fontSize: "0.84rem",
            color: "var(--text-secondary)",
          }}
        >
          <span style={{ display: "inline-flex", alignItems: "center", gap: "0.45rem" }}>
            <span className="avatar-dot" style={{ width: 24, height: 24, fontSize: "0.68rem" }}>
              {instructorInitials}
            </span>
            {course.instructor}
          </span>
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "0.3rem",
              color: "var(--text-muted)",
            }}
          >
            <ClockIcon size={14} />
            {course.durationWeeks} wk{course.durationWeeks > 1 ? "s" : ""}
          </span>
        </div>

        <div>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              fontSize: "0.78rem",
              color: "var(--text-muted)",
              marginBottom: "0.3rem",
            }}
          >
            <span style={{ display: "inline-flex", alignItems: "center", gap: "0.3rem" }}>
              <UsersIcon size={13} /> {enrolled} enrolled
            </span>
            <span>{seatsLeft} seats left</span>
          </div>
          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${Math.max(8, fillPercent)}%` }} />
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            paddingTop: "0.7rem",
            borderTop: "1px solid var(--border)",
          }}
        >
          <div>
            <span style={{ fontSize: "0.75rem", color: "var(--text-muted)", display: "block" }}>
              Program Fee
            </span>
            <strong style={{ fontSize: "1.08rem" }}>
              {course.priceInr === 0 ? "Free" : `₹${course.priceInr.toLocaleString("en-IN")}`}
            </strong>
          </div>
          <Link to={`/courses/${course.id}`} className="btn btn-primary btn-sm">
            Explore <ArrowRightIcon size={14} />
          </Link>
        </div>
      </div>
    </article>
  );
}
