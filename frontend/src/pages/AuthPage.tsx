import { type FormEvent, useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { CheckCircleIcon, ShieldIcon, SparkleIcon } from "../components/common/Icons";
import { StatusBanner } from "../components/common/StatusBanner";
import { useAuth } from "../context/AuthContext";

interface AuthLocationState {
  from?: string;
}

export function AuthPage({ mode = "login" }: { mode?: "login" | "register" }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const { login, register, isAuthenticated, isAdmin, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const locationState = location.state as AuthLocationState | null;

  if (!loading && isAuthenticated) {
    return <Navigate to={isAdmin ? "/admin" : "/dashboard"} replace />;
  }

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const user =
        mode === "login"
          ? await login({ email, password })
          : await register({ name, email, password });

      const fallback = user.role === "admin" ? "/admin" : "/dashboard";
      navigate(locationState?.from || fallback, { replace: true });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Authentication failed");
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (role: "student" | "admin") => {
    setError("");
    if (mode !== "login") {
      navigate("/login", { state: location.state });
    }
    if (role === "admin") {
      setEmail("admin@skillnest.demo");
      setPassword("AdminPass123!");
    } else {
      setEmail("student@skillnest.demo");
      setPassword("StudentPass123!");
    }
  };

  return (
    <div className="auth-standalone">
      <div
        style={{
          maxWidth: "960px",
          width: "100%",
          margin: "0 auto 1.25rem",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <Link to="/" className="brand" aria-label="SkillNest Home">
          <span className="brand-mark" aria-hidden="true">
            <SparkleIcon size={17} />
          </span>
          <span>SkillNest</span>
        </Link>
        <Link to="/" className="btn btn-outline btn-sm">
          ← Back to Home
        </Link>
      </div>

      <div className="auth-split" style={{ width: "100%" }}>
        <aside className="auth-aside">
          <div>
            <span className="hero-pill">
              <SparkleIcon size={14} /> {mode === "login" ? "Member Sign In" : "New Learner Registration"}
            </span>
            <h2 style={{ fontSize: "1.75rem", margin: "1rem 0 0.75rem", lineHeight: 1.2 }}>
              {mode === "login"
                ? "Sign In to Your Sidebar Workspace"
                : "Create Your SkillNest Account"}
            </h2>
            <p style={{ color: "#cbd5e1", fontSize: "0.95rem" }}>
              Protected with JWT authentication, bcrypt password hashing, and strict Zod request
              validation.
            </p>

            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "0.65rem",
                marginTop: "1.5rem",
                fontSize: "0.9rem",
                color: "#e2e8f0",
              }}
            >
              <span style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem" }}>
                <CheckCircleIcon size={16} /> Instant course enrollment &amp; progress tracking
              </span>
              <span style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem" }}>
                <CheckCircleIcon size={16} /> Admin CRUD console for live catalog updates
              </span>
              <span style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem" }}>
                <ShieldIcon size={16} /> Role-based guards prevent privilege escalation
              </span>
            </div>
          </div>

          <div
            style={{
              marginTop: "2rem",
              padding: "1rem",
              borderRadius: "12px",
              background: "rgba(255,255,255,0.06)",
              border: "1px solid rgba(255,255,255,0.12)",
              fontSize: "0.84rem",
              color: "#cbd5e1",
            }}
          >
            “Short, focused cohorts helped our learners ship portfolio-ready MERN and UI/UX projects
            in under a month.”
          </div>
        </aside>

        <div className="card" style={{ padding: "2rem" }}>
          <div
            style={{
              display: "flex",
              gap: "0.5rem",
              marginBottom: "1.35rem",
              background: "var(--surface-muted)",
              padding: "0.3rem",
              borderRadius: "10px",
            }}
          >
            <Link
              to="/login"
              state={location.state}
              className={`btn btn-sm ${mode === "login" ? "btn-primary" : ""}`}
              style={{
                flex: 1,
                background: mode === "login" ? undefined : "transparent",
                color: mode === "login" ? "#fff" : "var(--text-secondary)",
                boxShadow: mode === "login" ? undefined : "none",
              }}
            >
              Sign In
            </Link>
            <Link
              to="/register"
              state={location.state}
              className={`btn btn-sm ${mode === "register" ? "btn-primary" : ""}`}
              style={{
                flex: 1,
                background: mode === "register" ? undefined : "transparent",
                color: mode === "register" ? "#fff" : "var(--text-secondary)",
                boxShadow: mode === "register" ? undefined : "none",
              }}
            >
              Create Account
            </Link>
          </div>

          <h1 style={{ marginTop: 0, marginBottom: "0.35rem", fontSize: "1.45rem" }}>
            {mode === "login" ? "Welcome back" : "Start learning today"}
          </h1>
          <p style={{ marginTop: 0, color: "var(--text-muted)", fontSize: "0.9rem", marginBottom: "1.25rem" }}>
            {mode === "login"
              ? "Sign in with your account or choose a demo role below."
              : "Student accounts get immediate access to catalog enrollment."}
          </p>

          <StatusBanner type="error" message={error} />

          <form onSubmit={(e) => void handleSubmit(e)}>
            {mode === "register" && (
              <div className="form-group">
                <label htmlFor="auth-name">Full Name</label>
                <input
                  id="auth-name"
                  className="input"
                  required
                  minLength={2}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Raj Sharma"
                />
              </div>
            )}

            <div className="form-group">
              <label htmlFor="auth-email">Email Address</label>
              <input
                id="auth-email"
                type="email"
                className="input"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
              />
            </div>

            <div className="form-group">
              <label htmlFor="auth-password">Password</label>
              <input
                id="auth-password"
                type="password"
                className="input"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 8 characters"
              />
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: "100%" }} disabled={submitting}>
              {submitting
                ? "Authenticating..."
                : mode === "login"
                  ? "Sign In to Workspace"
                  : "Create Student Account"}
            </button>
          </form>

          <div
            style={{
              marginTop: "1.5rem",
              paddingTop: "1.1rem",
              borderTop: "1px solid var(--border)",
              fontSize: "0.84rem",
              color: "var(--text-muted)",
            }}
          >
            <div style={{ fontWeight: 600, color: "var(--text-secondary)", marginBottom: "0.55rem" }}>
              1-Click Seeded Demo Accounts:
            </div>
            <div style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap" }}>
              <button type="button" className="btn btn-outline btn-sm" onClick={() => fillDemo("student")}>
                Fill Student Demo
              </button>
              <button type="button" className="btn btn-outline btn-sm" onClick={() => fillDemo("admin")}>
                Fill Admin Demo
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
