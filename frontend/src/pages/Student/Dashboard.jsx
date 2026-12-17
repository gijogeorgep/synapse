import { useState, useEffect } from "react";
import { GraduationCap, Award, ClipboardCheck, BookOpen, TrendingUp, ArrowRight, Clock } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { getMyResults, getMyClassrooms, getMyStudentStats, getExams, getEvents, getMyAssignments } from "../../api/services";

const StudentDashboard = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [results, setResults] = useState([]);
    const [loadingResults, setLoadingResults] = useState(true);
    const [classrooms, setClassrooms] = useState([]);
    const [loadingClassrooms, setLoadingClassrooms] = useState(true);
    const [analytics, setAnalytics] = useState(null);
    const [upcomingExams, setUpcomingExams] = useState([]);
    const [events, setEvents] = useState([]);
    const [assignments, setAssignments] = useState([]);

    const subjects = user?.subjects || ["Physics", "Chemistry", "Mathematics", "Biology"];
    const enrolledLabel = classrooms.length > 0
        ? classrooms.slice(0, 2).map((c) => c.name).filter(Boolean).join(", ") +
          (classrooms.length > 2 ? ` +${classrooms.length - 2} more` : "")
        : user?.class
            ? `Class ${user.class}`
            : null;

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                setLoadingResults(true);
                setLoadingClassrooms(true);

                // Fetch results, classrooms, analytics, and exams in parallel
                const [resultsData, classroomsData, analyticsData, examsData, eventsData, assignmentsData] = await Promise.all([
                    getMyResults().catch(() => []),
                    getMyClassrooms().catch(() => []),
                    getMyStudentStats().catch(() => null),
                    getExams().catch(() => []),
                    getEvents().catch(() => []),
                    getMyAssignments().catch(() => [])
                ]);

                setResults(Array.isArray(resultsData) ? resultsData.filter(r => r.exam) : []);
                const fetchedClassrooms = Array.isArray(classroomsData) ? classroomsData : [];
                setClassrooms(fetchedClassrooms);
                setAnalytics(analyticsData);
                setUpcomingExams(Array.isArray(examsData) ? examsData : []);
                setEvents(Array.isArray(eventsData) ? eventsData : []);
                setAssignments(Array.isArray(assignmentsData) ? assignmentsData : []);

                // Redirect independent students to selection if no classrooms
                if (user?.userType === 'independent' && fetchedClassrooms.length === 0) {
                    navigate("/student/select-classroom");
                }
            } catch (error) {
                console.error("Error fetching dashboard data:", error);
            } finally {
                setLoadingResults(false);
                setLoadingClassrooms(false);
            }
        };
        fetchDashboardData();
    }, []);

    const examsAttended = results.length;

    // Calculate avg grade from real results
    const calculateAvgGrade = () => {
        if (results.length === 0) return "N/A";
        const totalPercentage = results.reduce((acc, res) => {
            const percentage = res.exam ? (res.score / res.exam.duration) * 100 : 0;
            return acc + percentage;
        }, 0);
        const avg = totalPercentage / results.length;
        if (avg >= 90) return "A+";
        if (avg >= 80) return "A";
        if (avg >= 70) return "B";
        if (avg >= 60) return "C";
        if (avg >= 50) return "D";
        return "F";
    };

    const avgGrade = calculateAvgGrade();
    const rank = user?.stats?.rank || "# -";
    const classesCount = subjects.length;

    const today = new Date();
    const currentYear = today.getFullYear();
    const currentMonth = today.getMonth(); // 0-indexed

    return (
        <div className="space-y-10 animate-in fade-in slide-in-from-bottom-6 duration-700">
            {/* Header Section */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                    <div className="flex items-center space-x-2 text-[#1F5A96] font-bold tracking-wide uppercase text-xs mb-2">
                        <GraduationCap className="w-4 h-4" />
                        <span>Student Portal</span>
                    </div>
                    <h1 className="text-4xl font-extrabold text-[#0B1F3A] tracking-tight">
                        Welcome back, <span className="text-logo-gradient">{user?.name?.split(' ')[0] || 'Student'}</span>!
                    </h1>
                    <p className="text-[#3B4E66] mt-2 text-lg">
                        {loadingClassrooms ? (
                            "Ready for today's lessons?"
                        ) : enrolledLabel ? (
                            <>You are enrolled in <span className="font-semibold text-[#0B1F3A]">{enrolledLabel}</span>. Ready for today's lessons?</>
                        ) : (
                            "You are not enrolled in any classroom yet."
                        )}
                    </p>
                </div>

                <div className="flex flex-wrap gap-3">
                    <button
                        type="button"
                        onClick={() => navigate("/student/classrooms")}
                        className="btn-primary-blue px-5 py-3 rounded-full text-sm font-semibold"
                    >
                        Open classrooms
                    </button>
                    <button
                        type="button"
                        onClick={() => navigate("/student/exams")}
                        className="glass-panel px-5 py-3 rounded-full border-[#CBE0F7] text-[#0B1F3A] text-sm font-semibold hover:bg-white transition-colors"
                    >
                        View exams
                    </button>
                </div>
            </div>

            {/* Overview stats */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {[
                    {
                        label: "Exams attended",
                        value: String(examsAttended),
                        icon: ClipboardCheck,
                        tone: "bg-[#EEF6FF] text-[#1F5A96] border-[#CBE0F7]",
                    },
                    {
                        label: "Classrooms",
                        value: String(classrooms.length),
                        icon: BookOpen,
                        tone: "bg-[#E1EEFD] text-[#0D356E] border-[#CBE0F7]",
                    },
                    {
                        label: "Average grade",
                        value: String(avgGrade),
                        icon: Award,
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
                        </div>
                        <div className={`w-12 h-12 rounded-2xl border flex items-center justify-center ${stat.tone}`}>
                            <stat.icon className="w-6 h-6" />
                        </div>
                    </div>
                ))}
            </div>

            {/* Allocated Classrooms Section */}
            <div className="glass-panel rounded-[2.5rem] border-[#DCE7F5] p-6 md:p-8 space-y-6">
                <div className="flex items-center justify-between gap-4">
                    <div>
                        <h2 className="text-lg md:text-xl font-semibold text-[#0B1F3A]">
                            My Classrooms
                        </h2>
                        <p className="text-sm text-[#3B4E66]">
                            The learning batches you've been assigned to.
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={() => navigate("/student/classrooms")}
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
                            You have not been assigned to any classrooms yet.
                        </div>
                    ) : (
                        classrooms.slice(0, 3).map(c => (
                            <div key={c._id} onClick={() => navigate("/student/classrooms")} className="p-5 border border-[#DCE7F5] rounded-3xl bg-white/80 shadow-sm hover:shadow-md cursor-pointer transition-all relative overflow-hidden group" style={{ borderColor: c.themeColor ? `${c.themeColor}20` : undefined }}>
                                <div 
                                    className="absolute top-0 right-0 w-32 h-32 -mr-16 -mt-16 rounded-full group-hover:scale-150 transition-transform duration-700 z-0 opacity-10"
                                    style={{ background: c.themeColor || '#1F5A96' }}
                                ></div>
                                <div className="relative z-10">
                                    <div 
                                        className="w-12 h-12 rounded-2xl flex items-center justify-center mb-4"
                                        style={{ background: c.themeColor ? `${c.themeColor}15` : '#EEF6FF', color: c.themeColor?.startsWith('linear') ? '#1F5A96' : (c.themeColor || '#1F5A96') }}
                                    >
                                        <BookOpen className="w-6 h-6" />
                                    </div>
                                    <h3 className="font-bold text-xl text-[#0B1F3A] mb-1">{c.name}</h3>
                                    <p className="text-sm font-medium" style={{ color: c.themeColor?.startsWith('linear') ? '#1F5A96' : (c.themeColor || '#1F5A96') }}>Class {c.className} • {c.board}</p>

                                    <div className="mt-4 flex flex-wrap gap-2">
                                        {c.subjects?.slice(0, 3).map(sub => (
                                            <span key={sub} className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 bg-[#EEF6FF] text-[#1F5A96] rounded-lg">
                                                {sub}
                                            </span>
                                        ))}
                                    </div>

                                    <div className="mt-6 flex items-center justify-between border-t border-[#DCE7F5] pt-4">
                                        <div className="flex -space-x-2 overflow-hidden">
                                            {/* Combined stack of teachers and students */}
                                            {c.teachers?.slice(0, 2).map((t) => (
                                                <div key={t._id} className="w-8 h-8 rounded-full border-2 border-white bg-[#E1EEFD] flex items-center justify-center text-[#0D356E] text-[10px] font-bold shrink-0 z-10 overflow-hidden" title={`Teacher: ${t.name}`}>
                                                    {t.avatarUrl ? <img src={t.avatarUrl} alt={t.name} className="w-full h-full object-cover" /> : t.name?.charAt(0)}
                                                </div>
                                            ))}
                                            {c.students?.slice(0, 5).map((s, sIdx) => (
                                                <div key={s._id || sIdx} className="w-8 h-8 rounded-full border-2 border-white bg-[#EEF6FF] flex items-center justify-center text-[#1F5A96] text-[10px] font-bold shrink-0 overflow-hidden" title={s.name}>
                                                    {s.avatarUrl ? <img src={s.avatarUrl} alt={s.name} className="w-full h-full object-cover" /> : s.name?.charAt(0)}
                                                </div>
                                            ))}
                                            {c.students?.length > 5 && (
                                                <div className="w-8 h-8 rounded-full border-2 border-white bg-[#F5F9FF] flex items-center justify-center text-[#3D6898] text-[10px] font-bold shrink-0">
                                                    +{c.students.length - 5}
                                                </div>
                                            )}
                                        </div>
                                        <span className="text-xs font-semibold text-[#3D6898] group-hover:text-[#1F5A96] transition-colors">Enter</span>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>

            {/* Recent Results Section */}
            <div className="glass-panel rounded-[2.5rem] border-[#DCE7F5] p-6 md:p-8 space-y-6">
                <div className="flex items-center justify-between gap-4">
                    <div>
                        <h2 className="text-lg md:text-xl font-semibold text-[#0B1F3A]">
                            Recent Performance
                        </h2>
                        <p className="text-sm text-[#3B4E66]">
                            Your most recent exam submissions and scores.
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={() => navigate("/student/exams")}
                        className="btn-primary-blue inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold"
                    >
                        <span>View all results</span>
                        <ArrowRight className="w-4 h-4" />
                    </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {loadingResults ? (
                        <div className="md:col-span-3 text-center py-10 text-[#3B4E66]">Loading your results...</div>
                    ) : results.length === 0 ? (
                        <div className="md:col-span-3 text-center py-10 text-[#3B4E66] glass-subtle rounded-3xl border border-dashed border-[#CBE0F7]">
                            No exams taken yet. Start with your first assessment!
                        </div>
                    ) : (
                        results.slice(0, 3).map((res) => {
                            const percentage = res.exam ? (res.score / res.exam.duration) * 100 : 0;
                            let grade = 'F';
                            if (percentage >= 90) grade = 'A+';
                            else if (percentage >= 80) grade = 'A';
                            else if (percentage >= 70) grade = 'B';
                            else if (percentage >= 60) grade = 'C';
                            else if (percentage >= 50) grade = 'D';

                            return (
                                <div key={res._id} className="p-5 rounded-3xl bg-white/75 border border-[#DCE7F5] hover:border-[#3495E6]/50 hover:bg-[#EEF6FF]/60 transition-all group">
                                    <div className="flex justify-between items-start mb-4">
                                        <div className="p-2.5 bg-white rounded-xl shadow-sm group-hover:bg-[#E1EEFD] transition-colors">
                                            <Award className="w-5 h-5 text-[#1F5A96]" />
                                        </div>
                                        <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase ${percentage >= 50 ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
                                            Grade {grade}
                                        </span>
                                    </div>
                                    <h3 className="font-bold text-[#0B1F3A] truncate mb-1">{res.exam.title}</h3>
                                    <p className="text-xs text-[#3B4E66] mb-4">{res.exam?.subject || 'General'} • {new Date(res.createdAt).toLocaleDateString()}</p>
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-1.5 text-[#0B1F3A]">
                                            <span className="text-xl font-black">{res.score}</span>
                                            <span className="text-xs text-[#3D6898] font-bold">Points</span>
                                        </div>
                                        <div className="flex items-center gap-1 text-[#3D6898]">
                                            <Clock className="w-3 h-3" />
                                            <span className="text-[10px] font-bold">{Math.floor(res.timeTaken / 60)}m {res.timeTaken % 60}s</span>
                                        </div>
                                    </div>
                                </div>
                            );
                        })
                    )}
                </div>
            </div>


            {/* Detailed performance & calendar */}
            <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1.3fr)] gap-6">
                {/* Subject-wise performance */}
                <div className="glass-panel rounded-3xl border-[#DCE7F5] p-6 md:p-7 space-y-4">
                    <div className="flex items-center justify-between gap-4">
                        <div>
                            <h3 className="text-lg font-semibold text-[#0B1F3A]">
                                Subject-wise performance
                            </h3>
                            <p className="text-sm text-[#3B4E66]">
                                See how you are doing in each subject.
                            </p>
                        </div>
                    </div>
                    <div className="mt-2 grid grid-cols-1 md:grid-cols-2 gap-3">
                        {(analytics?.subjectPerformance || 
                            subjects.map((s, i) => ({
                                subject: s,
                                average: 0,
                                examsTaken: 0
                            }))
                        ).map((s) => {
                            const grade = s.average >= 90 ? "A+" : s.average >= 80 ? "A" : s.average >= 70 ? "B+" : s.average >= 60 ? "B" : s.average >= 50 ? "C" : "D";
                            return (
                                <div
                                    key={s.subject}
                                    className="flex items-center justify-between gap-3 p-3 rounded-2xl border border-[#DCE7F5] bg-white/70"
                                >
                                    <div>
                                        <p className="text-sm font-semibold text-[#0B1F3A]">
                                            {s.subject}
                                        </p>
                                        <p className="text-xs text-[#3B4E66]">
                                            Avg. score {s.average}% • {s.examsTaken} exams
                                        </p>
                                        <div className="mt-2 h-1.5 rounded-full bg-[#DCE7F5] overflow-hidden">
                                            <div
                                                className="h-full rounded-full bg-gradient-to-r from-[#0D356E] via-[#1F5A96] to-[#3495E6]"
                                                style={{ width: `${Math.min(s.average, 100)}%` }}
                                            />
                                        </div>
                                    </div>
                                    <div className="flex flex-col items-center">
                                        <span className={`inline-flex items-center justify-center w-9 h-9 rounded-full text-xs font-bold ${s.average >= 50 ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}>
                                            {grade}
                                        </span>
                                        <span className="mt-1 text-[10px] text-[#3D6898] uppercase tracking-wide">
                                            Grade
                                        </span>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Calendar */}
                <div className="glass-panel rounded-3xl border-[#DCE7F5] p-6 md:p-7 space-y-4">
                    <div className="flex items-center justify-between gap-4">
                        <div>
                            <h3 className="text-lg font-semibold text-[#0B1F3A] flex items-center gap-2">
                                <Award className="w-5 h-5 text-[#1F5A96]" />
                                Calendar
                            </h3>
                            <p className="text-sm text-[#3B4E66]">
                                Upcoming exams and key events this month.
                            </p>
                        </div>
                    </div>


                        {(() => {
                            const monthNames = [
                                "January",
                                "February",
                                "March",
                                "April",
                                "May",
                                "June",
                                "July",
                                "August",
                                "September",
                                "October",
                                "November",
                                "December",
                            ];
                            const firstDay = new Date(currentYear, currentMonth, 1).getDay(); // 0=Sun
                            const daysInMonth = new Date(
                                currentYear,
                                currentMonth + 1,
                                0
                            ).getDate();

                            const calendarEvents = [
                                ...upcomingExams.map(e => ({
                                    date: new Date(e.date).getDate(),
                                    month: new Date(e.date).getMonth(),
                                    year: new Date(e.date).getFullYear(),
                                    label: `Exam: ${e.title}`,
                                    type: 'exam'
                                })),
                                ...assignments.map(a => ({
                                    date: new Date(a.dueDate).getDate(),
                                    month: new Date(a.dueDate).getMonth(),
                                    year: new Date(a.dueDate).getFullYear(),
                                    label: `Assignment: ${a.title}`,
                                    type: 'assignment'
                                })),
                                ...events.map(ev => ({
                                    date: new Date(ev.date).getDate(),
                                    month: new Date(ev.date).getMonth(),
                                    year: new Date(ev.date).getFullYear(),
                                    label: `${ev.type === 'holiday' ? 'Holiday' : 'Event'}: ${ev.title}`,
                                    type: ev.type
                                }))
                            ];

                            const eventByDate = calendarEvents.reduce((map, e) => {
                                if (e.month === currentMonth && e.year === currentYear) {
                                    if (!map[e.date]) map[e.date] = [];
                                    map[e.date].push(e);
                                }
                                return map;
                            }, {});

                            const cells = [];
                            for (let i = 0; i < firstDay; i += 1) {
                                cells.push(null);
                            }
                            for (let d = 1; d <= daysInMonth; d += 1) {
                                cells.push(d);
                            }

                            return (
                                <div className="space-y-3">
                                    <div className="flex items-center justify-between text-sm text-slate-600">
                                        <span className="font-semibold">
                                            {monthNames[currentMonth]} {currentYear}
                                        </span>
                                    </div>
                                    <div className="grid grid-cols-7 gap-1 text-center text-[11px] text-slate-400">
                                        {["S", "M", "T", "W", "T", "F", "S"].map((d) => (
                                            <span key={d}>{d}</span>
                                        ))}
                                    </div>
                                    <div className="grid grid-cols-7 gap-1 text-center text-xs">
                                        {cells.map((day, idx) => {
                                            if (!day) {
                                                return (
                                                    <div
                                                        key={`empty-${idx}`}
                                                        className="h-7 rounded-md"
                                                    />
                                                );
                                            }
                                            const isToday =
                                                day === today.getDate() &&
                                                currentMonth === today.getMonth() &&
                                                currentYear === today.getFullYear();
                                            const dayEvents = eventByDate[day] || [];
                                            const hasExam = dayEvents.some(e => e.type === 'exam');
                                            const hasAssignment = dayEvents.some(e => e.type === 'assignment');
                                            const hasHoliday = dayEvents.some(e => e.type === 'holiday');
                                            const hasEvent = dayEvents.some(e => e.type === 'event');

                                            return (
                                                <div
                                                    key={day}
                                                    className={`h-9 flex flex-col items-center justify-center rounded-xl border text-[11px] relative transition-all ${dayEvents.length > 0
                                                        ? "border-[#CBE0F7] bg-[#EEF6FF] text-[#1F5A96] font-bold"
                                                        : "border-[#DCE7F5]/60 text-[#3B4E66] hover:bg-[#F5F9FF]"
                                                        } ${isToday ? "ring-2 ring-[#1F5A96] ring-offset-1" : ""}`}
                                                    title={dayEvents.map(e => e.label).join('\n')}
                                                >
                                                    <span>{day}</span>
                                                    <div className="flex gap-0.5 mt-0.5">
                                                        {hasExam && <span className="w-1 h-1 rounded-full bg-rose-500" title="Exam" />}
                                                        {hasAssignment && <span className="w-1 h-1 rounded-full bg-amber-500" title="Assignment" />}
                                                        {hasHoliday && <span className="w-1 h-1 rounded-full bg-emerald-500" title="Holiday" />}
                                                        {hasEvent && <span className="w-1 h-1 rounded-full bg-[#1F5A96]" title="Event" />}
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                    <div className="flex flex-wrap gap-x-4 gap-y-2 pt-2">
                                        <div className="flex items-center gap-1.5 text-[10px] text-[#3B4E66] font-medium">
                                            <span className="w-1.5 h-1.5 rounded-full bg-rose-500" /> Exam
                                        </div>
                                        <div className="flex items-center gap-1.5 text-[10px] text-[#3B4E66] font-medium">
                                            <span className="w-1.5 h-1.5 rounded-full bg-amber-500" /> Assignment
                                        </div>
                                        <div className="flex items-center gap-1.5 text-[10px] text-[#3B4E66] font-medium">
                                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> Holiday
                                        </div>
                                        <div className="flex items-center gap-1.5 text-[10px] text-[#3B4E66] font-medium">
                                            <span className="w-1.5 h-1.5 rounded-full bg-[#1F5A96]" /> Event
                                        </div>
                                    </div>
                                </div>
                            );
                        })()}
                    </div>
                </div>

                {/* Quick access */}
            <div className="glass-panel rounded-3xl border-[#DCE7F5] p-6 md:p-8">
                <div className="flex items-center justify-between gap-4">
                    <div>
                        <h3 className="text-lg font-semibold text-[#0B1F3A]">Quick access</h3>
                        <p className="text-sm text-[#3B4E66]">Jump straight into what you need.</p>
                    </div>
                </div>

                <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
                    {[
                        {
                            title: "Classrooms",
                            desc: "Join live class, view lectures & assignments.",
                            onClick: () => navigate("/student/classrooms"),
                        },
                        {
                            title: "Exams",
                            desc: "Start exams and review marks & grades.",
                            onClick: () => navigate("/student/exams"),
                        },
                        {
                            title: "Settings",
                            desc: "Edit profile, photo, and password.",
                            onClick: () => navigate("/student/settings"),
                        },
                    ].map((card) => (
                        <button
                            key={card.title}
                            type="button"
                            onClick={card.onClick}
                            className="text-left p-5 rounded-2xl border border-[#DCE7F5] bg-white/75 hover:bg-[#EEF6FF] hover:border-[#CBE0F7] transition-colors group"
                        >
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
        </div>
    );
};

export default StudentDashboard;
