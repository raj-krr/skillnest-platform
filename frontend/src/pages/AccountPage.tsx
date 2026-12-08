import { useNavigate } from "react-router-dom";
import { CheckCircleIcon, LogOutIcon, ShieldIcon } from "../components/common/Icons";
import { useAuth } from "../context/AuthContext";

export function AccountPage() {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <div className="container">
      <div style={{ marginBottom: "1.5rem" }}>
        <span className="badge badge-indigo">Account &amp; Security</span>
        <h1 style={{ margin: "0.4rem 0 0.2rem", fontSize: "1.85rem" }}>Profile &amp; Session</h1>
        <p style={{ margin: 0, color: "var(--text-muted)" }}>
          Manage your active SkillNest session and verify role permissions.
        </p>
      </div>

      <div className="grid-2">
        <div className="card">
          <h2 style={{ marginTop: 0, fontSize: "1.2rem" }}>Account Details</h2>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.85rem", fontSize: "0.94rem" }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                borderBottom: "1px solid var(--border)",
                paddingBottom: "0.6rem",
              }}
            >
              <span style={{ color: "var(--text-muted)" }}>Full Name</span>
              <strong>{user?.name}</strong>
            </div>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                borderBottom: "1px solid var(--border)",
                paddingBottom: "0.6rem",
              }}
            >
              <span style={{ color: "var(--text-muted)" }}>Email</span>
              <strong>{user?.email}</strong>
            </div>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                borderBottom: "1px solid var(--border)",
                paddingBottom: "0.6rem",
              }}
            >
              <span style={{ color: "var(--text-muted)" }}>Role</span>
              <span className={`badge ${isAdmin ? "badge-indigo" : "badge-success"}`}>
                {user?.role}
              </span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span style={{ color: "var(--text-muted)" }}>User ID</span>
              <code style={{ fontSize: "0.82rem", color: "var(--text-secondary)" }}>{user?.id}</code>
            </div>
          </div>
        </div>

        <div
          className="card"
          style={{ display: "flex", flexDirection: "column", justifyContent: "space-between" }}
        >
          <div>
            <h2 style={{ marginTop: 0, fontSize: "1.2rem" }}>Security &amp; Access Scope</h2>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "0.6rem",
                fontSize: "0.92rem",
                color: "var(--text-secondary)",
              }}
            >
              <span style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem" }}>
                <CheckCircleIcon size={16} /> Authenticated via signed Bearer JWT
              </span>
              <span style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem" }}>
                <ShieldIcon size={16} />
                {isAdmin
                  ? "Admin privileges enabled: Create, Edit, Clone, and Delete courses."
                  : "Student privileges enabled: Enroll, track progress, and manage learning."}
              </span>
            </div>
          </div>

          <div style={{ marginTop: "1.5rem", paddingTop: "1rem", borderTop: "1px solid var(--border)" }}>
            <button type="button" onClick={handleLogout} className="btn btn-danger-soft">
              <LogOutIcon /> Sign Out &amp; Return to Landing Page
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
