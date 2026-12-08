import type { ReactNode } from "react";
import { Footer } from "../common/Footer";
import { Navbar } from "../common/Navbar";

export function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <div className="app-shell">
      <Navbar />
      <main className="main-content">{children}</main>
      <Footer />
    </div>
  );
}
