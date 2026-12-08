import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { ProtectedRoute } from "./components/common/ProtectedRoute";
import { AdaptiveLayout } from "./components/layout/AdaptiveLayout";
import { PublicLayout } from "./components/layout/PublicLayout";
import { WorkspaceLayout } from "./components/layout/WorkspaceLayout";
import { AuthProvider } from "./context/AuthContext";
import { AccountPage } from "./pages/AccountPage";
import { AdminDashboardPage } from "./pages/AdminDashboardPage";
import { AdminEnrollmentsPage } from "./pages/AdminEnrollmentsPage";
import { AuthPage } from "./pages/AuthPage";
import { CourseDetailPage } from "./pages/CourseDetailPage";
import { CourseListingPage } from "./pages/CourseListingPage";
import { LandingPage } from "./pages/LandingPage";
import { StudentDashboardPage } from "./pages/StudentDashboardPage";

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route
            path="/"
            element={
              <PublicLayout>
                <LandingPage />
              </PublicLayout>
            }
          />

          <Route path="/login" element={<AuthPage mode="login" />} />
          <Route path="/register" element={<AuthPage mode="register" />} />
          <Route path="/auth" element={<Navigate to="/login" replace />} />

          <Route
            path="/courses"
            element={
              <AdaptiveLayout>
                <CourseListingPage />
              </AdaptiveLayout>
            }
          />
          <Route
            path="/courses/:id"
            element={
              <AdaptiveLayout>
                <CourseDetailPage />
              </AdaptiveLayout>
            }
          />

          <Route
            path="/dashboard"
            element={
              <ProtectedRoute studentOnly>
                <WorkspaceLayout>
                  <StudentDashboardPage section="overview" />
                </WorkspaceLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/my-courses"
            element={
              <ProtectedRoute studentOnly>
                <WorkspaceLayout>
                  <StudentDashboardPage section="courses" />
                </WorkspaceLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/milestones"
            element={
              <ProtectedRoute studentOnly>
                <WorkspaceLayout>
                  <StudentDashboardPage section="milestones" />
                </WorkspaceLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/account"
            element={
              <ProtectedRoute studentOnly>
                <WorkspaceLayout>
                  <AccountPage />
                </WorkspaceLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin"
            element={
              <ProtectedRoute requireAdmin>
                <WorkspaceLayout>
                  <AdminDashboardPage mode="overview" />
                </WorkspaceLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/courses"
            element={
              <ProtectedRoute requireAdmin>
                <WorkspaceLayout>
                  <AdminDashboardPage mode="courses" />
                </WorkspaceLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/enrollments"
            element={
              <ProtectedRoute requireAdmin>
                <WorkspaceLayout>
                  <AdminEnrollmentsPage />
                </WorkspaceLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/account"
            element={
              <ProtectedRoute requireAdmin>
                <WorkspaceLayout>
                  <AccountPage />
                </WorkspaceLayout>
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
