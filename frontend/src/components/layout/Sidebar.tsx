import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import {
  AwardIcon,
  BookIcon,
  CompassIcon,
  DashboardIcon,
  LayersIcon,
  LogOutIcon,
  SettingsIcon,
  SparkleIcon,
  UsersIcon,
} from "../common/Icons";

interface SidebarProps {
  isOpen: boolean;
  onClose?: () => void;
}

export function Sidebar({ isOpen, onClose }: SidebarProps) {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  const initials = (user?.name || "U")
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const handleLogout = () => {
    logout();
    onClose?.();
    navigate("/");
  };

  return (
    <>
      <div
        className={`sidebar-backdrop ${isOpen ? "open" : ""}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className={`sidebar ${isOpen ? "open" : ""}`} aria-label="Workspace Sidebar">
        <div>
          <div className="sidebar-brand">
            <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
              <span className="brand-mark" style={{ width: 32, height: 32 }}>
                <SparkleIcon size={16} />
              </span>
              <div>
                <div style={{ fontWeight: 800, fontSize: "1.08rem", color: "#fff", lineHeight: 1.1 }}>
                  SkillNest
                </div>
                <div style={{ fontSize: "0.7rem", color: "#94a3b8" }}>
                  {isAdmin ? "Admin Console" : "Learner Workspace"}
                </div>
              </div>
            </div>
          </div>

          {isAdmin ? (
            <nav className="sidebar-nav" aria-label="Admin Navigation">
              <div className="sidebar-section-label">Administration</div>
              <NavLink to="/admin" end className="sidebar-link" onClick={onClose}>
                <DashboardIcon /> Admin Overview
              </NavLink>
              <NavLink to="/admin/courses" className="sidebar-link" onClick={onClose}>
                <LayersIcon /> Manage Courses (CRUD)
              </NavLink>
              <NavLink to="/admin/enrollments" className="sidebar-link" onClick={onClose}>
                <UsersIcon size={17} /> Learners &amp; Enrollments
              </NavLink>
              <NavLink to="/courses" className="sidebar-link" onClick={onClose}>
                <CompassIcon /> Catalog Preview
              </NavLink>

              <div className="sidebar-section-label">Settings</div>
              <NavLink to="/admin/account" className="sidebar-link" onClick={onClose}>
                <SettingsIcon /> Account &amp; Security
              </NavLink>
            </nav>
          ) : (
            <nav className="sidebar-nav" aria-label="Student Navigation">
              <div className="sidebar-section-label">Learning</div>
              <NavLink to="/dashboard" end className="sidebar-link" onClick={onClose}>
                <DashboardIcon /> Overview
              </NavLink>
              <NavLink to="/dashboard/my-courses" className="sidebar-link" onClick={onClose}>
                <BookIcon size={17} /> My Enrolled Courses
              </NavLink>
              <NavLink to="/courses" className="sidebar-link" onClick={onClose}>
                <CompassIcon /> Browse Catalog
              </NavLink>
              <NavLink to="/dashboard/milestones" className="sidebar-link" onClick={onClose}>
                <AwardIcon size={17} /> Progress &amp; Milestones
              </NavLink>

              <div className="sidebar-section-label">Workspace</div>
              <NavLink to="/dashboard/account" className="sidebar-link" onClick={onClose}>
                <SettingsIcon /> Account &amp; Security
              </NavLink>
            </nav>
          )}
        </div>

        <div className="sidebar-footer">
          <div className="sidebar-user-card">
            <span
              className="avatar-dot"
              style={{
                background: isAdmin ? "#1e3a5f" : "#c94a1e",
                flexShrink: 0,
              }}
            >
              {initials}
            </span>
            <div style={{ minWidth: 0, flex: 1 }}>
              <div
                style={{
                  fontWeight: 600,
                  fontSize: "0.86rem",
                  color: "#fff",
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                {user?.name}
              </div>
              <div
                style={{
                  fontSize: "0.74rem",
                  color: "#94a3b8",
                  textTransform: "capitalize",
                }}
              >
                {user?.role} Account
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="sidebar-link"
            style={{
              background: "rgba(255,255,255,0.04)",
              border: "1px solid rgba(255,255,255,0.1)",
              cursor: "pointer",
              width: "100%",
              color: "#fca5a5",
            }}
          >
            <LogOutIcon /> Sign Out
          </button>
        </div>
      </aside>
    </>
  );
}
