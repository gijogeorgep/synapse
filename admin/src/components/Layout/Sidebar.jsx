import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import LogoutConfirmModal from "../Shared/LogoutConfirmModal";
import {
    LayoutDashboard,
    BookOpen,
    FileText,
    History,
    Users,
    CreditCard,
    Settings,
    BarChart3,
    GraduationCap,
    Megaphone,
    Mail,
    Award,
    ArrowUpCircle,
    BookCopy,
    LogOut,
    Sparkles,
    ChevronLeft,
    ChevronRight,
    X,
    Image as ImageIcon,
    FileSpreadsheet,
    Calendar,
    Briefcase,
    Video,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";

const Sidebar = ({ role, collapsed = false, onToggleCollapse, isMobileOpen, setIsMobileOpen }) => {
    const { logout } = useAuth();
    const navigate = useNavigate();
    const [showLogoutModal, setShowLogoutModal] = useState(false);

    const handleLogoutConfirm = () => {
        setShowLogoutModal(false);
        logout();
        navigate("/");
    };

    const sections = [
        {
            label: "Overview",
            items: [
                { name: "Dashboard", icon: LayoutDashboard, path: "/admin/dashboard" },
                { name: "Reports", icon: BarChart3, path: "/admin/reports" },
            ],
        },
        {
            label: "Academics",
            items: [
                { name: "Classrooms", icon: GraduationCap, path: "/admin/classrooms" },
                { name: "Recorded Courses", icon: BookOpen, path: "/admin/courses" },
                { name: "Exams & Results", icon: Award, path: "/admin/exams" },
                { name: "Resource Library", icon: BookCopy, path: "/admin/resources" },
                { name: "Live Class", icon: Video, path: "/admin/live-class" },
                { name: "Lesson Tracker", icon: FileSpreadsheet, path: "/admin/lesson-tracker" },
            ],
        },
        {
            label: "People & Operations",
            items: [
                { name: "Users", icon: Users, path: "/admin/users" },
                { name: "Bulk Promotions", icon: ArrowUpCircle, path: "/admin/promotions" },
                { name: "Payments", icon: CreditCard, path: "/admin/payments" },
                { name: "Enquiry Forms", icon: FileText, path: "/admin/enquiry" },
                { name: "Careers", icon: Briefcase, path: "/admin/careers" },
            ],
        },
        {
            label: "Content & Events",
            items: [
                { name: "Announcements", icon: Megaphone, path: "/admin/announcements" },
                { name: "Email Campaigns", icon: Mail, path: "/admin/email-campaigns" },
                { name: "Calendar Events", icon: Calendar, path: "/admin/events" },
                { name: "Programs", icon: Sparkles, path: "/admin/programs" },
                { name: "Blogs", icon: FileText, path: "/admin/blogs" },
                { name: "Banner Ads", icon: ImageIcon, path: "/admin/banners" },
            ],
        },
        {
            label: "System",
            items: [
                ...(role === "superadmin"
                    ? [{ name: "Audit Logs", icon: History, path: "/admin/audit-logs" }]
                    : []),
                { name: "Settings", icon: Settings, path: "/admin/settings" },
            ],
        },
    ];

    return (
        <>
            <LogoutConfirmModal
                isOpen={showLogoutModal}
                onConfirm={handleLogoutConfirm}
                onCancel={() => setShowLogoutModal(false)}
            />
            {/* Mobile Overlay */}
            {isMobileOpen && (
                <div
                    className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-sm lg:hidden"
                    onClick={() => setIsMobileOpen(false)}
                />
            )}
            <aside
                className={`fixed lg:sticky top-0 z-50 flex h-screen shrink-0 flex-col border-r border-[#DCE7F5] bg-white transition-all duration-300 ${isMobileOpen
                    ? "translate-x-0 w-64 left-0 shadow-2xl"
                    : "-translate-x-full lg:translate-x-0 left-0 lg:left-auto"
                    } ${collapsed ? "lg:w-20 w-0" : "lg:w-64 w-0"}`}
            >
                {/* Header / Logo */}
                <div
                    className={`relative flex items-center justify-center border-b border-slate-100 shrink-0 ${collapsed
                        ? "lg:flex-col lg:gap-2.5 lg:px-2 lg:py-4 px-4 py-4"
                        : "px-4 py-3"
                        }`}
                >
                    <NavLink
                        to="/admin/dashboard"
                        className="flex items-center justify-center shrink-0"
                    >
                        {collapsed ? (
                            <>
                                <img src="/y-admin-192.png" alt="Synapse Admin" className="hidden lg:block h-10 w-10 object-contain" />
                                <img src="/y-admin-192.png" alt="Synapse Admin" className="lg:hidden h-16 w-16 object-contain" />
                            </>
                        ) : (
                            <img src="/y-admin-192.png" alt="Synapse Admin" className="h-20 w-20 object-contain" />
                        )}
                    </NavLink>

                    <div className={`flex items-center gap-1.5 ${collapsed ? "" : "absolute right-3"}`}>
                        <button
                            type="button"
                            onClick={onToggleCollapse}
                            className="hidden lg:inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#CBE0F7] bg-white text-[#3B4E66] shadow-sm transition-colors hover:bg-[#EEF6FF] hover:text-[#1F5A96]"
                            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
                            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
                        >
                            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
                        </button>
                        <button
                            type="button"
                            onClick={() => setIsMobileOpen(false)}
                            className="lg:hidden inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#CBE0F7] bg-white text-[#3B4E66] shadow-sm transition-colors hover:bg-[#EEF6FF] hover:text-[#1F5A96]"
                            aria-label="Close menu"
                        >
                            <X className="h-4 w-4" />
                        </button>
                    </div>
                </div>

                {/* Scrollable Grouped Navigation */}
                <div className={`flex-1 overflow-y-auto py-3 ${collapsed ? "lg:px-2.5 px-4" : "px-3.5"}`}>
                    <nav className="space-y-4">
                        {sections.map((section) => (
                            <div key={section.label} className="space-y-1">
                                {!collapsed && (
                                    <p className="px-3 pb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                        {section.label}
                                    </p>
                                )}
                                {collapsed && (
                                    <p className="lg:hidden px-3 pb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                        {section.label}
                                    </p>
                                )}
                                <div className="space-y-0.5">
                                    {section.items.map((link) => (
                                        <NavLink
                                            key={link.path}
                                            to={link.path}
                                            onClick={() => setIsMobileOpen?.(false)}
                                            className={({ isActive }) =>
                                                `group flex items-center rounded-xl text-sm font-semibold transition-all ${collapsed
                                                    ? "lg:justify-center lg:px-2.5 lg:py-2.5 gap-3 px-3.5 py-2.5"
                                                    : "gap-3 px-3.5 py-2.5"
                                                } ${isActive
                                                    ? "bg-[#EEF6FF] text-[#1F5A96] border border-[#CBE0F7] shadow-sm"
                                                    : "text-[#3B4E66] border border-transparent hover:bg-[#F5F9FF] hover:text-[#1F5A96]"
                                                }`
                                            }
                                            title={collapsed ? link.name : undefined}
                                        >
                                            <link.icon className="w-4 h-4 shrink-0" />
                                            <span
                                                className={`whitespace-nowrap truncate ${collapsed ? "lg:hidden" : ""
                                                    }`}
                                            >
                                                {link.name}
                                            </span>
                                        </NavLink>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </nav>
                </div>

                {/* Logout Footer */}
                <div className={`border-t border-slate-100 shrink-0 ${collapsed ? "lg:p-2.5 p-4" : "p-3.5"}`}>
                    <button
                        onClick={() => setShowLogoutModal(true)}
                        className={`w-full flex items-center rounded-xl text-sm font-semibold text-red-600 transition-all group hover:bg-red-50 ${collapsed
                            ? "lg:justify-center lg:px-2.5 lg:py-2.5 gap-3 px-3.5 py-2.5"
                            : "gap-3 px-3.5 py-2.5"
                            }`}
                        title={collapsed ? "Logout" : undefined}
                    >
                        <LogOut className="w-4 h-4 shrink-0 group-hover:scale-110 transition-transform" />
                        <span className={collapsed ? "lg:hidden" : ""}>Logout</span>
                    </button>
                </div>
            </aside>
        </>
    );
};

export default Sidebar;
