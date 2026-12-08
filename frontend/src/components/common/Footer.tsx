import { Link } from "react-router-dom";
import { SparkleIcon } from "./Icons";

export function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: "1.5rem",
            marginBottom: "1.5rem",
          }}
        >
          <div>
            <div className="brand" style={{ marginBottom: "0.5rem", color: "var(--text)" }}>
              <span className="brand-mark" style={{ width: 28, height: 28 }}>
                <SparkleIcon size={14} />
              </span>
              <span>SkillNest</span>
            </div>
            <p style={{ margin: 0, maxWidth: 280 }}>
              Cohort-based short courses and practical workshops built for rapid career upskilling.
            </p>
          </div>

          <div>
            <div style={{ fontWeight: 700, color: "var(--text)", marginBottom: "0.45rem" }}>Platform</div>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.3rem" }}>
              <Link to="/">Overview</Link>
              <Link to="/courses">Course Catalog</Link>
              <Link to="/login">Student &amp; Admin Portal</Link>
            </div>
          </div>

          <div>
            <div style={{ fontWeight: 700, color: "var(--text)", marginBottom: "0.45rem" }}>Architecture</div>
            <p style={{ margin: 0 }}>
              MongoDB Atlas · TypeScript Express REST API · Zod Validation · JWT Auth · React 18
            </p>
          </div>
        </div>

        <div
          style={{
            borderTop: "1px solid var(--border)",
            paddingTop: "1.1rem",
            display: "flex",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: "0.75rem",
          }}
        >
          <span>© {new Date().getFullYear()} SkillNest Learning Inc. All rights reserved.</span>
          <span>Mini Product Platform Challenge</span>
        </div>
      </div>
    </footer>
  );
}
