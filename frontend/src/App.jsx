import { BrowserRouter as Router, Routes, Route, useLocation, Link, useNavigate } from "react-router-dom";
import { getPublicSiteUrl } from "./utils/urlHelper";
import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";
import "./App.css";
import FloatingWhatsApp from "./components/FloatingWhatsApp";
import Navbar from "./components/Layout/Navbar";
import Footer from "./components/Footer";
import ProtectedRoute from "./components/Shared/ProtectedRoute";
import SEO from "./components/Shared/SEO";
import DashboardLayout from "./components/Layout/DashboardLayout";
import SplashScreen from "./components/Shared/SplashScreen";

// Landing Page Sections
import Hero from "./components/Hero";
import Program from "./components/Program";
import About from "./components/About";
import VideoCard from "./components/VideoCard";
import TutorsMultilanguage from "./components/TutorsMultilanguage";
import Crescent from "./components/Crescent";
import Contact from "./components/Contact";
import FAQ from "./components/FAQ";
import Testimonials from "./components/Testimonials";
import PromotionBanner from "./components/PromotionBanner";
import LiveClassPopup from "./components/LiveClassPopup";
import OurImpact from "./components/OurImpact";
import AboutPage from "./pages/AboutPage";
import TechLeads from "./components/TechLeads";
import FacultiesPage from "./pages/FacultiesPage";
import MaintenancePage from "./pages/MaintenancePage";
import NotFound from "./pages/NotFound";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import TermsConditions from "./pages/TermsConditions";
import Careers from "./pages/Careers";
import JobDetail from "./pages/JobDetail";
import SpontaneousApply from "./pages/SpontaneousApply";

// Portal Pages
import StudentDashboard from "./pages/Student/Dashboard";
import StudentExams from "./pages/Student/Exams";
import StudentClassrooms from "./pages/Student/Classrooms";
import StudentMaterials from "./pages/Student/Materials";
import StudentAnalytics from "./pages/Student/Analytics";
import TeacherDashboard from "./pages/Teacher/Dashboard";
import TeacherClassrooms from "./pages/Teacher/Classrooms";
import TeacherClassroom from "./pages/Teacher/Classroom";
import TeacherExams from "./pages/Teacher/Exams";
import TeacherSettings from "./pages/Teacher/Settings";
import TeacherAnalytics from "./pages/Teacher/Analytics";
import TeacherMaterials from "./pages/Teacher/Materials";
import LessonTracker from "./pages/Teacher/LessonTracker";

import PublicForm from "./pages/Public/EnquiryForm/PublicForm";
import StudentSettings from "./pages/Student/Settings";
import StudentClassroom from "./pages/Student/Classroom";
import StudentCourses from "./pages/Student/Courses";
import CoursePlayer from "./pages/Student/CoursePlayer";
import ClassroomSelection from "./pages/Student/ClassroomSelection";
import Blogs from "./pages/Blogs/Blogs";
import BlogPost from "./pages/Blogs/BlogPost";
import ProgramDetail from "./pages/Programs/ProgramDetail";
import Notifications from "./pages/Notifications/Notifications";
import { HOME_SCROLL_KEY } from "./utils/scrollToHomeSection";
import { useAuth } from "./context/AuthContext";

import { getBanners, getSettings } from "./api/services";

function LandingPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [activeBanners, setActiveBanners] = useState([]);
  const [showBanners, setShowBanners] = useState(false);

  useEffect(() => {
    if (user) {
      const role = user.role;
      if (role === "teacher") {
        navigate("/teacher/dashboard");
      } else if (role === "student") {
        navigate("/student/dashboard");
      }
    }
  }, [user, navigate]);

  useEffect(() => {
    const fetchBannersAndSettings = async () => {
      try {
        const settings = await getSettings();
        setShowBanners(settings.showBanners);

        if (settings.showBanners) {
          const banners = await getBanners();
          if (banners && banners.length > 0) {
            setActiveBanners(banners);
          }
        }
      } catch (error) {
        console.error("Error fetching banner data:", error);
      }
    };
    fetchBannersAndSettings();
  }, []);

  useEffect(() => {
    const target = sessionStorage.getItem(HOME_SCROLL_KEY);
    if (!target) return;

    sessionStorage.removeItem(HOME_SCROLL_KEY);
    requestAnimationFrame(() => {
      const section = document.getElementById(target);
      if (section) {
        section.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  }, []);

  return (
    <div className="relative home-mesh-bg overflow-hidden">
      {/* Subtle blurred ambient glow orbs across the home page */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="absolute top-[18%] -left-32 h-[34rem] w-[34rem] rounded-full bg-[#CBE2FF]/45 blur-[130px]" />
        <div className="absolute top-[48%] -right-32 h-[36rem] w-[36rem] rounded-full bg-[#D4EAFF]/50 blur-[140px]" />
        <div className="absolute bottom-[8%] left-[22%] h-[30rem] w-[30rem] rounded-full bg-[#DCEEFF]/55 blur-[120px]" />
      </div>

      <div className="relative z-10">
        <section id="home" className="scroll-mt-20 md:scroll-mt-24">
          <Hero />
        </section>
        {showBanners && activeBanners.length > 0 && (
          <PromotionBanner
            banners={activeBanners}
          />
        )}
        <OurImpact />
        <section id="about" className="scroll-mt-20 md:scroll-mt-24">
          <About />
          <div className="pb-16 text-center">

          </div>
        </section>
        <section id="programs" className="scroll-mt-20 md:scroll-mt-24">
          <Program />
        </section>
        <TechLeads />
        <TutorsMultilanguage />
        <VideoCard />
        <Crescent />
        <section id="reviews" className="scroll-mt-20 md:scroll-mt-24">
          <Testimonials />
        </section>
        <section id="faq" className="scroll-mt-20 md:scroll-mt-24">
          <FAQ />
        </section>
        <section id="contact" className="scroll-mt-20 md:scroll-mt-24">
          <Contact />
        </section>
      </div>
    </div>
  );
}

function RouteSeo() {
  const location = useLocation();
  const pathname = location.pathname;
  const siteUrl = getPublicSiteUrl();

  if (pathname.startsWith("/student")) {
    return <SEO title=" Student Portal" description="Secure Student portal for Synapse Edu Hub." noindex />;
  }

  if (pathname.startsWith("/teacher")) {
    return <SEO title="Secure Portal | Teacher Portal" description="Secure Teacher portal for Synapse Edu Hub." noindex />;
  }

  if (pathname === "/notifications") {
    return <SEO title=" Notifications" description="View your secure notifications." noindex />;
  }

  if (
    pathname.startsWith("/blogs/") ||
    pathname.startsWith("/programs/") ||
    pathname.startsWith("/careers/job/") ||
    pathname.startsWith("/careers/apply")
  ) {
    return null;
  }

  if (pathname.startsWith("/form/")) {
    return (
      <SEO
        title="Synapse Forms | Synapse Edu Hub"
        description="Fill out the Synapse Edu Hub form to submit your enquiry."
      />
    );
  }

  const websiteSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "Synapse Edu Hub | Synapse Connect",
    url: siteUrl || undefined,
    potentialAction: {
      "@type": "SearchAction",
      target: siteUrl ? `${siteUrl}/blogs?search={search_term_string}` : "/blogs?search={search_term_string}",
      "query-input": "required name=search_term_string",
    },
  };

  const organizationSchema = {
    "@context": "https://schema.org",
    "@type": "EducationalOrganization",
    name: "Synapse Edu Hub | Synapse Connect",
    url: siteUrl || undefined,
    email: "synapseeduhub@gmail.com",
    telephone: "+91 81579 30567",
    address: {
      "@type": "PostalAddress",
      addressLocality: "Mavoor",
      addressRegion: "Kerala",
      postalCode: "673661",
      addressCountry: "IN",
    },
    sameAs: [
      "https://www.instagram.com/synapse_edu.hub",
      "https://www.facebook.com/share/1KBy2iguoK/",
      "https://www.linkedin.com/in/synapse-edu-hub-9b788b371",
      "https://youtube.com/@synapseeduhub",
    ],
  };

  const seoByPath = {
    "/": {
      title: "Synapse Edu Hub | Synapse Connect | India's Most Focused Learning Ecosystem",
      description:
        "India's most focused learning ecosystem. Synapse Edu Hub & Synapse Connect provide expert mentors, mock tests, and study materials for academic success.",
      keywords:
        "Synapse Edu Hub, Synapse Connect, online coaching Kerala, academic mentoring, mock tests, study materials, multilingual tuition",
      structuredData: [websiteSchema, organizationSchema],
    },
    "/about": {
      title: "About Synapse Edu Hub | Student-first academic coaching",
      description:
        "Learn about Synapse Edu Hub, our mission, mentors, and multilingual learning approach for students across Kerala and India.",
      keywords:
        "about Synapse Edu Hub, education company Kerala, student mentoring, academic coaching",
    },
    "/faculties": {
      title: "Know Our Faculty | Subject-Wise Mentors | Synapse Edu Hub",
      description:
        "Meet our subject-wise expert faculty across Mathematics, Physics, Chemistry, Biology, Social Science, and Languages at Synapse Edu Hub.",
      keywords:
        "Synapse Edu Hub faculty, online tuition teachers, physics chemistry maths mentors Kerala",
    },
    "/blogs": {
      title: "Education Blog & Study Resources | Synapse Edu Hub",
      description:
        "Explore exam tips, study strategies, and practical learning resources from Synapse Edu Hub experts.",
      keywords:
        "study tips blog, exam preparation articles, student resources, Synapse Edu Hub blog",
    },
    "/privacy-policy": {
      title: "Privacy Policy | Synapse Edu Hub",
      description: "Read how Synapse Edu Hub collects, uses, and protects your personal information.",
      keywords: "privacy policy, Synapse Edu Hub privacy",
    },
    "/terms-conditions": {
      title: "Terms & Conditions | Synapse Edu Hub",
      description: "Review the terms and conditions for using Synapse Edu Hub services and platforms.",
      keywords: "terms and conditions, Synapse Edu Hub terms",
    },
    "/careers": {
      title: "Join Our Team | Careers at Synapse Edu Hub",
      description: "Explore career opportunities at Synapse Edu Hub. Apply for active job openings or submit your spontaneous application and CV to join our team.",
      keywords: "synapse careers, education jobs, teaching vacancies, mentor openings, work at synapse",
    },
    "/maintenance": {
      title: "Maintenance Update | Synapse Edu Hub",
      description: "Synapse Edu Hub is temporarily under maintenance. Please check back shortly.",
      noindex: true,
    },
  };

  const pageSeo = seoByPath[pathname] ?? {
    title: "Page Not Found | Synapse Edu Hub",
    description: "The page you are looking for does not exist.",
    noindex: true,
  };

  return <SEO {...pageSeo} />;
}

function AppContent() {
  const location = useLocation();

  const isDashboardRoute =
    location.pathname.startsWith("/student") ||
    location.pathname.startsWith("/teacher") ||
    location.pathname.startsWith("/notifications");

  // --- Maintenance Mode ---
  const [maintenanceMode, setMaintenanceMode] = useState(false);
  const [settingsLoaded, setSettingsLoaded] = useState(false);

  useEffect(() => {
    getSettings()
      .then((s) => {
        const mode = !!s?.maintenanceMode;
        setMaintenanceMode(mode);
      })
      .catch((err) => {
        console.error('[MAINTENANCE] Failed to fetch settings:', err);
      })
      .finally(() => setSettingsLoaded(true));
  }, []);

  const userInfo = (() => {
    try { return JSON.parse(localStorage.getItem("userInfo")) || {}; }
    catch { return {}; }
  })();
  const isAdminUser = userInfo?.role === "admin" || userInfo?.role === "superadmin";

  // Show maintenance page for non-admins when maintenance mode is on
  const showMaintenance = settingsLoaded && maintenanceMode && !isAdminUser;

  // Hide nav/footer/whatsapp on dashboards or when maintenance is active
  const showFloatingWhatsApp = !isDashboardRoute && !showMaintenance;
  const showFooter = !isDashboardRoute && !showMaintenance;
  const showNavbar = !isDashboardRoute && !showMaintenance;

  return (
    <div className="min-h-screen flex flex-col home-mesh-bg">
      <RouteSeo />
      <LiveClassPopup />
      {showNavbar && <Navbar />}
      {showFloatingWhatsApp && <FloatingWhatsApp />}
      <div className={`flex-1 ${showNavbar ? "mt-20 md:mt-24" : ""}`}>
        {showMaintenance ? (
          <MaintenancePage />
        ) : (
          <Routes>
            <Route path="/" element={<LandingPage />} />

            {/* Public Pages */}
            <Route path="/about" element={<AboutPage />} />
            <Route path="/faculties" element={<FacultiesPage />} />
            <Route path="/maintenance" element={<MaintenancePage />} />
            <Route path="/privacy-policy" element={<PrivacyPolicy />} />
            <Route path="/terms-conditions" element={<TermsConditions />} />
            <Route path="/blogs" element={<Blogs />} />
            <Route path="/blogs/:idOrSlug" element={<BlogPost />} />
            <Route path="/programs/:id" element={<ProgramDetail />} />
            <Route path="/form/:slug" element={<PublicForm />} />
            <Route path="/careers" element={<Careers />} />
            <Route path="/careers/job/:id" element={<JobDetail />} />
            <Route path="/careers/apply" element={<SpontaneousApply />} />

            {/* General Protected Routes */}
            <Route element={<ProtectedRoute />}>
              <Route element={<DashboardLayout />}>
                <Route path="/notifications" element={<Notifications />} />
              </Route>
            </Route>

            {/* Student Routes */}
            <Route element={<ProtectedRoute allowedRoles={["student"]} />}>
              <Route element={<DashboardLayout />}>
                <Route path="/student/dashboard" element={<StudentDashboard />} />
                <Route path="/student/classrooms" element={<StudentClassrooms />} />
                <Route path="/student/courses" element={<StudentCourses />} />
                <Route path="/student/courses/:courseId" element={<CoursePlayer />} />
                <Route path="/student/exams" element={<StudentExams />} />
                <Route path="/student/materials" element={<StudentMaterials />} />
                <Route path="/student/analytics" element={<StudentAnalytics />} />
                <Route path="/student/settings" element={<StudentSettings />} />
                <Route path="/student/classroom" element={<StudentClassroom />} />
                <Route path="/student/select-classroom" element={<ClassroomSelection />} />
                <Route path="/student/lesson-tracker" element={<LessonTracker />} />
              </Route>
            </Route>

            {/* Teacher Routes */}
            <Route element={<ProtectedRoute allowedRoles={["teacher"]} />}>
              <Route element={<DashboardLayout />}>
                <Route path="/teacher/analytics" element={<TeacherAnalytics />} />
                <Route path="/teacher/dashboard" element={<TeacherDashboard />} />
                <Route path="/teacher/classrooms" element={<TeacherClassrooms />} />
                <Route path="/teacher/classroom" element={<TeacherClassroom />} />
                <Route path="/teacher/classroom/:id" element={<TeacherClassroom />} />
                <Route path="/teacher/exams" element={<TeacherExams />} />
                <Route path="/teacher/materials" element={<TeacherMaterials />} />
                <Route path="/teacher/lesson-tracker" element={<LessonTracker />} />
                <Route path="/teacher/settings" element={<TeacherSettings />} />
              </Route>
            </Route>

            {/* Fallback */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        )}
      </div>
      {showFooter && <Footer />}
    </div>
  );
}

function App() {
  const isPwaStandalone = (() => {
    try {
      if (window.location.pathname.startsWith("/form")) return false;
      return (
        window.matchMedia("(display-mode: standalone)").matches ||
        window.navigator.standalone === true
      );
    } catch {
      return false;
    }
  })();

  const [showSplash, setShowSplash] = useState(isPwaStandalone);

  return (
    <>
      {showSplash && <SplashScreen onComplete={() => setShowSplash(false)} />}
      <Router>
        <AppContent />
      </Router>
    </>
  );
}

export default App;
