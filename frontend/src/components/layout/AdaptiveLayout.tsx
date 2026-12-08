import type { ReactNode } from "react";
import { useAuth } from "../../context/AuthContext";
import { PublicLayout } from "./PublicLayout";
import { WorkspaceLayout } from "./WorkspaceLayout";

/**
 * Dynamically swaps the entire UI chrome based on authentication state:
 * - Logged out: Public marketing Navbar + Footer
 * - Logged in: Authenticated SaaS Sidebar Workspace
 */
export function AdaptiveLayout({ children }: { children: ReactNode }) {
  const { isAuthenticated, loading } = useAuth();

  if (!loading && isAuthenticated) {
    return <WorkspaceLayout>{children}</WorkspaceLayout>;
  }

  return <PublicLayout>{children}</PublicLayout>;
}
