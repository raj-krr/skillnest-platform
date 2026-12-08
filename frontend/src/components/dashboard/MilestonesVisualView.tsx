import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import type { Enrollment } from "../../types";
import { AwardIcon, CheckCircleIcon } from "../common/Icons";

interface MilestoneStage {
  pct: number;
  title: string;
  subtitle: string;
}

const MILESTONE_STAGES: MilestoneStage[] = [
  { pct: 0, title: "Enrolled", subtitle: "Cohort seat reserved" },
  { pct: 25, title: "Foundations", subtitle: "Core concepts & setup" },
  { pct: 50, title: "Guided Build", subtitle: "Hands-on lab exercises" },
  { pct: 75, title: "Capstone", subtitle: "Project review ready" },
  { pct: 100, title: "Certified", subtitle: "Track completed" },
];

interface MilestonesVisualViewProps {
  enrollments: Enrollment[];
  onSetProgress: (enrollment: Enrollment, targetPercent: number) => Promise<void>;
  updatingId: string | null;
}

export function MilestonesVisualView({
  enrollments,
  onSetProgress,
  updatingId,
}: MilestonesVisualViewProps) {
  const [selectedId, setSelectedId] = useState<string | null>(enrollments[0]?.id ?? null);

  useEffect(() => {
    if (!enrollments.length) {
      setSelectedId(null);
      return;
    }
    if (!enrollments.some((e) => e.id === selectedId)) {
      setSelectedId(enrollments[0]?.id ?? null);
    }
  }, [enrollments, selectedId]);

  if (!enrollments.length) {
    return (
      <div className="card" style={{ textAlign: "center", padding: "3rem 1.5rem" }}>
        <h3 style={{ marginTop: 0 }}>No Learning Roadmap Active Yet</h3>
        <p style={{ color: "var(--text-muted)", maxWidth: 460, margin: "0 auto 1.25rem" }}>
          Enroll in at least one course or workshop to unlock your interactive milestone flowchart,
          skill mastery ring, and completion certificates.
        </p>
        <Link to="/courses" className="btn btn-primary">
          Explore Course Catalog
        </Link>
      </div>
    );
  }

  const activeEnrollment = enrollments.find((e) => e.id === selectedId) || enrollments[0];
  const progress = activeEnrollment?.progressPercent || 0;

  const avgProgress = Math.round(
    enrollments.reduce((sum, e) => sum + (e.progressPercent || 0), 0) / enrollments.length
  );
  const completedCount = enrollments.filter((e) => e.progressPercent >= 100).length;

  const radius = 62;
  const circumference = 2 * Math.PI * radius;
  const strokeOffset = circumference - (avgProgress / 100) * circumference;

  const categoryStats = enrollments.reduce<Record<string, { total: number; count: number }>>(
    (acc, item) => {
      const cat = item.course.category || "General";
      if (!acc[cat]) acc[cat] = { total: 0, count: 0 };
      acc[cat].total += item.progressPercent || 0;
      acc[cat].count += 1;
      return acc;
    },
    {}
  );

  const lineFillPercent = Math.round((progress / 100) * 80);

  return (
    <div>
      <div className="milestone-overview-grid">
        <div className="card" style={{ textAlign: "center" }}>
          <h2 style={{ margin: "0 0 0.85rem", fontSize: "1.1rem" }}>Overall Mastery Ring</h2>
          <div className="donut-wrap">
            <svg width="156" height="156" viewBox="0 0 156 156" aria-hidden="true">
              <circle
                cx="78"
                cy="78"
                r={radius}
                fill="none"
                stroke="#f4efe8"
                strokeWidth="14"
              />
              <circle
                cx="78"
                cy="78"
                r={radius}
                fill="none"
                stroke="url(#masteryGrad)"
                strokeWidth="14"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeOffset}
                transform="rotate(-90 78 78)"
                style={{ transition: "stroke-dashoffset 0.5s ease" }}
              />
              <defs>
                <linearGradient id="masteryGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#0f766e" />
                  <stop offset="100%" stopColor="#c94a1e" />
                </linearGradient>
              </defs>
            </svg>
            <div className="donut-center">
              <div
                style={{
                  fontSize: "1.75rem",
                  fontWeight: 800,
                  fontFamily: "Plus Jakarta Sans, sans-serif",
                  lineHeight: 1.1,
                }}
              >
                {avgProgress}%
              </div>
              <div style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>Avg Mastery</div>
            </div>
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "space-around",
              borderTop: "1px solid var(--border)",
              paddingTop: "0.85rem",
              fontSize: "0.84rem",
            }}
          >
            <div>
              <strong>{enrollments.length}</strong>
              <div style={{ color: "var(--text-muted)" }}>Tracks</div>
            </div>
            <div>
              <strong style={{ color: "var(--secondary)" }}>{completedCount}</strong>
              <div style={{ color: "var(--text-muted)" }}>Certified</div>
            </div>
            <div>
              <strong style={{ color: "var(--primary)" }}>{enrollments.length - completedCount}</strong>
              <div style={{ color: "var(--text-muted)" }}>In Progress</div>
            </div>
          </div>
        </div>

        <div
          className="card"
          style={{ display: "flex", flexDirection: "column", justifyContent: "space-between" }}
        >
          <div>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "1rem",
              }}
            >
              <h2 style={{ margin: 0, fontSize: "1.1rem" }}>Skill Domain Breakdown</h2>
              <span className="badge badge-neutral">Live Completion</span>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              {Object.entries(categoryStats).map(([category, info]) => {
                const pct = Math.round(info.total / info.count);
                return (
                  <div key={category}>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        fontSize: "0.88rem",
                        marginBottom: "0.3rem",
                      }}
                    >
                      <span style={{ fontWeight: 600 }}>
                        {category}{" "}
                        <span style={{ color: "var(--text-muted)", fontWeight: 400 }}>
                          ({info.count} {info.count === 1 ? "course" : "courses"})
                        </span>
                      </span>
                      <strong>{pct}%</strong>
                    </div>
                    <div className="progress-track" style={{ height: "10px" }}>
                      <div
                        className="progress-fill"
                        style={{
                          width: `${Math.max(4, pct)}%`,
                          background:
                            pct >= 100
                              ? "var(--secondary)"
                              : "linear-gradient(90deg, #0f766e, #c94a1e)",
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <p style={{ margin: "1.25rem 0 0", fontSize: "0.83rem", color: "var(--text-muted)" }}>
            Tip: Click any milestone circle in the interactive flowchart below to jump directly to a
            checkpoint and sync with MongoDB.
          </p>
        </div>
      </div>

      <div className="card" style={{ marginBottom: "1.5rem" }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "0.75rem",
            marginBottom: "1rem",
          }}
        >
          <div>
            <span className="badge badge-indigo">Interactive Journey Flowchart</span>
            <h2 style={{ margin: "0.4rem 0 0.15rem", fontSize: "1.25rem" }}>
              {activeEnrollment.course.title}
            </h2>
            <span style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>
              Instructor: {activeEnrollment.course.instructor} · {activeEnrollment.course.durationWeeks} weeks
            </span>
          </div>

          <div style={{ display: "flex", gap: "0.45rem", flexWrap: "wrap" }}>
            {enrollments.map((enr) => (
              <button
                key={enr.id}
                type="button"
                className={`pill-tab ${enr.id === activeEnrollment.id ? "active" : ""}`}
                onClick={() => setSelectedId(enr.id)}
              >
                {enr.course.title.length > 26
                  ? `${enr.course.title.slice(0, 24)}…`
                  : enr.course.title}
              </button>
            ))}
          </div>
        </div>

        <div className="flowchart-nodes">
          <div className="flowchart-line-bg" />
          <div className="flowchart-line-fill" style={{ width: `${lineFillPercent}%` }} />

          {MILESTONE_STAGES.map((stage, index) => {
            const isDone = progress >= stage.pct && (stage.pct > 0 || progress > 0);
            const nextStage = MILESTONE_STAGES[index + 1];
            const isCurrent =
              (progress === stage.pct && progress < 100) ||
              (progress > stage.pct && nextStage !== undefined && progress < nextStage.pct);

            const stateClass = progress >= 100 || isDone ? "done" : isCurrent ? "current" : "";
            const syllabusLabel = activeEnrollment.course.syllabus?.[index - 1];

            return (
              <div key={stage.pct} className="flow-step">
                <button
                  type="button"
                  disabled={updatingId === activeEnrollment.id}
                  onClick={() => void onSetProgress(activeEnrollment, stage.pct)}
                  className={`flow-node-btn ${stateClass}`}
                  title={`Set progress to ${stage.pct}%`}
                >
                  {stateClass === "done" ? <CheckCircleIcon size={20} /> : `${stage.pct}%`}
                </button>

                <div className={`flow-step-card ${stateClass}`}>
                  <strong style={{ display: "block", fontSize: "0.84rem" }}>{stage.title}</strong>
                  <span style={{ color: "var(--text-muted)", fontSize: "0.75rem" }}>
                    {syllabusLabel || stage.subtitle}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="card">
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "1rem",
          }}
        >
          <h2 style={{ margin: 0, fontSize: "1.15rem" }}>Completion Certificates</h2>
          <span className="badge badge-success">
            {completedCount} of {enrollments.length} Unlocked
          </span>
        </div>

        <div className="grid-3">
          {enrollments.map((item) => {
            const unlocked = item.progressPercent >= 100;
            return (
              <div key={item.id} className={`certificate-card ${unlocked ? "" : "locked"}`}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span className={`badge ${unlocked ? "badge-success" : "badge-neutral"}`}>
                    {unlocked ? "✓ Verified Badge" : `${100 - item.progressPercent}% remaining`}
                  </span>
                  <AwardIcon size={20} />
                </div>
                <strong style={{ fontSize: "1rem" }}>{item.course.title}</strong>
                <span style={{ fontSize: "0.82rem", color: "var(--text-muted)" }}>
                  {unlocked
                    ? `Awarded upon 100% completion · ${item.course.instructor}`
                    : "Complete all flowchart milestones above to unlock this certificate."}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
