import {
    GraduationCap,
    Users,
    FileText,
    FileCheck,
    ArrowRight,
    Video,
    Upload,
    BookOpen,
    BarChart3,
    Clock,
    CheckCircle2,
    AlertCircle,
    Loader2,
    TrendingUp,
    Table,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useEffect, useState, useCallback } from "react";
import toast from "react-hot-toast";
import { getThemeStyles } from "../../utils/themeUtils";
import { getTeacherClassrooms, getMyTeacherStats, getSettings, getMyTeacherLessonStats } from "../../api/services";

const TeacherDashboard = () => {
    const { user } = useAuth();
    const navigate = useNavigate();

    const [classrooms, setClassrooms] = useState([]);
    const [loadingClassrooms, setLoadingClassrooms] = useState(true);
    const [stats, setStats] = useState(null);
    const [lessonStats, setLessonStats] = useState(null);
    const [loadingStats, setLoadingStats] = useState(true);
    const [statsError, setStatsError] = useState(false);
    const [settings, setSettings] = useState(null);

    useEffect(() => {
        const fetchClassrooms = async () => {
            try {
                setLoadingClassrooms(true);
                const data = await getTeacherClassrooms();
                setClassrooms(Array.isArray(data) ? data : []);
            } catch (error) {
                console.error("Error fetching classrooms:", error);
                toast.error("Could not load your classrooms.");
            } finally {
                setLoadingClassrooms(false);
            }
        };
        fetchClassrooms();
    }, []);

    const fetchStats = useCallback(async () => {
        try {
            setLoadingStats(true);
            setStatsError(false);
            const [statsData, lessonStatsData] = await Promise.all([
                getMyTeacherStats(),
                getMyTeacherLessonStats()
            ]);
            setStats(statsData);
            setLessonStats(lessonStatsData);
        } catch (error) {
            console.error("Error fetching teacher stats:", error);
            setStatsError(true);
        } finally {
            setLoadingStats(false);
        }
    }, []);

    useEffect(() => {
        fetchStats();
    }, [fetchStats]);

    useEffect(() => {
        const fetchSettings = async () => {
            try {
                const data = await getSettings();
                setSettings(data);
            } catch (error) {
                console.error("Error fetching settings:", error);
            }
        };
        fetchSettings();
    }, []);

    const totalStudents = stats?.totalStudents ?? 0;
    const pendingSubmissions = stats?.pendingSubmissions ?? 0;
    const totalExams = stats?.totalExams ?? 0;
    const materialsUploaded = stats?.materialsUploaded ?? 0;
    const avgPerformance = stats?.avgPerformance ?? 0;
    const activeExams = stats?.activeExams ?? 0;
    const classroomBreakdown = stats?.classroomBreakdown ?? [];
    const subjectPerformance = stats?.subjectPerformance ?? [];
    const recentSubmissions = stats?.recentSubmissions ?? [];

    const { totalHours = 0, totalLessons = 0 } = lessonStats || {};

    return (
        <div className="space-y-10 animate-in fade-in slide-in-from-bottom-6 duration-700">
            <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                    <div className="flex items-center space-x-2 text-[#1F5A96] font-bold tracking-wide uppercase text-xs mb-2">
                        <GraduationCap className="w-4 h-4" />
                        <span>Teacher Portal</span>
                    </div>
                    <h1 className="text-4xl font-extrabold text-[#0B1F3A] tracking-tight">
                        Welcome, <span className="text-logo-gradient">{user?.name?.split(" ")[0] || "Teacher"}</span>!
                    </h1>
                    <p className="text-[#3B4E66] mt-2 text-lg">
                        Manage your classrooms, post live links, upload materials, and review student
                        work.
                    </p>
                </div>

                <div className="flex flex-wrap gap-3">
                    <button
                        type="button"
                        onClick={() => navigate("/teacher/classrooms")}
                        className="btn-primary-blue px-5 py-3 rounded-full text-sm font-semibold"
                    >
                        My classrooms
                    </button>
                    <button
                        type="button"
                        onClick={() => navigate("/teacher/exams")}
                        className="glass-panel px-5 py-3 rounded-full border-[#CBE0F7] text-[#0B1F3A] text-sm font-semibold hover:bg-white transition-colors"
                    >
                        Manage exams
                    </button>
                </div>
            </header>

            {/* Stats */}
            {loadingStats ? (
                <div className="flex items-center justify-center py-12">
                    <Loader2 className="w-8 h-8 animate-spin text-[#1F5A96]" />
                    <span className="ml-3 text-[#3B4E66] text-sm font-medium">Loading dashboard data...</span>
                </div>
            ) : statsError ? (
                <div className="glass-panel rounded-3xl border-rose-200 bg-rose-50/60 p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div className="flex items-center gap-3 text-rose-700">
                        <AlertCircle className="w-5 h-5 shrink-0" />
                        <span className="text-sm font-semibold">Failed to load dashboard statistics. Please try again.</span>
                    </div>
                    <button
                        type="button"
                        onClick={fetchStats}
                        className="px-4 py-2 rounded-full bg-white border border-rose-200 text-rose-700 text-xs font-bold hover:bg-rose-50 transition-colors"
                    >
                        Retry
                    </button>
                </div>
            ) : (
                <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-5">
                        {[
                            {
                                label: "My classes",
                                value: String(stats?.totalClassrooms ?? classrooms.length),
                                icon: GraduationCap,
                                tone: "bg-[#EEF6FF] text-[#1F5A96] border-[#CBE0F7]",
                            },
                            {
                                label: "Total students",
                                value: String(totalStudents),
                                icon: Users,
                                tone: "bg-[#E1EEFD] text-[#0D356E] border-[#CBE0F7]",
                            },
                            {
                                label: "Hours Taught",
                                value: `${totalHours} Hrs`,
                                sub: `${totalLessons} classes logged`,
                                icon: Clock,
                                tone: "bg-[#DCEEFF] text-[#1F5A96] border-[#CBE0F7]",
                            },
                            {
                                label: "Pending submissions",
                                value: String(pendingSubmissions),
                                icon: FileCheck,
                                tone: pendingSubmissions > 0
                                    ? "bg-amber-50 text-amber-700 border-amber-100"
                                    : "bg-emerald-50 text-emerald-700 border-emerald-100",
                            },
                            {
                                label: "Exams created",
                                value: String(totalExams),
                                sub: activeExams > 0 ? `${activeExams} active` : null,
                                icon: FileText,
                                tone: "bg-emerald-50 text-emerald-700 border-emerald-100",
                            },
                        ].map((stat) => (
                            <div
                                key={stat.label}
                                className="glass-panel rounded-3xl border-[#DCE7F5] p-6 flex items-center justify-between gap-4"
                            >
                                <div>
                                    <p className="text-xs font-semibold text-[#3D6898] uppercase tracking-wide">
                                        {stat.label}
                                    </p>
                                    <p className="mt-2 text-3xl font-extrabold text-[#0B1F3A]">
                                        {stat.value}
                                    </p>
                                    {stat.sub && (
                                        <p className="text-[11px] font-bold text-emerald-600 mt-1">{stat.sub}</p>
                                    )}
                                </div>
                                <div
                                    className={`w-12 h-12 rounded-2xl border flex items-center justify-center ${stat.tone}`}
                                >
                                    <stat.icon className="w-6 h-6" />
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Analytics Section */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {/* Classroom Performance Breakdown */}
                        <div className="glass-panel rounded-3xl border-[#DCE7F5] p-6 md:p-8">
                            <div className="flex items-center justify-between gap-3 mb-6">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-2xl bg-[#E1EEFD] border border-[#CBE0F7] flex items-center justify-center">
                                        <BarChart3 className="w-5 h-5 text-[#0D356E]" />
                                    </div>
                                    <div>
                                        <h3 className="text-base font-bold text-[#0B1F3A]">Classroom Performance</h3>
                                        <p className="text-xs text-[#3B4E66]">Average student scores per classroom</p>
                                    </div>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => navigate("/teacher/analytics")}
                                    className="text-xs font-semibold text-[#1F5A96] hover:underline inline-flex items-center gap-1 shrink-0"
                                >
                                    <span>Full analytics</span>
                                    <ArrowRight className="w-3.5 h-3.5" />
                                </button>
                            </div>
                            {classroomBreakdown.length === 0 ? (
                                <div className="text-center py-10 glass-subtle rounded-2xl border border-dashed border-[#CBE0F7]">
                                    <p className="text-sm text-[#3B4E66]">No classroom data yet.</p>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    {classroomBreakdown.map((cls) => (
                                        <div key={cls._id} className="space-y-2">
                                            <div className="flex items-center justify-between">
                                                <div className="flex items-center gap-2 min-w-0">
                                                    <span className="text-sm font-semibold text-[#0B1F3A] truncate">{cls.name}</span>
                                                    <span className="text-[10px] font-bold text-[#3D6898] uppercase tracking-wider shrink-0">
                                                        {cls.studentCount} students
                                                    </span>
                                                </div>
                                                <div className="flex items-center gap-3 shrink-0">
                                                    {cls.pendingCount > 0 && (
                                                        <span className="text-[10px] font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full">
                                                            {cls.pendingCount} pending
                                                        </span>
                                                    )}
                                                    <span className="text-sm font-extrabold text-[#0B1F3A]">{cls.avgPerformance}%</span>
                                                </div>
                                            </div>
                                            <div className="w-full bg-[#DCE7F5] rounded-full h-2.5 overflow-hidden">
                                                <div
                                                    className={`h-full rounded-full transition-all duration-700 ${cls.avgPerformance >= 70 ? "bg-emerald-500" :
                                                        cls.avgPerformance >= 40 ? "bg-amber-500" :
                                                            cls.avgPerformance > 0 ? "bg-rose-500" : "bg-[#CBE0F7]"
                                                        }`}
                                                    style={{ width: `${Math.max(cls.avgPerformance, 2)}%` }}
                                                />
                                            </div>
                                            <div className="flex gap-3 text-[10px] font-semibold text-[#3D6898]">
                                                <span>{cls.examCount} exams</span>
                                                <span>•</span>
                                                <span>{cls.assignmentCount} assignments</span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Subject Performance */}
                        <div className="glass-panel rounded-3xl border-[#DCE7F5] p-6 md:p-8">
                            <div className="flex items-center gap-3 mb-6">
                                <div className="w-10 h-10 rounded-2xl bg-[#EEF6FF] border border-[#CBE0F7] flex items-center justify-center">
                                    <TrendingUp className="w-5 h-5 text-[#1F5A96]" />
                                </div>
                                <div>
                                    <h3 className="text-base font-bold text-[#0B1F3A]">Subject Performance</h3>
                                    <p className="text-xs text-[#3B4E66]">Average scores by subject across all exams</p>
                                </div>
                            </div>
                            {subjectPerformance.length === 0 ? (
                                <div className="text-center py-10 glass-subtle rounded-2xl border border-dashed border-[#CBE0F7]">
                                    <p className="text-sm text-[#3B4E66]">No exam results yet.</p>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    {subjectPerformance.map((sub) => {
                                        const bgClass = sub.average >= 70 ? "bg-emerald-50/50 border-emerald-100/50" : sub.average >= 40 ? "bg-amber-50/50 border-amber-100/50" : "bg-rose-50/50 border-rose-100/50";
                                        const textClass = sub.average >= 70 ? "text-emerald-700" : sub.average >= 40 ? "text-amber-700" : "text-rose-700";
                                        const barClass = sub.average >= 70 ? "bg-emerald-500" : sub.average >= 40 ? "bg-amber-500" : "bg-rose-500";
                                        return (
                                            <div key={sub.subject} className={`p-4 rounded-2xl border ${bgClass}`}>
                                                <div className="flex items-center justify-between mb-2">
                                                    <span className="text-sm font-bold text-[#0B1F3A]">{sub.subject}</span>
                                                    <span className={`text-lg font-extrabold ${textClass}`}>{sub.average}%</span>
                                                </div>
                                                <div className="w-full bg-white rounded-full h-2 overflow-hidden">
                                                    <div
                                                        className={`h-full rounded-full transition-all duration-700 ${barClass}`}
                                                        style={{ width: `${sub.average}%` }}
                                                    />
                                                </div>
                                                <p className="text-[10px] font-semibold text-[#3B4E66] mt-2">{sub.examsTaken} exams taken by students</p>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}

                            {/* Quick stats row */}
                            <div className="mt-6 grid grid-cols-2 gap-3">
                                <div className="p-4 rounded-2xl bg-white/75 border border-[#DCE7F5] text-center">
                                    <p className="text-2xl font-extrabold text-[#0B1F3A]">{materialsUploaded}</p>
                                    <p className="text-[10px] font-bold text-[#3D6898] uppercase tracking-wider mt-1">Materials uploaded</p>
                                </div>
                                <div className="p-4 rounded-2xl bg-white/75 border border-[#DCE7F5] text-center">
                                    <p className="text-2xl font-extrabold text-[#0B1F3A]">{avgPerformance}%</p>
                                    <p className="text-[10px] font-bold text-[#3D6898] uppercase tracking-wider mt-1">Avg performance</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Recent Submissions */}
                    <div className="glass-panel rounded-3xl border-[#DCE7F5] p-6 md:p-8">
                        <div className="flex items-center justify-between mb-6">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-2xl bg-amber-50 border border-amber-100 flex items-center justify-center">
                                    <FileCheck className="w-5 h-5 text-amber-600" />
                                </div>
                                <div>
                                    <h3 className="text-base font-bold text-[#0B1F3A]">Recent Submissions</h3>
                                    <p className="text-xs text-[#3B4E66]">{stats?.totalSubmissions ?? 0} total submissions • {pendingSubmissions} pending review</p>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={() => navigate("/teacher/classrooms")}
                                className="glass-subtle inline-flex items-center gap-1.5 px-4 py-2 rounded-full border-[#CBE0F7] text-[#1F5A96] text-xs font-semibold hover:bg-white transition-colors"
                            >
                                <span>Review all</span>
                                <ArrowRight className="w-3.5 h-3.5" />
                            </button>
                        </div>
                        {recentSubmissions.length === 0 ? (
                            <div className="text-center py-10 glass-subtle rounded-2xl border border-dashed border-[#CBE0F7]">
                                <p className="text-sm text-[#3B4E66]">No submissions received yet.</p>
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {recentSubmissions.map((sub) => (
                                    <div key={sub._id} className="flex items-center justify-between gap-4 p-4 rounded-2xl bg-white/75 border border-[#DCE7F5] hover:border-[#CBE0F7] transition-colors">
                                        <div className="flex items-center gap-3 min-w-0">
                                            <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${sub.status === 'Graded' ? 'bg-emerald-50' : 'bg-amber-50'
                                                }`}>
                                                {sub.status === 'Graded'
                                                    ? <CheckCircle2 className="w-4.5 h-4.5 text-emerald-600" />
                                                    : <Clock className="w-4.5 h-4.5 text-amber-600" />}
                                            </div>
                                            <div className="min-w-0">
                                                <p className="text-sm font-semibold text-[#0B1F3A] truncate">{sub.studentName}</p>
                                                <p className="text-[11px] text-[#3B4E66] truncate">{sub.assignmentTitle}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-3 shrink-0">
                                            {sub.status === 'Graded' && sub.grade && (
                                                <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg">
                                                    {sub.grade}
                                                </span>
                                            )}
                                            <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${sub.status === 'Graded'
                                                ? 'bg-emerald-100 text-emerald-700'
                                                : 'bg-amber-100 text-amber-700'
                                                }`}>
                                                {sub.status}
                                            </span>
                                            <span className="text-[10px] text-[#3D6898] font-medium">
                                                {new Date(sub.submittedAt).toLocaleDateString()}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </>
            )}

            {/* Quick actions */}
            <div className="glass-panel rounded-3xl border-[#DCE7F5] p-6 md:p-8">
                <h3 className="text-lg font-semibold text-[#0B1F3A] mb-2">Quick actions</h3>
                <p className="text-sm text-[#3B4E66] mb-6">
                    Post live links, upload lecture notes, and review student submissions.
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    {[
                        {
                            title: "Classrooms",
                            desc: "Post live links, upload notes, view students.",
                            icon: Video,
                            onClick: () => navigate("/teacher/classrooms"),
                        },
                        {
                            title: "Review submissions",
                            desc: "View and grade work submitted by students.",
                            icon: FileCheck,
                            onClick: () => navigate("/teacher/classrooms"),
                        },
                        {
                            title: "Upload materials",
                            desc: "Browse and manage lecture notes, PPT, and PDFs.",
                            icon: Upload,
                            onClick: () => navigate("/teacher/materials"),
                        },
                        {
                            title: "Update Tracker Sheet",
                            desc: "Update the student tracking excel or google sheet.",
                            icon: Table,
                            onClick: () => {
                                if (settings?.teacherTrackerLink) {
                                    window.open(settings.teacherTrackerLink, "_blank", "noopener,noreferrer");
                                } else {
                                    toast.error("Tracker link has not been set by the admin.");
                                }
                            },
                        },
                    ].map((card) => (
                        <button
                            key={card.title}
                            type="button"
                            onClick={card.onClick}
                            className="text-left p-5 rounded-2xl border border-[#DCE7F5] bg-white/75 hover:bg-[#EEF6FF] hover:border-[#CBE0F7] transition-colors group"
                        >
                            <div className="w-10 h-10 rounded-xl bg-[#E1EEFD] flex items-center justify-center mb-3">
                                <card.icon className="w-5 h-5 text-[#1F5A96]" />
                            </div>
                            <p className="text-sm font-bold text-[#0B1F3A]">{card.title}</p>
                            <p className="mt-1 text-sm text-[#3B4E66]">{card.desc}</p>
                            <div className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-[#1F5A96]">
                                <span>Open</span>
                                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                            </div>
                        </button>
                    ))}
                </div>
            </div>

            {/* My classes preview */}
            <div className="glass-panel rounded-[2.5rem] border-[#DCE7F5] p-6 md:p-8 space-y-6">
                <div className="flex items-center justify-between gap-4 mb-4">
                    <div>
                        <h3 className="text-lg md:text-xl font-semibold text-[#0B1F3A]">Your Allocated Classrooms</h3>
                        <p className="text-sm text-[#3B4E66]">The batches you are assigned to teach.</p>
                    </div>
                    <button
                        type="button"
                        onClick={() => navigate("/teacher/classrooms")}
                        className="glass-subtle inline-flex items-center gap-2 px-4 py-2 rounded-full border-[#CBE0F7] text-[#1F5A96] text-xs font-semibold hover:bg-white transition-colors"
                    >
                        <span>View all</span>
                        <ArrowRight className="w-4 h-4" />
                    </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {loadingClassrooms ? (
                        <div className="md:col-span-3 text-center py-10 text-[#3B4E66]">Loading your classrooms...</div>
                    ) : classrooms.length === 0 ? (
                        <div className="md:col-span-3 text-center py-10 text-[#3B4E66] glass-subtle rounded-3xl border border-dashed border-[#CBE0F7]">
                            You have not been assigned to teach any classrooms yet.
                        </div>
                    ) : (
                        classrooms.slice(0, 3).map(c => {
                            // Find matching breakdown for real per-classroom stats
                            const bd = classroomBreakdown.find(b => b._id === c._id) || {};
                            const styles = getThemeStyles(c.themeColor);
                            return (
                                <button
                                    type="button"
                                    key={c._id}
                                    onClick={() => navigate(`/teacher/classroom/${c._id}`, { state: { classroom: c } })}
                                    className="text-left w-full p-5 border border-[#DCE7F5] rounded-3xl bg-white/80 shadow-sm hover:shadow-md cursor-pointer transition-all relative overflow-hidden group"
                                    style={styles.borderStyle}
                                >
                                    <div
                                        className="absolute top-0 right-0 w-32 h-32 -mr-16 -mt-16 rounded-full group-hover:scale-150 transition-transform duration-700 z-0 opacity-15"
                                        style={styles.bannerStyle}
                                    ></div>
                                    <div className="relative z-10">
                                        <div
                                            className="w-12 h-12 rounded-2xl flex items-center justify-center mb-4"
                                            style={styles.accentBgStyle}
                                        >
                                            <GraduationCap className="w-6 h-6" />
                                        </div>
                                        <h3 className="font-bold text-xl text-[#0B1F3A] mb-1">{c.name}</h3>
                                        <p className="text-sm font-medium" style={styles.textColorStyle}>Class {c.className} • {c.board}</p>

                                        <div className="mt-4 flex flex-wrap gap-2">
                                            {c.subjects?.slice(0, 3).map(sub => (
                                                <span key={sub} className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 bg-[#EEF6FF] text-[#1F5A96] rounded-lg">
                                                    {sub}
                                                </span>
                                            ))}
                                        </div>

                                        <div className="mt-6 flex items-center justify-between border-t border-[#DCE7F5] pt-4">
                                            <div className="flex items-center space-x-2 text-[#3B4E66] text-xs font-semibold">
                                                <Users className="w-4 h-4" />
                                                <span>{c.students?.length || 0} Students</span>
                                            </div>
                                            {bd.pendingCount > 0 && (
                                                <span className="text-[10px] font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full">
                                                    {bd.pendingCount} pending
                                                </span>
                                            )}
                                            <span className="text-xs font-semibold text-[#3D6898] group-hover:text-[#1F5A96] transition-colors">Manage</span>
                                        </div>
                                    </div>
                                </button>
                            );
                        })
                    )}
                </div>
            </div>
        </div>
    );
};

export default TeacherDashboard;
