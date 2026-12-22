import { useState } from "react";
import { NavLink } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import LogoutConfirmModal from "../Shared/LogoutConfirmModal";
import {
    LayoutDashboard,
    BookOpen,
    FileText,
    History,
    Users,
    CreditCard,
    Settings,
    PlusCircle,
    BarChart3,
    GraduationCap,
    Megaphone,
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
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useNavigate } from "react-router-dom";
import logo from "../../assets/synapse_logo.png";
import logoIcon from "../../assets/synapse_y_logo.png";

const Sidebar = ({ role, collapsed = false, onToggleCollapse, isMobileOpen, setIsMobileOpen }) => {
    const { logout } = useAuth();
    const navigate = useNavigate();
    const [showLogoutModal, setShowLogoutModal] = useState(false);

    const handleLogoutConfirm = () => {
        setShowLogoutModal(false);
        logout();
        navigate("/");
    };

    const links = {
        student: [
            { name: "Dashboard", icon: LayoutDashboard, path: "/student/dashboard" },
            { name: "Classroom", icon: GraduationCap, path: "/student/classrooms" },
            { name: "Courses", icon: BookCopy, path: "/student/courses" },
            { name: "Exams", icon: FileText, path: "/student/exams" },
            { name: "Materials", icon: BookOpen, path: "/student/materials" },
            { name: "Analytics", icon: BarChart3, path: "/student/analytics" },
            { name: "Settings", icon: Settings, path: "/student/settings" },
        ],
        teacher: [
            { name: "Dashboard", icon: LayoutDashboard, path: "/teacher/dashboard" },
            { name: "Classroom", icon: GraduationCap, path: "/teacher/classrooms" },
            { name: "Lesson Tracker", icon: FileSpreadsheet, path: "/teacher/lesson-tracker" },
            { name: "Manage Exams", icon: FileText, path: "/teacher/exams" },
            { name: "Materials", icon: BookOpen, path: "/teacher/materials" },
            { name: "Analytics", icon: BarChart3, path: "/teacher/analytics" },
            { name: "Settings", icon: Settings, path: "/teacher/settings" },
        ],
    };

    const currentLinks = links[role] || [];

    return (
        <>
            <LogoutConfirmModal
                isOpen={showLogoutModal}
                onConfirm={handleLogoutConfirm}
                onCancel={() => setShowLogoutModal(false)}
            />
            {/* Mobile Floating Glass Drawer with Liquid Circle Reveal */}
            <AnimatePresence>
                {isMobileOpen && (
                    <div className="fixed inset-0 z-50 lg:hidden">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.28 }}
                            className="fixed inset-0 bg-[#0B1F3A]/35 backdrop-blur-sm"
                            onClick={() => setIsMobileOpen(false)}
                        />
                        <motion.aside
                            initial={{ clipPath: "circle(0% at 36px 42px)", opacity: 0.75, scale: 0.96 }}
                            animate={{ clipPath: "circle(150% at 36px 42px)", opacity: 1, scale: 1 }}
                            exit={{ clipPath: "circle(0% at 36px 42px)", opacity: 0, scale: 0.96 }}
                            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                            className="fixed top-3 bottom-3 left-3 z-50 flex w-[min(17.5rem,82vw)] flex-col overflow-y-auto rounded-[2rem] border border-white/85 bg-white/88 backdrop-blur-2xl shadow-[0_24px_60px_-15px_rgba(11,31,58,0.28)]"
                        >
                            <div className="flex items-center justify-between px-5 py-4">
                                <NavLink to="/" onClick={() => setIsMobileOpen(false)} className="flex items-center">
                                    <img src={logo} alt="Synapse" className="h-20 w-auto object-contain" />
                                </NavLink>
                                <button
                                    type="button"
                                    onClick={() => setIsMobileOpen(false)}
                                    className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#CBE0F7] bg-white/80 text-[#3B4E66] shadow-sm transition-colors hover:bg-[#EEF6FF] hover:text-[#1F5A96]"
                                    aria-label="Close menu"
                                >
                                    <X className="h-5 w-5" />
                                </button>
                            </div>

                            <div className="px-4 pb-4">
                                <nav className="space-y-1.5">
                                    {currentLinks.map((link, idx) => (
                                        <motion.div
                                            key={link.path}
                                            initial={{ opacity: 0, x: -14 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            transition={{ delay: 0.1 + idx * 0.04, duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                                        >
                                            <NavLink
                                                to={link.path}
                                                onClick={() => setIsMobileOpen?.(false)}
                                                className={({ isActive }) =>
                                                    `group flex items-center space-x-3 rounded-2xl px-4 py-3 font-semibold transition-all ${
                                                        isActive
                                                            ? "bg-[#EEF6FF] text-[#1F5A96] border border-[#CBE0F7] shadow-sm"
                                                            : "text-[#3B4E66] hover:bg-[#F5F9FF] hover:text-[#1F5A96]"
                                                    }`
                                                }
                                            >
                                                <link.icon className="w-5 h-5 shrink-0" />
                                                <span className="whitespace-nowrap">{link.name}</span>
                                            </NavLink>
                                        </motion.div>
                                    ))}
                                </nav>
                            </div>

                            <div className="mt-auto border-t border-[#DCE7F5] p-4">
                                <button
                                    onClick={() => setShowLogoutModal(true)}
                                    className="w-full flex items-center space-x-3 rounded-2xl px-4 py-3 font-semibold text-red-600 transition-all group hover:bg-red-50"
                                >
                                    <LogOut className="w-5 h-5 group-hover:scale-110 transition-transform" />
                                    <span>Logout</span>
                                </button>
                            </div>
                        </motion.aside>
                    </div>
                )}
            </AnimatePresence>

            {/* Desktop Sticky Sidebar */}
            <aside
                className={`hidden lg:sticky top-0 z-50 lg:flex h-screen shrink-0 flex-col overflow-y-auto border-r border-[#DCE7F5] bg-white/80 backdrop-blur-xl transition-all duration-300 ${
                    collapsed ? "w-20" : "w-60"
                }`}
            >
                <div className={`flex items-center ${collapsed ? "flex-col justify-center gap-3 px-2 py-4" : "justify-between gap-3 px-6 py-5"}`}>
                    {!collapsed && (
                        <NavLink to="/" className="flex items-center">
                            <img src={logo} alt="Synapse" className="h-28 w-auto object-contain" />
                        </NavLink>
                    )}
                    {collapsed && (
                        <NavLink to="/" className="flex items-center justify-center shrink-0">
                            <img src={logoIcon} alt="Synapse" className="h-12 w-12 object-contain" />
                        </NavLink>
                    )}
                    
                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={onToggleCollapse}
                            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#CBE0F7] bg-white/75 text-[#3B4E66] shadow-sm transition-colors hover:bg-[#EEF6FF] hover:text-[#1F5A96]"
                            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
                            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
                        >
                            {collapsed ? <ChevronRight className="h-5 w-5" /> : <ChevronLeft className="h-5 w-5" />}
                        </button>
                    </div>
                </div>

                <div className={collapsed ? "px-3 pb-6" : "px-6 pb-6"}>
                    <nav className="space-y-2">
                        {currentLinks.map((link) => (
                            <NavLink
                                key={link.path}
                                to={link.path}
                                className={({ isActive }) =>
                                    `group flex items-center rounded-xl font-semibold transition-all ${
                                        collapsed ? "justify-center px-3 py-3" : "space-x-3 px-4 py-3"
                                    } ${isActive
                                        ? "bg-[#EEF6FF] text-[#1F5A96] border border-[#CBE0F7] shadow-sm"
                                        : "text-[#3B4E66] hover:bg-[#F5F9FF] hover:text-[#1F5A96]"
                                    }`
                                }
                                title={collapsed ? link.name : undefined}
                            >
                                <link.icon className="w-5 h-5 shrink-0" />
                                <span className={collapsed ? "hidden" : "whitespace-nowrap truncate"}>{link.name}</span>
                            </NavLink>
                        ))}
                    </nav>
                </div>

                <div className={`mt-auto border-t border-[#DCE7F5] ${collapsed ? "p-3" : "p-6"}`}>
                    <button
                        onClick={() => setShowLogoutModal(true)}
                        className={`w-full flex items-center rounded-xl font-semibold text-red-600 transition-all group hover:bg-red-50 ${
                            collapsed ? "justify-center px-3 py-3" : "space-x-3 px-4 py-3"
                        }`}
                        title={collapsed ? "Logout" : undefined}
                    >
                        <LogOut className="w-5 h-5 group-hover:scale-110 transition-transform" />
                        <span className={collapsed ? "hidden" : ""}>Logout</span>
                    </button>
                </div>
            </aside>
        </>
    );
};

export default Sidebar;
