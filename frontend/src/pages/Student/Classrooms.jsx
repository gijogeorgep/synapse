import { BookOpen, FileText, ArrowRight, MoreVertical, GraduationCap } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useEffect, useState } from "react";
import { getMyClassrooms } from "../../api/services";

const StudentClassrooms = () => {
    const { user } = useAuth();
    const navigate = useNavigate();

    const [classrooms, setClassrooms] = useState([]);
    const [loading, setLoading] = useState(true);

    const enrolledLabel = classrooms.length > 0
        ? classrooms.slice(0, 2).map((c) => c.name).filter(Boolean).join(", ") +
          (classrooms.length > 2 ? ` +${classrooms.length - 2} more` : "")
        : user?.class
            ? `Class ${user.class}`
            : null;

    useEffect(() => {
        const fetchClassrooms = async () => {
            try {
                setLoading(true);
                const data = await getMyClassrooms();
                setClassrooms(Array.isArray(data) ? data : []);
            } catch (error) {
                console.error("Error fetching classrooms:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchClassrooms();
    }, []);

    const getSubjectColor = (subject) => {
        const str = subject || '';
        if (str.toLowerCase().includes('physic')) return "from-blue-500 to-indigo-600";
        if (str.toLowerCase().includes('chemist')) return "from-emerald-500 to-teal-600";
        if (str.toLowerCase().includes('math')) return "from-orange-500 to-red-600";
        if (str.toLowerCase().includes('biolog')) return "from-pink-500 to-rose-600";
        if (str.toLowerCase().includes('english')) return "from-purple-500 to-violet-600";
        if (str.toLowerCase().includes('social')) return "from-cyan-500 to-blue-600";

        return "from-slate-500 to-slate-600";
    };

    const openClassroom = (classroom) => {
        navigate("/student/classroom", {
            state: {
                classroom, // pass the entire classroom object to the child route
            },
        });
    };

    return (
        <div className="space-y-10 animate-in fade-in slide-in-from-bottom-6 duration-700">
            <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                    <div className="flex items-center space-x-2 text-[#1F5A96] font-bold tracking-wide uppercase text-xs mb-2">
                        <GraduationCap className="w-4 h-4" />
                        <span>Classrooms</span>
                    </div>
                    <h1 className="text-3xl md:text-4xl font-extrabold text-[#0B1F3A] tracking-tight">
                        Your subjects
                    </h1>
                    <p className="text-[#3B4E66] mt-2 text-lg">
                        {loading ? (
                            "Open a subject to view study materials and take MCQ tests."
                        ) : enrolledLabel ? (
                            <>You are enrolled in <span className="font-semibold text-[#0B1F3A]">{enrolledLabel}</span>. Open a subject to view study materials and take MCQ tests.</>
                        ) : (
                            "You have not been enrolled in any classrooms yet."
                        )}
                    </p>
                </div>
            </header>

            {/* Google Classroom Style Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {loading ? (
                    <div className="md:col-span-3 text-center py-10 text-[#3B4E66]">Loading your classrooms...</div>
                ) : classrooms.length === 0 ? (
                    <div className="md:col-span-3 text-center py-16 glass-panel rounded-3xl border border-dashed border-[#CBE0F7]">
                        <GraduationCap className="w-12 h-12 text-[#3D6898]/50 mx-auto mb-3" />
                        <h3 className="text-[#0B1F3A] font-medium text-lg">No Classrooms Available</h3>
                        <p className="text-[#3B4E66] text-sm mt-1">You have not been assigned to any classrooms yet.</p>
                    </div>
                ) : (
                    classrooms.map((c, index) => (
                        <div
                            key={c._id}
                            className="group relative glass-panel rounded-[2rem] border-[#DCE7F5] overflow-hidden hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
                        >
                            {/* Card Header Illustration/Background */}
                            <div className="h-36 relative overflow-hidden p-6" style={{ background: c.themeColor || 'linear-gradient(135deg, #0D356E 0%, #1F5A96 55%, #3495E6 100%)' }}>
                                {c.imageUrl && (
                                    <img
                                        src={c.imageUrl}
                                        alt={c.name}
                                        className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 opacity-60 mix-blend-overlay"
                                    />
                                )}
                                <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent pointer-events-none" />
                                {/* Decorative element */}
                                <div className="absolute top-0 right-0 -mr-8 -mt-8 w-32 h-32 bg-white/10 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-700" />

                                <div className={`relative flex justify-between items-start`}>
                                    <div>
                                        <div className="flex items-center gap-2 mb-1">
                                            <span className="px-2 py-0.5 bg-white/20 backdrop-blur-md border border-white/30 text-[10px] font-black text-white rounded-lg uppercase tracking-tight">
                                                {c.programType || 'PrimeOne'}
                                            </span>
                                            {c.className !== 'N/A' && (
                                                <span className="px-2 py-0.5 bg-black/10 backdrop-blur-md text-[10px] font-bold text-white rounded-lg uppercase tracking-tight">
                                                    Class {c.className}
                                                </span>
                                            )}
                                        </div>
                                        <h3 className="text-2xl font-black text-white tracking-tight drop-shadow-sm">{c.name}</h3>
                                        <p className="text-white/80 text-xs font-bold mt-0.5 uppercase tracking-widest">{c.board}</p>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => openClassroom(c)}
                                        className="p-2 bg-white/20 hover:bg-white/30 rounded-full transition-colors"
                                        title="Open classroom"
                                    >
                                        <MoreVertical className="w-5 h-5 text-white" />
                                    </button>
                                </div>
                            </div>

                            {/* Card Content */}
                            <div className="p-6">
                                <div className="flex items-center justify-between mb-6">
                                    <div className="flex -space-x-2 overflow-hidden">
                                        {/* Combined stack of teachers and students */}
                                        {c.teachers?.slice(0, 2).map((t) => (
                                            <div key={t._id} className="w-8 h-8 rounded-full border-2 border-white bg-[#E1EEFD] flex items-center justify-center text-[10px] font-bold text-[#0D356E] z-10 overflow-hidden" title={`Teacher: ${t.name}`}>
                                                {t.avatarUrl ? <img src={t.avatarUrl} alt={t.name} className="w-full h-full object-cover" /> : t.name?.charAt(0)}
                                            </div>
                                        ))}
                                        {c.students?.slice(0, 5).map((s, sIdx) => (
                                            <div key={s._id || sIdx} className="w-8 h-8 rounded-full border-2 border-white bg-[#EEF6FF] flex items-center justify-center text-[10px] font-bold text-[#1F5A96] overflow-hidden" title={s.name}>
                                                {s.avatarUrl ? <img src={s.avatarUrl} alt={s.name} className="w-full h-full object-cover" /> : s.name?.charAt(0)}
                                            </div>
                                        ))}
                                        {c.students?.length > 5 && (
                                            <div className="w-8 h-8 rounded-full border-2 border-white bg-[#F5F9FF] flex items-center justify-center text-[#3D6898] text-[10px] font-bold shrink-0">
                                                +{c.students.length - 5}
                                            </div>
                                        )}
                                    </div>
                                    <div className="flex flex-wrap gap-1 justify-end max-w-[50%]">
                                        {c.subjects?.slice(0, 2).map(sub => (
                                            <span key={sub} className="text-[9px] font-bold bg-[#EEF6FF] text-[#1F5A96] px-2 py-1 rounded-md border border-[#DCE7F5] uppercase tracking-wider">
                                                {sub}
                                            </span>
                                        ))}
                                    </div>
                                </div>

                                <div className="space-y-3">
                                    <button
                                        type="button"
                                        onClick={() => openClassroom(c)}
                                        className="w-full flex items-center justify-between p-3 rounded-2xl bg-white/75 border border-[#DCE7F5]/60 hover:bg-[#EEF6FF] text-[#0B1F3A] hover:text-[#1F5A96] transition-colors group/item"
                                    >
                                        <div className="flex items-center space-x-3">
                                            <FileText className="w-5 h-5 text-[#3D6898] group-hover/item:text-[#1F5A96]" />
                                            <span className="text-sm font-medium">Recent Assignments</span>
                                        </div>
                                        <ArrowRight className="w-4 h-4 opacity-0 group-hover/item:opacity-100 transition-all" />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => openClassroom(c)}
                                        className="w-full flex items-center justify-between p-3 rounded-2xl bg-white/75 border border-[#DCE7F5]/60 hover:bg-[#EEF6FF] text-[#0B1F3A] hover:text-[#1F5A96] transition-colors group/item"
                                    >
                                        <div className="flex items-center space-x-3">
                                            <BookOpen className="w-5 h-5 text-[#3D6898] group-hover/item:text-[#1F5A96]" />
                                            <span className="text-sm font-medium">Study Materials</span>
                                        </div>
                                        <ArrowRight className="w-4 h-4 opacity-0 group-hover/item:opacity-100 transition-all" />
                                    </button>
                                </div>
                            </div>

                            {/* Footer Action */}
                            <div className="px-6 py-4 border-t border-[#DCE7F5] flex justify-end">
                                <button
                                    type="button"
                                    onClick={() => openClassroom(c)}
                                    className="text-sm font-bold text-[#1F5A96] hover:text-[#0B2A5B] flex items-center space-x-1 group/btn"
                                >
                                    <span>Go to Class</span>
                                    <ArrowRight className="w-4 h-4 transition-transform group-hover/btn:translate-x-1" />
                                </button>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default StudentClassrooms;
