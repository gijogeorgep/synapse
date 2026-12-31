import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    Users,
    CreditCard,
    ShieldCheck,
    GraduationCap,
    TrendingUp,
    Wallet,
    PlusCircle,
    FileText,
    Megaphone,
    UserPlus,
    Calendar,
    ArrowUpRight,
} from "lucide-react";
import {
    ResponsiveContainer,
    AreaChart,
    Area,
    BarChart,
    Bar,
    PieChart,
    Pie,
    Cell,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
} from "recharts";
import { getOverallStats, getClassroomReports, getAdminPaymentStats } from "../../../api/services";
import { useAuth } from "../../../context/AuthContext";
import LessonAnalytics from "./LessonAnalytics";

const formatCurrency = (amount) =>
    new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0,
    }).format(amount || 0);

const AdminDashboard = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [overallStats, setOverallStats] = useState(null);
    const [paymentStats, setPaymentStats] = useState(null);
    const [classroomReports, setClassroomReports] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                setLoading(true);
                const [statsRes, classroomRes, payStatsRes] = await Promise.all([
                    getOverallStats().catch(() => null),
                    getClassroomReports().catch(() => []),
                    getAdminPaymentStats().catch(() => null),
                ]);

                setOverallStats(statsRes || null);
                setClassroomReports(Array.isArray(classroomRes) ? classroomRes : []);
                setPaymentStats(payStatsRes || null);
            } catch (error) {
                console.error("Failed to fetch admin dashboard data:", error);
                setOverallStats(null);
                setClassroomReports([]);
                setPaymentStats(null);
            } finally {
                setLoading(false);
            }
        };

        fetchDashboardData();
    }, [user?.role]);

    const totalRevenue = paymentStats?.totalRevenue ?? overallStats?.totalRevenue ?? 0;
    const onlineRevenue = paymentStats?.onlineRevenue ?? 0;
    const offlineRevenue = paymentStats?.offlineRevenue ?? 0;
    const netProfit = paymentStats?.profit ?? 0;
    const currentAY = paymentStats?.currentAcademicYear;
    const previousAY = paymentStats?.previousAcademicYear;

    const stats = [
        {
            name: "Total Students",
            value: overallStats?.totalStudents ?? 0,
            sub: `${overallStats?.totalAdmins ?? 0} admins`,
            icon: Users,
            color: "text-blue-600",
            bg: "bg-blue-50",
            path: "/admin/users",
        },
        {
            name: "Total Teachers",
            value: overallStats?.totalTeachers ?? 0,
            sub: `${classroomReports.length} classrooms`,
            icon: ShieldCheck,
            color: "text-indigo-600",
            bg: "bg-indigo-50",
            path: "/admin/users",
        },
        {
            name: "Total Revenue",
            value: formatCurrency(totalRevenue),
            sub: `Online ${formatCurrency(onlineRevenue)} · Offline ${formatCurrency(offlineRevenue)}`,
            icon: CreditCard,
            color: "text-emerald-600",
            bg: "bg-emerald-50",
            path: "/admin/payments",
        },
        {
            name: "Net Profit",
            value: `${netProfit < 0 ? "-" : ""}${formatCurrency(Math.abs(netProfit))}`,
            sub: currentAY?.academicYear ? `AY ${currentAY.academicYear} (Apr–Apr)` : "Revenue minus expenses",
            icon: Wallet,
            color: netProfit >= 0 ? "text-teal-600" : "text-rose-600",
            bg: netProfit >= 0 ? "bg-teal-50" : "bg-rose-50",
            path: "/admin/payments",
        },
    ];

    const quickActions = [
        { label: "Record Payment", icon: PlusCircle, path: "/admin/payments", style: "bg-[#1F5A96] text-white hover:bg-[#164677]" },
        { label: "Create Exam", icon: FileText, path: "/admin/exams/create", style: "bg-white text-slate-700 border border-slate-200 hover:bg-slate-50" },
        { label: "Add User", icon: UserPlus, path: "/admin/users/create", style: "bg-white text-slate-700 border border-slate-200 hover:bg-slate-50" },
        { label: "Announcements", icon: Megaphone, path: "/admin/announcements", style: "bg-white text-slate-700 border border-slate-200 hover:bg-slate-50" },
    ];

    const topClassrooms = [...classroomReports]
        .sort((a, b) => (b.avgScore || 0) - (a.avgScore || 0))
        .slice(0, 5);

    const revenueTrends = overallStats?.revenueTrends || [];

    const modeSplitData = [
        { name: "Online Class (Synapse)", value: onlineRevenue, color: "#0284c7" },
        { name: "Offline Class (S+C)", value: offlineRevenue, color: "#d97706" },
    ].filter((d) => d.value > 0);

    const academicComparisonData = [
        previousAY && {
            name: `AY ${previousAY.academicYear}`,
            Online: previousAY.onlineRevenue || 0,
            Offline: previousAY.offlineRevenue || 0,
            Expense: previousAY.expense || 0,
        },
        currentAY && {
            name: `AY ${currentAY.academicYear}`,
            Online: currentAY.onlineRevenue || 0,
            Offline: currentAY.offlineRevenue || 0,
            Expense: currentAY.expense || 0,
        },
    ].filter(Boolean);

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* Header + Quick Actions */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-slate-800">Admin Command Center</h1>
                    <p className="text-slate-500 mt-1">
                        Live overview of students, classrooms, exams, and financials.
                    </p>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                    {quickActions.map((action) => (
                        <button
                            key={action.label}
                            type="button"
                            onClick={() => navigate(action.path)}
                            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition-all shadow-sm ${action.style}`}
                        >
                            <action.icon className="w-4 h-4" />
                            <span>{action.label}</span>
                        </button>
                    ))}
                </div>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {stats.map((stat) => (
                    <button
                        key={stat.name}
                        type="button"
                        onClick={() => navigate(stat.path)}
                        className="text-left bg-white p-6 rounded-3xl shadow-sm border border-slate-100 hover:shadow-md hover:border-indigo-200 transition-all group"
                    >
                        <div className="flex items-center justify-between">
                            <div className={`${stat.bg} ${stat.color} inline-flex p-3 rounded-2xl`}>
                                <stat.icon className="w-6 h-6" />
                            </div>
                            <ArrowUpRight className="w-4 h-4 text-slate-300 group-hover:text-indigo-500 transition-colors" />
                        </div>
                        <div className="mt-4">
                            <h3 className="text-slate-500 text-xs font-bold uppercase tracking-wider">{stat.name}</h3>
                            {loading ? (
                                <div className="h-8 w-28 bg-slate-100 animate-pulse rounded-lg mt-1.5" />
                            ) : (
                                <p className="text-2xl font-black text-slate-800 mt-1">{stat.value}</p>
                            )}
                            <p className="text-xs text-slate-400 font-medium mt-1 truncate">{stat.sub}</p>
                        </div>
                    </button>
                ))}
            </div>

            {/* Charts Row 1: Revenue Trend Area Chart + Online/Offline Split Donut */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
                    <div className="flex items-center justify-between mb-5">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-emerald-50 text-emerald-600 rounded-xl">
                                <TrendingUp className="w-5 h-5" />
                            </div>
                            <div>
                                <h2 className="text-lg font-bold text-slate-800">Monthly Revenue Trend</h2>
                                <p className="text-xs text-slate-500">Recent monthly collections from completed payments</p>
                            </div>
                        </div>
                    </div>

                    {loading ? (
                        <div className="h-64 bg-slate-50 animate-pulse rounded-2xl" />
                    ) : revenueTrends.length === 0 ? (
                        <p className="text-slate-400 text-sm py-20 text-center">No revenue trend data available yet.</p>
                    ) : (
                        <div className="h-64 w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={revenueTrends} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
                                    <defs>
                                        <linearGradient id="revGradient" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                                            <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                                    <XAxis dataKey="month" tick={{ fontSize: 12, fill: "#64748b" }} axisLine={false} tickLine={false} />
                                    <YAxis
                                        tick={{ fontSize: 12, fill: "#64748b" }}
                                        axisLine={false}
                                        tickLine={false}
                                        tickFormatter={(v) => `₹${v >= 1000 ? `${Math.round(v / 1000)}k` : v}`}
                                    />
                                    <Tooltip
                                        formatter={(value) => [formatCurrency(value), "Revenue"]}
                                        contentStyle={{ borderRadius: "14px", border: "1px solid #e2e8f0", fontSize: "12px" }}
                                    />
                                    <Area
                                        type="monotone"
                                        dataKey="amount"
                                        stroke="#10b981"
                                        strokeWidth={2.5}
                                        fillOpacity={1}
                                        fill="url(#revGradient)"
                                    />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    )}
                </div>

                {/* Online vs Offline Split Donut */}
                <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex flex-col justify-between">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="p-2 bg-sky-50 text-sky-600 rounded-xl">
                            <CreditCard className="w-5 h-5" />
                        </div>
                        <div>
                            <h2 className="text-lg font-bold text-slate-800">Class Mode Split</h2>
                            <p className="text-xs text-slate-500">Online vs Offline revenue</p>
                        </div>
                    </div>

                    {loading ? (
                        <div className="h-52 bg-slate-50 animate-pulse rounded-2xl" />
                    ) : modeSplitData.length === 0 ? (
                        <p className="text-slate-400 text-sm py-16 text-center">No completed revenue yet.</p>
                    ) : (
                        <>
                            <div className="h-48 w-full">
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={modeSplitData}
                                            dataKey="value"
                                            nameKey="name"
                                            cx="50%"
                                            cy="50%"
                                            innerRadius={52}
                                            outerRadius={76}
                                            paddingAngle={4}
                                        >
                                            {modeSplitData.map((entry) => (
                                                <Cell key={entry.name} fill={entry.color} />
                                            ))}
                                        </Pie>
                                        <Tooltip formatter={(value) => formatCurrency(value)} />
                                    </PieChart>
                                </ResponsiveContainer>
                            </div>
                            <div className="space-y-2 pt-3 border-t border-slate-100 text-xs">
                                <div className="flex items-center justify-between">
                                    <span className="flex items-center gap-2 font-semibold text-slate-600">
                                        <span className="w-2.5 h-2.5 rounded-full bg-sky-600" />
                                        Online (Synapse)
                                    </span>
                                    <span className="font-black text-slate-800">{formatCurrency(onlineRevenue)}</span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="flex items-center gap-2 font-semibold text-slate-600">
                                        <span className="w-2.5 h-2.5 rounded-full bg-amber-600" />
                                        Offline (S+C)
                                    </span>
                                    <span className="font-black text-slate-800">{formatCurrency(offlineRevenue)}</span>
                                </div>
                            </div>
                        </>
                    )}
                </div>
            </div>

            {/* Charts Row 2: Academic Year Comparison + Top Classrooms */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
                    <div className="flex items-center gap-3 mb-5">
                        <div className="p-2 bg-indigo-50 text-indigo-600 rounded-xl">
                            <Calendar className="w-5 h-5" />
                        </div>
                        <div>
                            <h2 className="text-lg font-bold text-slate-800">Academic Year Comparison</h2>
                            <p className="text-xs text-slate-500">Last AY vs Current AY (Apr–Apr)</p>
                        </div>
                    </div>

                    {loading ? (
                        <div className="h-64 bg-slate-50 animate-pulse rounded-2xl" />
                    ) : academicComparisonData.length === 0 ? (
                        <p className="text-slate-400 text-sm py-20 text-center">No academic year data yet.</p>
                    ) : (
                        <div className="h-64 w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={academicComparisonData} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                                    <XAxis dataKey="name" tick={{ fontSize: 12, fill: "#64748b" }} axisLine={false} tickLine={false} />
                                    <YAxis
                                        tick={{ fontSize: 12, fill: "#64748b" }}
                                        axisLine={false}
                                        tickLine={false}
                                        tickFormatter={(v) => `₹${v >= 1000 ? `${Math.round(v / 1000)}k` : v}`}
                                    />
                                    <Tooltip
                                        formatter={(value) => formatCurrency(value)}
                                        contentStyle={{ borderRadius: "14px", border: "1px solid #e2e8f0", fontSize: "12px" }}
                                    />
                                    <Legend wrapperStyle={{ fontSize: "12px" }} />
                                    <Bar dataKey="Online" fill="#0284c7" radius={[6, 6, 0, 0]} />
                                    <Bar dataKey="Offline" fill="#d97706" radius={[6, 6, 0, 0]} />
                                    <Bar dataKey="Expense" fill="#e11d48" radius={[6, 6, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    )}
                </div>

                {/* Top Classrooms Chart */}
                <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
                    <div className="flex items-center gap-3 mb-5">
                        <div className="p-2 bg-cyan-50 text-cyan-600 rounded-xl">
                            <GraduationCap className="w-5 h-5" />
                        </div>
                        <div>
                            <h2 className="text-lg font-bold text-slate-800">Top Classrooms</h2>
                            <p className="text-xs text-slate-500">Ranked by average exam score (%)</p>
                        </div>
                    </div>

                    {loading ? (
                        <div className="h-64 bg-slate-50 animate-pulse rounded-2xl" />
                    ) : topClassrooms.length === 0 ? (
                        <p className="text-slate-400 text-sm py-20 text-center">No classroom report data available yet.</p>
                    ) : (
                        <div className="h-64 w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={topClassrooms} layout="vertical" margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false} />
                                    <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 12, fill: "#64748b" }} unit="%" />
                                    <YAxis
                                        type="category"
                                        dataKey="name"
                                        width={120}
                                        tick={{ fontSize: 11, fill: "#334155", fontWeight: 600 }}
                                        axisLine={false}
                                        tickLine={false}
                                    />
                                    <Tooltip
                                        formatter={(value) => [`${value}%`, "Avg Score"]}
                                        contentStyle={{ borderRadius: "14px", border: "1px solid #e2e8f0", fontSize: "12px" }}
                                    />
                                    <Bar dataKey="avgScore" fill="#0891b2" radius={[0, 8, 8, 0]} barSize={20} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    )}
                </div>
            </div>

            <LessonAnalytics />
        </div>
    );
};

export default AdminDashboard;
