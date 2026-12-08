import { type ReactNode, useState } from "react";
import { MenuIcon, SparkleIcon } from "../common/Icons";
import { Sidebar } from "./Sidebar";

export function WorkspaceLayout({ children }: { children: ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="workspace-shell">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="workspace-main">
        {/* Mobile-only drawer trigger; desktop has zero top header and zero footer */}
        <div className="workspace-topbar">
          <div style={{ display: "flex", alignItems: "center", gap: "0.65rem" }}>
            <button
              type="button"
              className="mobile-menu-btn"
              aria-label="Open sidebar navigation"
              onClick={() => setSidebarOpen(true)}
            >
              <MenuIcon />
            </button>
            <span style={{ display: "inline-flex", alignItems: "center", gap: "0.45rem", fontWeight: 800 }}>
              <span className="brand-mark" style={{ width: 26, height: 26 }}>
                <SparkleIcon size={13} />
              </span>
              SkillNest
            </span>
          </div>
        </div>

        <main className="workspace-content">{children}</main>
      </div>
    </div>
  );
}
