import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { GraduationCap, ArrowRight, Users, FileText } from "lucide-react";
import { useEffect, useState } from "react";
import { getTeacherClassrooms } from "../../api/services";

const TeacherClassrooms = () => {
    const { user } = useAuth();
    const navigate = useNavigate();

    const [classrooms, setClassrooms] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchClassrooms = async () => {
            try {
                setLoading(true);
                const data = await getTeacherClassrooms();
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

        return "from-slate-500 to-slate-600";
    };

    const openClassroom = (classroom) => {
        navigate(`/teacher/classroom/${classroom._id}`, {
            state: {
                classroom, // pass the entire classroom object to the child route
            },
        });
    };

    return (
        <div className="space-y-10 animate-in fade-in slide-in-from-bottom-6 duration-700">
            <header>
                <p className="text-xs font-semibold text-[#1F5A96] uppercase tracking-[0.16em] mb-1">
                    My classes
                </p>
                <h1 className="text-3xl md:text-4xl font-extrabold text-[#0B1F3A] tracking-tight">
                    Your classrooms
                </h1>
                <p className="mt-2 text-[#3B4E66]">
                    Manage live links, upload lecture notes, and view student submissions for each
                    subject.
                </p>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {loading ? (
                    <div className="md:col-span-3 text-center py-10 text-[#3B4E66]">Loading your classrooms...</div>
                ) : classrooms.length === 0 ? (
                    <div className="md:col-span-3 text-center py-16 glass-panel rounded-3xl border border-dashed border-[#CBE0F7]">
                        <GraduationCap className="w-12 h-12 text-[#3D6898]/50 mx-auto mb-3" />
                        <h3 className="text-[#0B1F3A] font-medium text-lg">No Classrooms Available</h3>
                        <p className="text-[#3B4E66] text-sm mt-1">You have not been assigned to teach any classrooms yet.</p>
                    </div>
                ) : (
                    classrooms.map((c) => (
                        <div
                            key={c._id}
                            className="group relative glass-panel rounded-[2rem] border-[#DCE7F5] overflow-hidden hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
                        >
                            <div
                                className="h-36 p-6 relative overflow-hidden"
                                style={{ background: c.themeColor || 'linear-gradient(135deg, #0D356E 0%, #1F5A96 55%, #3495E6 100%)' }}
                            >
                                <div className="absolute top-0 right-0 -mr-8 -mt-8 w-32 h-32 bg-white/10 rounded-full blur-2xl" />
                                <h3 className="text-2xl font-bold text-white tracking-tight leading-tight">
                                    {c.name}
                                </h3>
                                <p className="text-white/80 text-sm font-medium mt-1">
                                    Class {c.className} • {c.board}
                                </p>
                                <div className="mt-3 flex flex-wrap gap-1.5">
                                    {c.subjects?.slice(0, 3).map(sub => (
                                        <span key={sub} className="bg-white/20 backdrop-blur-md text-white px-2 py-0.5 rounded text-[10px] font-bold tracking-wide uppercase shadow-sm">
                                            {sub}
                                        </span>
                                    ))}
                                </div>
                            </div>

                            <div className="p-6 space-y-4">
                                <div className="flex items-center justify-between text-xs text-[#3B4E66]">
                                    <span className="flex items-center gap-1 font-medium bg-[#EEF6FF] text-[#1F5A96] border border-[#CBE0F7] px-2 py-1 rounded-md">
                                        <Users className="w-3.5 h-3.5" />
                                        {c.students?.length || 0} students
                                    </span>
                                    <span className="flex items-center gap-1 font-medium bg-emerald-50 text-emerald-700 px-2 py-1 rounded-md">
                                        <FileText className="w-3.5 h-3.5" />
                                        Active
                                    </span>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => openClassroom(c)}
                                    className="w-full flex items-center justify-between p-3 rounded-2xl bg-white/75 border border-[#DCE7F5] hover:border-[#3495E6]/50 hover:bg-[#EEF6FF] text-[#0B1F3A] hover:text-[#1F5A96] transition-colors group/btn shadow-sm"
                                >
                                    <span className="text-sm font-semibold">Enter classroom</span>
                                    <div className="w-6 h-6 rounded-full bg-white flex items-center justify-center shadow-sm group-hover/btn:bg-[#E1EEFD] transition-colors">
                                        <ArrowRight className="w-3 h-3 transition-transform group-hover/btn:translate-x-0.5 text-[#1F5A96]" />
                                    </div>
                                </button>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default TeacherClassrooms;
