import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { PlayCircle, Layers, Video, Clock, Loader2, BookOpen, ArrowRight } from "lucide-react";
import { getMyCourses } from "../../api/services";
import { toast } from "react-hot-toast";

const StudentCourses = () => {
    const navigate = useNavigate();
    const [courses, setCourses] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchCourses = async () => {
            try {
                setLoading(true);
                const data = await getMyCourses();
                setCourses(Array.isArray(data) ? data : []);
            } catch (err) {
                toast.error("Failed to load recorded courses");
            } finally {
                setLoading(false);
            }
        };
        fetchCourses();
    }, []);

    const formatHours = (seconds) => {
        if (!seconds) return "Self-paced";
        const mins = Math.round(seconds / 60);
        if (mins < 60) return `${mins} mins`;
        const hrs = (mins / 60).toFixed(1);
        return `${hrs} hrs`;
    };

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div>
                <div className="flex items-center space-x-2 text-[#1F5A96] font-bold tracking-wide uppercase text-xs mb-2">
                    <PlayCircle className="w-4 h-4" />
                    <span>Recorded Courses</span>
                </div>
                <h1 className="text-3xl font-extrabold text-[#0B1F3A] tracking-tight">
                    My Recorded Classes
                </h1>
                <p className="text-[#3B4E66] mt-1.5 text-base">
                    Watch module-wise recorded lectures, download module notes, and test yourself with module MCQ quizzes.
                </p>
            </div>

            {loading ? (
                <div className="flex items-center justify-center py-24">
                    <Loader2 className="w-8 h-8 animate-spin text-[#1F5A96]" />
                </div>
            ) : courses.length === 0 ? (
                <div className="bg-white rounded-3xl border border-[#CBE0F7] p-12 text-center shadow-sm">
                    <BookOpen className="w-12 h-12 text-[#8FB4DA] mx-auto mb-3" />
                    <h3 className="text-lg font-bold text-[#0B1F3A]">No recorded courses assigned yet</h3>
                    <p className="text-sm text-[#3B4E66] mt-1 max-w-md mx-auto">
                        When your admin assigns a recorded course to your classroom or account, it will appear here.
                    </p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                    {courses.map((course) => (
                        <div
                            key={course._id}
                            onClick={() => navigate(`/student/courses/${course._id}`)}
                            className="group bg-white rounded-3xl border border-[#CBE0F7] overflow-hidden shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all cursor-pointer flex flex-col"
                        >
                            <div className="relative h-44 bg-gradient-to-br from-[#0B1F3A] to-[#1F5A96]">
                                {course.thumbnailUrl ? (
                                    <img
                                        src={course.thumbnailUrl}
                                        alt={course.title}
                                        className="w-full h-full object-cover"
                                    />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center">
                                        <PlayCircle className="w-14 h-14 text-white/40 group-hover:text-white/80 transition-colors" />
                                    </div>
                                )}
                                {course.subject && (
                                    <span className="absolute top-3 left-3 px-3 py-1 rounded-full text-xs font-bold bg-white/95 text-[#0B1F3A]">
                                        {course.subject}
                                    </span>
                                )}
                            </div>

                            <div className="p-6 flex-1 flex flex-col">
                                <h3 className="text-lg font-bold text-[#0B1F3A] group-hover:text-[#1F5A96] transition-colors line-clamp-2">
                                    {course.title}
                                </h3>
                                {course.description && (
                                    <p className="text-sm text-[#3B4E66] mt-1.5 line-clamp-2 flex-1">
                                        {course.description}
                                    </p>
                                )}

                                <div className="flex items-center gap-4 text-xs text-[#3B4E66] mt-4">
                                    <span className="flex items-center gap-1">
                                        <Layers className="w-3.5 h-3.5 text-[#1F5A96]" />
                                        {course.moduleCount || 0} Modules
                                    </span>
                                    <span className="flex items-center gap-1">
                                        <Video className="w-3.5 h-3.5 text-[#1F5A96]" />
                                        {course.lessonCount || 0} Classes
                                    </span>
                                    <span className="flex items-center gap-1">
                                        <Clock className="w-3.5 h-3.5 text-[#1F5A96]" />
                                        {formatHours(course.totalDurationSeconds)}
                                    </span>
                                </div>

                                {/* Progress Bar */}
                                <div className="mt-4 pt-4 border-t border-slate-100">
                                    <div className="flex items-center justify-between text-xs font-semibold mb-1.5">
                                        <span className="text-[#3B4E66]">
                                            {course.completedLessonsCount || 0} / {course.lessonCount || 0} completed
                                        </span>
                                        <span className="text-[#1F5A96]">{course.progressPercent || 0}%</span>
                                    </div>
                                    <div className="w-full h-2 bg-[#EEF6FF] rounded-full overflow-hidden">
                                        <div
                                            className="h-full bg-[#1F5A96] rounded-full transition-all"
                                            style={{ width: `${course.progressPercent || 0}%` }}
                                        />
                                    </div>
                                </div>

                                <div className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-[#1F5A96]">
                                    <span>{course.progressPercent > 0 ? "Continue Learning" : "Start Course"}</span>
                                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default StudentCourses;
