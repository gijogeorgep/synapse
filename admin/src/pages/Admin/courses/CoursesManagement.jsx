import LottieLoader from "../../../components/Shared/LottieLoader";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
    Plus,
    BookOpen,
    Video,
    Layers,
    Trash2,
    Edit3,
    Eye,
    EyeOff,
    Loader2,
    Search,
    Users,
    X,
    Upload,
} from "lucide-react";
import { toast } from "react-hot-toast";
import {
    getAdminCourses,
    createCourse,
    updateCourse,
    deleteCourse,
    getAdminClassrooms,
    uploadImage,
} from "../../../api/services";

const PROGRAM_TYPES = ["PrimeOne", "Cluster", "PlanB", "Deep Roots", "E-Zone", "Other"];

const CoursesManagement = () => {
    const navigate = useNavigate();
    const [courses, setCourses] = useState([]);
    const [classrooms, setClassrooms] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [saving, setSaving] = useState(false);
    const [uploadingThumb, setUploadingThumb] = useState(false);

    const [form, setForm] = useState({
        title: "",
        description: "",
        subject: "",
        programType: "PrimeOne",
        thumbnailUrl: "",
        thumbnailPublicId: "",
        classrooms: [],
        sequentialUnlock: false,
        isPublished: false,
    });

    const fetchData = async () => {
        try {
            setLoading(true);
            const [coursesData, classroomsData] = await Promise.all([
                getAdminCourses(),
                getAdminClassrooms().catch(() => []),
            ]);
            setCourses(Array.isArray(coursesData) ? coursesData : []);
            setClassrooms(Array.isArray(classroomsData) ? classroomsData : []);
        } catch (err) {
            toast.error(err?.toString() || "Failed to load courses");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleThumbnailUpload = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        try {
            setUploadingThumb(true);
            const fd = new FormData();
            fd.append("image", file);
            const res = await uploadImage(fd);
            setForm((prev) => ({
                ...prev,
                thumbnailUrl: res.url,
                thumbnailPublicId: res.public_id || "",
            }));
            toast.success("Thumbnail uploaded");
        } catch (err) {
            toast.error("Failed to upload thumbnail");
        } finally {
            setUploadingThumb(false);
        }
    };

    const toggleClassroom = (id) => {
        setForm((prev) => ({
            ...prev,
            classrooms: prev.classrooms.includes(id)
                ? prev.classrooms.filter((c) => c !== id)
                : [...prev.classrooms, id],
        }));
    };

    const handleCreateCourse = async (e) => {
        e.preventDefault();
        if (!form.title.trim()) {
            toast.error("Please enter a course title");
            return;
        }
        try {
            setSaving(true);
            const created = await createCourse(form);
            toast.success("Course created!");
            setIsModalOpen(false);
            setForm({
                title: "",
                description: "",
                subject: "",
                programType: "PrimeOne",
                thumbnailUrl: "",
                thumbnailPublicId: "",
                classrooms: [],
                sequentialUnlock: false,
                isPublished: false,
            });
            navigate(`/admin/courses/${created._id}`);
        } catch (err) {
            toast.error(err?.toString() || "Failed to create course");
        } finally {
            setSaving(false);
        }
    };

    const handleTogglePublish = async (course) => {
        try {
            await updateCourse(course._id, { isPublished: !course.isPublished });
            setCourses((prev) =>
                prev.map((c) => (c._id === course._id ? { ...c, isPublished: !c.isPublished } : c))
            );
            toast.success(course.isPublished ? "Moved to Draft" : "Course Published");
        } catch (err) {
            toast.error("Failed to update status");
        }
    };

    const handleDelete = async (course) => {
        if (!window.confirm(`Delete "${course.title}" and all its modules, videos, and quizzes?`)) return;
        try {
            await deleteCourse(course._id);
            setCourses((prev) => prev.filter((c) => c._id !== course._id));
            toast.success("Course deleted");
        } catch (err) {
            toast.error("Failed to delete course");
        }
    };

    const filtered = courses.filter(
        (c) =>
            c.title?.toLowerCase().includes(search.toLowerCase()) ||
            c.subject?.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">Recorded Courses</h1>
                    <p className="text-sm text-slate-500 mt-1">
                        Create module-wise recorded video courses with materials & mini-MCQ tests, and assign them to classrooms.
                    </p>
                </div>
                <button
                    onClick={() => setIsModalOpen(true)}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1F5A96] text-white font-semibold text-sm hover:bg-[#164677] transition-colors shadow-sm"
                >
                    <Plus className="w-4 h-4" />
                    Create Course
                </button>
            </div>

            <div className="relative max-w-md">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                    type="text"
                    placeholder="Search courses by title or subject..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
            </div>

            {loading ? (
                <div className="flex items-center justify-center py-20">
                    <LottieLoader size="md" />
                </div>
            ) : filtered.length === 0 ? (
                <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
                    <Video className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                    <h3 className="text-lg font-semibold text-slate-800">No recorded courses yet</h3>
                    <p className="text-sm text-slate-500 mt-1 mb-5">
                        Create your first course and start adding modules, recorded classes, PDFs, and module MCQs.
                    </p>
                    <button
                        onClick={() => setIsModalOpen(true)}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#1F5A96] text-white text-sm font-semibold hover:bg-[#164677]"
                    >
                        <Plus className="w-4 h-4" />
                        Create Course
                    </button>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                    {filtered.map((course) => (
                        <div
                            key={course._id}
                            className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition-shadow flex flex-col"
                        >
                            <div className="relative h-44 bg-gradient-to-br from-slate-800 to-blue-900">
                                {course.thumbnailUrl ? (
                                    <img
                                        src={course.thumbnailUrl}
                                        alt={course.title}
                                        className="w-full h-full object-cover"
                                    />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center">
                                        <Video className="w-12 h-12 text-white/40" />
                                    </div>
                                )}
                                <span
                                    className={`absolute top-3 right-3 px-2.5 py-1 rounded-full text-xs font-semibold ${
                                        course.isPublished
                                            ? "bg-emerald-500 text-white"
                                            : "bg-amber-100 text-amber-800"
                                    }`}
                                >
                                    {course.isPublished ? "Published" : "Draft"}
                                </span>
                                {course.programType && (
                                    <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-xs font-semibold bg-white/90 text-slate-800">
                                        {course.programType}
                                    </span>
                                )}
                            </div>

                            <div className="p-5 flex-1 flex flex-col">
                                <div className="flex-1">
                                    {course.subject && (
                                        <p className="text-xs font-semibold uppercase tracking-wider text-blue-600 mb-1">
                                            {course.subject}
                                        </p>
                                    )}
                                    <h3 className="text-lg font-bold text-slate-900 line-clamp-2">
                                        {course.title}
                                    </h3>
                                    {course.description && (
                                        <p className="text-sm text-slate-500 mt-1.5 line-clamp-2">
                                            {course.description}
                                        </p>
                                    )}
                                </div>

                                <div className="flex items-center gap-4 text-xs text-slate-600 mt-4 pt-4 border-t border-slate-100">
                                    <span className="flex items-center gap-1">
                                        <Layers className="w-3.5 h-3.5 text-slate-400" />
                                        {course.moduleCount || 0} Modules
                                    </span>
                                    <span className="flex items-center gap-1">
                                        <Video className="w-3.5 h-3.5 text-slate-400" />
                                        {course.lessonCount || 0} Videos
                                    </span>
                                    <span className="flex items-center gap-1">
                                        <Users className="w-3.5 h-3.5 text-slate-400" />
                                        {course.classrooms?.length || 0} Batches
                                    </span>
                                </div>

                                <div className="flex items-center gap-2 mt-4">
                                    <button
                                        onClick={() => navigate(`/admin/courses/${course._id}`)}
                                        className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#1F5A96] text-white text-xs font-semibold hover:bg-[#164677]"
                                    >
                                        <Edit3 className="w-3.5 h-3.5" />
                                        Manage Modules
                                    </button>
                                    <button
                                        onClick={() => handleTogglePublish(course)}
                                        title={course.isPublished ? "Unpublish" : "Publish"}
                                        className="p-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50"
                                    >
                                        {course.isPublished ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                    </button>
                                    <button
                                        onClick={() => handleDelete(course)}
                                        title="Delete Course"
                                        className="p-2 rounded-xl border border-red-200 text-red-600 hover:bg-red-50"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Create Course Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
                    <div className="bg-white rounded-2xl max-w-xl w-full max-h-[90vh] overflow-y-auto p-6 shadow-xl">
                        <div className="flex items-center justify-between mb-5">
                            <h2 className="text-xl font-bold text-slate-900">Create Recorded Course</h2>
                            <button
                                onClick={() => setIsModalOpen(false)}
                                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <form onSubmit={handleCreateCourse} className="space-y-4">
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-1">
                                    Course Title *
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={form.title}
                                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                                    placeholder="e.g., NEET Physics Complete Recorded Batch"
                                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                />
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 mb-1">
                                        Subject
                                    </label>
                                    <input
                                        type="text"
                                        value={form.subject}
                                        onChange={(e) => setForm({ ...form, subject: e.target.value })}
                                        placeholder="e.g., Physics"
                                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 mb-1">
                                        Program Type
                                    </label>
                                    <select
                                        value={form.programType}
                                        onChange={(e) => setForm({ ...form, programType: e.target.value })}
                                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    >
                                        {PROGRAM_TYPES.map((p) => (
                                            <option key={p} value={p}>
                                                {p}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-1">
                                    Description
                                </label>
                                <textarea
                                    rows={3}
                                    value={form.description}
                                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                                    placeholder="Brief overview of what students will learn..."
                                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-1">
                                    Course Thumbnail
                                </label>
                                <div className="flex items-center gap-3">
                                    <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer">
                                        <Upload className="w-4 h-4" />
                                        {uploadingThumb ? "Uploading..." : "Upload Image"}
                                        <input
                                            type="file"
                                            accept="image/*"
                                            onChange={handleThumbnailUpload}
                                            className="hidden"
                                        />
                                    </label>
                                    {form.thumbnailUrl && (
                                        <img
                                            src={form.thumbnailUrl}
                                            alt="Preview"
                                            className="h-10 w-16 object-cover rounded-lg border border-slate-200"
                                        />
                                    )}
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-2">
                                    Assign to Classrooms (Batches)
                                </label>
                                <div className="max-h-36 overflow-y-auto border border-slate-200 rounded-xl p-3 space-y-2">
                                    {classrooms.length === 0 ? (
                                        <p className="text-xs text-slate-400">No classrooms found.</p>
                                    ) : (
                                        classrooms.map((cls) => (
                                            <label
                                                key={cls._id}
                                                className="flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer"
                                            >
                                                <input
                                                    type="checkbox"
                                                    checked={form.classrooms.includes(cls._id)}
                                                    onChange={() => toggleClassroom(cls._id)}
                                                    className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                                                />
                                                <span>
                                                    {cls.name} ({cls.className})
                                                </span>
                                            </label>
                                        ))
                                    )}
                                </div>
                            </div>

                            <div className="flex items-center justify-between pt-2">
                                <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={form.sequentialUnlock}
                                        onChange={(e) =>
                                            setForm({ ...form, sequentialUnlock: e.target.checked })
                                        }
                                        className="rounded border-slate-300 text-blue-600"
                                    />
                                    Unlock modules sequentially
                                </label>

                                <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={form.isPublished}
                                        onChange={(e) => setForm({ ...form, isPublished: e.target.checked })}
                                        className="rounded border-slate-300 text-blue-600"
                                    />
                                    Publish immediately
                                </label>
                            </div>

                            <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                                <button
                                    type="button"
                                    onClick={() => setIsModalOpen(false)}
                                    className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-[#1F5A96] text-white text-sm font-semibold hover:bg-[#164677] disabled:opacity-50"
                                >
                                    {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                                    Create & Add Modules
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default CoursesManagement;
