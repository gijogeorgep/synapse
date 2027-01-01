import { BrowserRouter as Router, Routes, Route, useLocation, useNavigate } from "react-router-dom";
import { useEffect } from "react";
import "./App.css";
import ProtectedRoute from "./components/Shared/ProtectedRoute";
import SEO from "./components/Shared/SEO";
import DashboardLayout from "./components/Layout/DashboardLayout";

import AdminDashboard from "./pages/Admin/dashboard/Dashboard";
import AdminUserManagement from "./pages/Admin/users/UserManagement";
import AdminClassroomManagement from "./pages/Admin/classrooms/ClassroomManagement";
import AdminClassroomDetails from "./pages/Admin/classrooms/ClassroomDetails";
import AdminCreateUser from "./pages/Admin/users/CreateUser";
import AdminAuth from "./pages/Admin/auth/AdminAuth";
import AdminAnnouncements from "./pages/Admin/content/Announcements";
import AdminEmailCampaigns from "./pages/Admin/content/EmailCampaigns";
import AdminExams from "./pages/Admin/exams/ExamsManagement";
import AdminExamBuilder from "./pages/Admin/exams/ExamBuilder";
import AdminPromotions from "./pages/Admin/promotions/Promotions";
import AdminResources from "./pages/Admin/content/LibraryManagement";
import AdminSettings from "./pages/Admin/settings/Settings";
import AdminAuditLogs from "./pages/Admin/reports/AuditLogs";
import AdminReports from "./pages/Admin/reports/Reports";
import AdminBlogManagement from "./pages/Admin/content/BlogManagement";
import AdminProgramManagement from "./pages/Admin/content/ProgramManagement";
import AdminBannerManagement from "./pages/Admin/content/BannerManagement";
import AdminProfile from "./pages/Admin/profile/AdminProfile";
import AdminPayments from "./pages/Admin/payments/PaymentsManagement";
import EventManagement from "./pages/Admin/EventManagement";
import EnquiryFormList from "./pages/Admin/enquiry/EnquiryFormList";
import EnquiryFormBuilder from "./pages/Admin/enquiry/EnquiryFormBuilder";
import EnquiryResponses from "./pages/Admin/enquiry/EnquiryResponses";
import PublicForm from "./pages/Public/EnquiryForm/PublicForm";
import LessonTracker from "./pages/Teacher/LessonTracker"; // Shared component
import Notifications from "./pages/Notifications/Notifications";
import CareersManagement from "./pages/Admin/careers/CareersManagement";
import LiveClassManagement from "./pages/Admin/liveclass/LiveClassManagement";
import CoursesManagement from "./pages/Admin/courses/CoursesManagement";
import CourseBuilder from "./pages/Admin/courses/CourseBuilder";
import { useAuth } from "./context/AuthContext";

function RouteSeo() {
  const location = useLocation();
  const pathname = location.pathname;

  return <SEO title="Admin Portal" description="Secure Admin portal for Synapse Edu Hub." noindex />;
}

function AppContent() {
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      const role = user.role;
      if (role === "admin" || role === "superadmin") {
        if (window.location.pathname === "/") {
          navigate("/admin/dashboard");
        }
      }
    }
  }, [user, navigate]);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <RouteSeo />
      <div className="flex-1">
        <Routes>
          <Route path="/" element={<AdminAuth />} />
          <Route path="/login" element={<AdminAuth />} />
          <Route path="/admin-portal-auth" element={<AdminAuth />} />
          <Route path="/form/:slug" element={<PublicForm />} />

          {/* Admin Routes */}
          <Route element={<ProtectedRoute allowedRoles={["admin", "superadmin"]} />}>
            <Route element={<DashboardLayout />}>
              <Route path="/admin/dashboard" element={<AdminDashboard />} />
              <Route path="/admin/users" element={<AdminUserManagement />} />
              <Route path="/admin/users/create" element={<AdminCreateUser />} />
              <Route path="/admin/classrooms" element={<AdminClassroomManagement />} />
              <Route path="/admin/classrooms/:id" element={<AdminClassroomDetails />} />
              <Route path="/admin/courses" element={<CoursesManagement />} />
              <Route path="/admin/courses/:id" element={<CourseBuilder />} />
              <Route path="/admin/announcements" element={<AdminAnnouncements />} />
              <Route path="/admin/email-campaigns" element={<AdminEmailCampaigns />} />
              <Route path="/admin/exams" element={<AdminExams />} />
              <Route path="/admin/exams/create" element={<AdminExamBuilder />} />
              <Route path="/admin/exams/edit/:id" element={<AdminExamBuilder />} />
              <Route path="/admin/reports" element={<AdminReports />} />
              <Route path="/admin/reports/:reportType/:reportId" element={<AdminReports />} />
              <Route path="/admin/reports/:reportType/:reportId/:reportName" element={<AdminReports />} />
              <Route path="/admin/promotions" element={<AdminPromotions />} />
              <Route path="/admin/resources" element={<AdminResources />} />
              <Route path="/admin/programs" element={<AdminProgramManagement />} />
              <Route path="/admin/blogs" element={<AdminBlogManagement />} />
              <Route path="/admin/banners" element={<AdminBannerManagement />} />
              <Route path="/admin/events" element={<EventManagement />} />
              <Route path="/admin/enquiry" element={<EnquiryFormList />} />
              <Route path="/admin/enquiry/create" element={<EnquiryFormBuilder />} />
              <Route path="/admin/enquiry/edit/:id" element={<EnquiryFormBuilder />} />
              <Route path="/admin/enquiry/responses/:id" element={<EnquiryResponses />} />
              <Route path="/admin/audit-logs" element={<ProtectedRoute allowedRoles={["superadmin"]} />}>
                <Route index element={<AdminAuditLogs />} />
              </Route>
              <Route path="/admin/payments" element={<AdminPayments />} />
              <Route path="/admin/lesson-tracker" element={<LessonTracker />} />
              <Route path="/admin/careers" element={<CareersManagement />} />
              <Route path="/admin/live-class" element={<LiveClassManagement />} />
              <Route path="/admin/settings" element={<AdminSettings />} />
              <Route path="/admin/profile" element={<AdminProfile />} />
              <Route path="/notifications" element={<Notifications />} />
            </Route>
          </Route>

          {/* Fallback */}
          <Route path="*" element={<div className="p-8 text-center mt-20"><h1>404 - Not Found</h1><p>The requested admin page does not exist.</p></div>} />
        </Routes>
      </div>
    </div>
  );
}

function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}

export default App;
