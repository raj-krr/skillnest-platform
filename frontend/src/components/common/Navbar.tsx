import { useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { MenuIcon, SparkleIcon } from "./Icons";

const NAV_SECTIONS = [
  { id: "top", label: "Home" },
  { id: "tracks", label: "Tracks" },
  { id: "how-it-works", label: "How It Works" },
  { id: "programs", label: "Programs" },
  { id: "stories", label: "Stories" },
  { id: "faq", label: "FAQ" },
] as const;

export function Navbar() {
  const { isAuthenticated, isAdmin, user, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [activeSection, setActiveSection] = useState<string>("top");
  const [mobileOpen, setMobileOpen] = useState<boolean>(false);

  useEffect(() => {
    if (pathname !== "/") return undefined;

    const handleScroll = () => {
      const scrollPos = window.scrollY + 140;
      let current = "top";
      for (const sec of NAV_SECTIONS) {
        const el = document.getElementById(sec.id);
        if (el && el.offsetTop <= scrollPos) {
          current = sec.id;
        }
      }
      setActiveSection(current);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [pathname]);

  const handleSectionClick = (sectionId: string) => {
    setMobileOpen(false);
    setActiveSection(sectionId);
    if (pathname !== "/") {
      navigate("/", { state: { scrollTo: sectionId } });
      return;
    }
    const target = document.getElementById(sectionId);
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    } else if (sectionId === "top") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleLogout = () => {
    setMobileOpen(false);
    logout();
    navigate("/");
  };

  const initials = (user?.name || "U")
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="floating-nav-wrap">
      <header className="floating-navbar">
        <button
          type="button"
          onClick={() => handleSectionClick("top")}
          className="brand"
          style={{ border: "none", background: "transparent", cursor: "pointer", padding: 0 }}
          aria-label="SkillNest Home"
        >
          <span className="brand-mark" aria-hidden="true">
            <SparkleIcon size={16} />
          </span>
          <span>SkillNest</span>
        </button>

        <nav className="bubble-nav-links" aria-label="Landing Sections">
          {NAV_SECTIONS.map((sec) => (
            <button
              key={sec.id}
              type="button"
              onClick={() => handleSectionClick(sec.id)}
              className={`bubble-link ${pathname === "/" && activeSection === sec.id ? "active" : ""}`}
            >
              {sec.label}
            </button>
          ))}
          <NavLink
            to="/courses"
            className={({ isActive }) => `bubble-link ${isActive ? "active" : ""}`}
          >
            Catalog
          </NavLink>
        </nav>

        <div className="nav-actions nav-actions-desktop">
          {isAuthenticated && user ? (
            <>
              <Link to={isAdmin ? "/admin" : "/dashboard"} className="btn btn-primary btn-sm">
                Workspace
              </Link>
              <div className="user-pill">
                <span className="avatar-dot" aria-hidden="true">
                  {initials}
                </span>
                <span>{user.name}</span>
              </div>
              <button type="button" onClick={handleLogout} className="btn btn-outline btn-sm">
                Sign Out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-outline btn-sm">
                Sign In
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm">
                Get Started
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          className="bubble-mobile-toggle"
          aria-label="Toggle navigation menu"
          onClick={() => setMobileOpen((prev) => !prev)}
        >
          <MenuIcon size={18} />
        </button>
      </header>

      <div className={`bubble-mobile-drawer ${mobileOpen ? "open" : ""}`}>
        {NAV_SECTIONS.map((sec) => (
          <button
            key={sec.id}
            type="button"
            onClick={() => handleSectionClick(sec.id)}
            className={`bubble-link ${pathname === "/" && activeSection === sec.id ? "active" : ""}`}
            style={{ textAlign: "left" }}
          >
            {sec.label}
          </button>
        ))}
        <Link to="/courses" className="bubble-link" onClick={() => setMobileOpen(false)}>
          Full Catalog
        </Link>
        <div
          style={{
            display: "flex",
            gap: "0.5rem",
            paddingTop: "0.4rem",
            borderTop: "1px solid var(--border)",
          }}
        >
          {isAuthenticated ? (
            <>
              <Link
                to={isAdmin ? "/admin" : "/dashboard"}
                className="btn btn-primary btn-sm"
                style={{ flex: 1 }}
                onClick={() => setMobileOpen(false)}
              >
                Open Workspace
              </Link>
              <button type="button" onClick={handleLogout} className="btn btn-outline btn-sm">
                Sign Out
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="btn btn-outline btn-sm"
                style={{ flex: 1 }}
                onClick={() => setMobileOpen(false)}
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="btn btn-primary btn-sm"
                style={{ flex: 1 }}
                onClick={() => setMobileOpen(false)}
              >
                Get Started
              </Link>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
