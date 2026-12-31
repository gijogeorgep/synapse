import LottieLoader from "../../../components/Shared/LottieLoader";
import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
    ArrowLeft,
    Plus,
    Video,
    FileText,
    HelpCircle,
    Trash2,
    ChevronUp,
    ChevronDown,
    Upload,
    Loader2,
    CheckCircle2,
    X,
    Settings,
    Eye,
    EyeOff,
    Link as LinkIcon,
} from "lucide-react";
import { toast } from "react-hot-toast";
import {
    getAdminCourseById,
    updateCourse,
    getAdminClassrooms,
    createCourseModule,
    updateCourseModule,
    deleteCourseModule,
    reorderCourseModules,
    updateModuleTimeline,
    createModuleLesson,
    deleteModuleLesson,
    addModuleMaterial,
    deleteModuleMaterial,
    upsertModuleQuiz,
    deleteModuleQuiz,
    uploadDocumentFile,
    uploadVideoDirectToCloudinary,
} from "../../../api/services";

const CourseBuilder = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const [course, setCourse] = useState(null);
    const [allClassrooms, setAllClassrooms] = useState([]);
    const [loading, setLoading] = useState(true);

    // Modals
    const [newModuleTitle, setNewModuleTitle] = useState("");
    const [newModuleDesc, setNewModuleDesc] = useState("");
    const [addingModule, setAddingModule] = useState(false);

    // Sub-module modal
    const [subModuleParent, setSubModuleParent] = useState(null);
    const [subModuleTitle, setSubModuleTitle] = useState("");
    const [subModuleDesc, setSubModuleDesc] = useState("");
    const [addingSubModule, setAddingSubModule] = useState(false);

    // Settings Modal
    const [settingsOpen, setSettingsOpen] = useState(false);
    const [settingsForm, setSettingsForm] = useState({
        title: "",
        description: "",
        subject: "",
        sequentialUnlock: false,
        classrooms: [],
    });

    // Lesson Modal (Video only)
    const [lessonModalModuleId, setLessonModalModuleId] = useState(null);
    const [lessonForm, setLessonForm] = useState({
        title: "",
        description: "",
        lessonType: "video",
        videoUrl: "",
        videoProvider: "cloudinary",
        public_id: "",
        durationSeconds: 0,
    });
    const [videoUploadProgress, setVideoUploadProgress] = useState(null);
    const [savingLesson, setSavingLesson] = useState(false);

    // Text Note Modal
    const [textModalModuleId, setTextModalModuleId] = useState(null);
    const [textForm, setTextForm] = useState({
        title: "",
        textContent: "",
    });
    const [savingText, setSavingText] = useState(false);

    // Material Modal
    const [materialModalModuleId, setMaterialModalModuleId] = useState(null);
    const [materialForm, setMaterialForm] = useState({
        title: "",
        fileType: "pdf",
        fileUrl: "",
        public_id: "",
    });
    const [uploadingDoc, setUploadingDoc] = useState(false);

    // Quiz Modal
    const [quizModalModule, setQuizModalModule] = useState(null);
    const [quizForm, setQuizForm] = useState({
        title: "",
        passingPercentage: 50,
        questions: [],
    });
    const [savingQuiz, setSavingQuiz] = useState(false);

    const fetchCourse = async () => {
        try {
            setLoading(true);
            const [data, clsList] = await Promise.all([
                getAdminCourseById(id),
                getAdminClassrooms().catch(() => []),
            ]);
            setCourse(data);
            setAllClassrooms(Array.isArray(clsList) ? clsList : []);
            setSettingsForm({
                title: data.title || "",
                description: data.description || "",
                subject: data.subject || "",
                sequentialUnlock: Boolean(data.sequentialUnlock),
                classrooms: (data.classrooms || []).map((c) => c._id || c),
            });
        } catch (err) {
            toast.error(err?.toString() || "Failed to load course");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCourse();
    }, [id]);

    const handleTogglePublish = async () => {
        try {
            await updateCourse(course._id, { isPublished: !course.isPublished });
            setCourse((prev) => ({ ...prev, isPublished: !prev.isPublished }));
            toast.success(course.isPublished ? "Course unpublished" : "Course published!");
        } catch {
            toast.error("Failed to update publish status");
        }
    };

    const handleSaveSettings = async (e) => {
        e.preventDefault();
        try {
            await updateCourse(course._id, settingsForm);
            toast.success("Course settings updated");
            setSettingsOpen(false);
            fetchCourse();
        } catch {
            toast.error("Failed to update settings");
        }
    };

    const handleAddModule = async (e) => {
        e.preventDefault();
        if (!newModuleTitle.trim()) return;
        try {
            setAddingModule(true);
            await createCourseModule(course._id, {
                title: newModuleTitle.trim(),
                description: newModuleDesc.trim(),
            });
            setNewModuleTitle("");
            setNewModuleDesc("");
            toast.success("Module added");
            fetchCourse();
        } catch (err) {
            toast.error(err?.toString() || "Failed to add module");
        } finally {
            setAddingModule(false);
        }
    };

    const handleDeleteModule = async (moduleId, title) => {
        if (!window.confirm(`Delete module "${title}" and all its videos & quiz?`)) return;
        try {
            await deleteCourseModule(moduleId);
            toast.success("Module deleted");
            fetchCourse();
        } catch {
            toast.error("Failed to delete module");
        }
    };

    const handleMoveModule = async (index, direction) => {
        const modules = [...(course.modules || [])];
        const targetIndex = index + direction;
        if (targetIndex < 0 || targetIndex >= modules.length) return;
        [modules[index], modules[targetIndex]] = [modules[targetIndex], modules[index]];
        const moduleOrders = modules.map((m, i) => ({ id: m._id, order: i }));
        try {
            await reorderCourseModules(course._id, moduleOrders);
            fetchCourse();
        } catch {
            toast.error("Failed to reorder modules");
        }
    };

    const handleMoveTimelineItem = async (unit, index, direction) => {
        const items = [...(unit.timeline || [])];
        const targetIndex = index + direction;
        if (targetIndex < 0 || targetIndex >= items.length) return;
        [items[index], items[targetIndex]] = [items[targetIndex], items[index]];
        try {
            await updateModuleTimeline(
                unit._id,
                items.map((it) => ({ itemType: it.itemType, itemId: it.itemId }))
            );
            fetchCourse();
        } catch {
            toast.error("Failed to update timeline order");
        }
    };

    const handleAddSubModule = async (e) => {
        e.preventDefault();
        if (!subModuleTitle.trim() || !subModuleParent) return;
        try {
            setAddingSubModule(true);
            await createCourseModule(course._id, {
                title: subModuleTitle.trim(),
                description: subModuleDesc.trim(),
                parentModule: subModuleParent._id,
            });
            setSubModuleParent(null);
            setSubModuleTitle("");
            setSubModuleDesc("");
            toast.success("Sub-module added");
            fetchCourse();
        } catch (err) {
            toast.error(err?.toString() || "Failed to add sub-module");
        } finally {
            setAddingSubModule(false);
        }
    };

    // Video Upload
    const handleVideoFileSelect = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        try {
            setVideoUploadProgress(0);
            const res = await uploadVideoDirectToCloudinary(file, (pct) =>
                setVideoUploadProgress(pct)
            );
            setLessonForm((prev) => ({
                ...prev,
                videoUrl: res.url,
                public_id: res.public_id,
                videoProvider: "cloudinary",
                durationSeconds: res.durationSeconds || prev.durationSeconds,
            }));
            toast.success("Video uploaded to cloud!");
        } catch (err) {
            toast.error(err?.message || "Video upload failed");
        } finally {
            setVideoUploadProgress(null);
        }
    };

    const handleSaveLesson = async (e) => {
        e.preventDefault();
        if (!lessonForm.title.trim() || !lessonForm.videoUrl.trim()) {
            toast.error("Title and Video URL are required");
            return;
        }
        try {
            setSavingLesson(true);
            await createModuleLesson(lessonModalModuleId, {
                ...lessonForm,
                lessonType: "video",
            });
            toast.success("Recorded class added!");
            setLessonModalModuleId(null);
            setLessonForm({
                title: "",
                description: "",
                lessonType: "video",
                videoUrl: "",
                videoProvider: "cloudinary",
                public_id: "",
                durationSeconds: 0,
            });
            fetchCourse();
        } catch (err) {
            toast.error(err?.toString() || "Failed to add lesson");
        } finally {
            setSavingLesson(false);
        }
    };

    const handleSaveTextNote = async (e) => {
        e.preventDefault();
        if (!textForm.title.trim() || !textForm.textContent.trim()) {
            toast.error("Title and text content are required");
            return;
        }
        try {
            setSavingText(true);
            await createModuleLesson(textModalModuleId, {
                title: textForm.title.trim(),
                lessonType: "text",
                textContent: textForm.textContent,
            });
            toast.success("Text note added!");
            setTextModalModuleId(null);
            setTextForm({ title: "", textContent: "" });
            fetchCourse();
        } catch (err) {
            toast.error(err?.toString() || "Failed to add text note");
        } finally {
            setSavingText(false);
        }
    };

    const handleDeleteLesson = async (lessonId) => {
        if (!window.confirm("Delete this recorded class?")) return;
        try {
            await deleteModuleLesson(lessonId);
            toast.success("Lesson deleted");
            fetchCourse();
        } catch {
            toast.error("Failed to delete lesson");
        }
    };

    // Material Upload
    const handleMaterialFileUpload = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        try {
            setUploadingDoc(true);
            const fd = new FormData();
            fd.append("file", file);
            const res = await uploadDocumentFile(fd);
            const ext = file.name.split(".").pop()?.toLowerCase() || "pdf";
            setMaterialForm((prev) => ({
                ...prev,
                title: prev.title || file.name.replace(/\.[^/.]+$/, ""),
                fileUrl: res.url,
                public_id: res.public_id || "",
                fileType: ["pdf", "ppt", "pptx", "doc", "docx", "xls", "xlsx"].includes(ext)
                    ? ext
                    : "pdf",
            }));
            toast.success("Document uploaded");
        } catch {
            toast.error("Failed to upload document");
        } finally {
            setUploadingDoc(false);
        }
    };

    const handleSaveMaterial = async (e) => {
        e.preventDefault();
        if (!materialForm.title.trim() || !materialForm.fileUrl.trim()) {
            toast.error("Material title and file/URL are required");
            return;
        }
        try {
            await addModuleMaterial(materialModalModuleId, materialForm);
            toast.success("Material added to module");
            setMaterialModalModuleId(null);
            setMaterialForm({ title: "", fileType: "pdf", fileUrl: "", public_id: "" });
            fetchCourse();
        } catch {
            toast.error("Failed to add material");
        }
    };

    const handleDeleteMaterial = async (moduleId, materialId) => {
        try {
            await deleteModuleMaterial(moduleId, materialId);
            toast.success("Material removed");
            fetchCourse();
        } catch {
            toast.error("Failed to remove material");
        }
    };

    // Quiz Builder
    const openQuizModal = (mod) => {
        setQuizModalModule(mod);
        if (mod.quiz) {
            setQuizForm({
                title: mod.quiz.title || `${mod.title} Quiz`,
                passingPercentage: mod.quiz.passingPercentage ?? 50,
                questions: mod.quiz.questions || [],
            });
        } else {
            setQuizForm({
                title: `${mod.title} - Mini Quiz`,
                passingPercentage: 50,
                questions: [
                    {
                        questionText: "",
                        options: ["", "", "", ""],
                        correctOptionIndex: 0,
                        explanation: "",
                    },
                ],
            });
        }
    };

    const addQuizQuestion = () => {
        setQuizForm((prev) => ({
            ...prev,
            questions: [
                ...prev.questions,
                {
                    questionText: "",
                    options: ["", "", "", ""],
                    correctOptionIndex: 0,
                    explanation: "",
                },
            ],
        }));
    };

    const updateQuizQuestion = (idx, field, value) => {
        setQuizForm((prev) => {
            const updated = [...prev.questions];
            updated[idx] = { ...updated[idx], [field]: value };
            return { ...prev, questions: updated };
        });
    };

    const updateQuizOption = (qIdx, optIdx, value) => {
        setQuizForm((prev) => {
            const updated = [...prev.questions];
            const opts = [...updated[qIdx].options];
            opts[optIdx] = value;
            updated[qIdx] = { ...updated[qIdx], options: opts };
            return { ...prev, questions: updated };
        });
    };

    const removeQuizQuestion = (idx) => {
        setQuizForm((prev) => ({
            ...prev,
            questions: prev.questions.filter((_, i) => i !== idx),
        }));
    };

    const handleSaveQuiz = async (e) => {
        e.preventDefault();
        const valid = quizForm.questions.every(
            (q) => q.questionText.trim() && q.options.every((o) => o.trim())
        );
        if (!valid || quizForm.questions.length === 0) {
            toast.error("Please fill all question texts and options");
            return;
        }
        try {
            setSavingQuiz(true);
            await upsertModuleQuiz(quizModalModule._id, quizForm);
            toast.success("Module MCQ quiz saved!");
            setQuizModalModule(null);
            fetchCourse();
        } catch (err) {
            toast.error(err?.toString() || "Failed to save quiz");
        } finally {
            setSavingQuiz(false);
        }
    };

    const handleDeleteQuiz = async (moduleId) => {
        if (!window.confirm("Remove this module's MCQ quiz?")) return;
        try {
            await deleteModuleQuiz(moduleId);
            toast.success("Quiz removed");
            fetchCourse();
        } catch {
            toast.error("Failed to remove quiz");
        }
    };

    const formatDuration = (sec) => {
        if (!sec) return "0:00";
        const m = Math.floor(sec / 60);
        const s = sec % 60;
        return `${m}:${s < 10 ? "0" : ""}${s}`;
    };

    if (loading) {
        const renderUnitSections = (unit) => {
        const videoLessons = (unit.lessons || []).filter((l) => l.lessonType !== "text");
        const textLessons = (unit.lessons || []).filter((l) => l.lessonType === "text");

        return (
        <div className="space-y-5">
            {/* 1. Recorded Classes (Videos) */}
            <div>
                <div className="flex items-center justify-between mb-2.5">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                        <Video className="w-3.5 h-3.5 text-blue-600" />
                        Recorded Classes ({videoLessons.length})
                    </h4>
                    <button
                        onClick={() => setLessonModalModuleId(unit._id)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700"
                    >
                        <Plus className="w-3.5 h-3.5" />
                        Add Video Class
                    </button>
                </div>
                {videoLessons.length === 0 ? (
                    <p className="text-xs text-slate-400 italic">No recorded videos yet.</p>
                ) : (
                    <div className="space-y-2">
                        {videoLessons.map((lesson, lIdx) => (
                            <div
                                key={lesson._id}
                                className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-100"
                            >
                                <div className="flex items-center gap-3">
                                    <span className="w-6 h-6 rounded-full bg-blue-100 text-blue-700 text-xs font-bold flex items-center justify-center">
                                        {lIdx + 1}
                                    </span>
                                    <div>
                                        <p className="text-sm font-semibold text-slate-800">{lesson.title}</p>
                                        <p className="text-xs text-slate-500">
                                            {lesson.videoProvider} • {formatDuration(lesson.durationSeconds)}
                                        </p>
                                    </div>
                                </div>
                                <button
                                    onClick={() => handleDeleteLesson(lesson._id)}
                                    className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg"
                                >
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* 2. Text Notes / Content */}
            <div className="pt-4 border-t border-slate-100">
                <div className="flex items-center justify-between mb-2.5">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                        <FileText className="w-3.5 h-3.5 text-amber-600" />
                        Text Notes ({textLessons.length})
                    </h4>
                    <button
                        onClick={() => setTextModalModuleId(unit._id)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-amber-600 hover:text-amber-700"
                    >
                        <Plus className="w-3.5 h-3.5" />
                        Add Text Note
                    </button>
                </div>
                {textLessons.length === 0 ? (
                    <p className="text-xs text-slate-400 italic">No text notes added.</p>
                ) : (
                    <div className="space-y-2">
                        {textLessons.map((note, nIdx) => (
                            <div
                                key={note._id}
                                className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-amber-50/70 border border-amber-200/70"
                            >
                                <div className="flex items-center gap-3 min-w-0">
                                    <span className="w-6 h-6 rounded-full bg-amber-100 text-amber-700 text-xs font-bold flex items-center justify-center shrink-0">
                                        {nIdx + 1}
                                    </span>
                                    <div className="min-w-0">
                                        <p className="text-sm font-semibold text-slate-800 truncate">{note.title}</p>
                                        <p className="text-xs text-slate-500 truncate">{note.textContent}</p>
                                    </div>
                                </div>
                                <button
                                    onClick={() => handleDeleteLesson(note._id)}
                                    className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg shrink-0"
                                >
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* 2. Materials */}
            <div className="pt-4 border-t border-slate-100">
                <div className="flex items-center justify-between mb-2.5">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                        <FileText className="w-3.5 h-3.5 text-emerald-600" />
                        Materials ({unit.materials?.length || 0})
                    </h4>
                    <button
                        onClick={() => setMaterialModalModuleId(unit._id)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 hover:text-emerald-700"
                    >
                        <Plus className="w-3.5 h-3.5" />
                        Add Material
                    </button>
                </div>
                {(unit.materials || []).length === 0 ? (
                    <p className="text-xs text-slate-400 italic">No PDFs or notes attached.</p>
                ) : (
                    <div className="flex flex-wrap gap-2">
                        {unit.materials.map((mat) => (
                            <div
                                key={mat._id}
                                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs font-medium text-emerald-800"
                            >
                                <FileText className="w-3.5 h-3.5" />
                                <a href={mat.fileUrl} target="_blank" rel="noreferrer" className="hover:underline">
                                    {mat.title}
                                </a>
                                <button
                                    onClick={() => handleDeleteMaterial(unit._id, mat._id)}
                                    className="text-red-500 hover:text-red-700"
                                >
                                    <X className="w-3.5 h-3.5" />
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* 3. Mini-MCQ Quiz */}
            <div className="pt-4 border-t border-slate-100">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <HelpCircle className="w-4 h-4 text-purple-600" />
                        <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                            MCQ Test:
                        </span>
                        {unit.quiz ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-purple-100 text-purple-700 text-xs font-semibold">
                                <CheckCircle2 className="w-3 h-3" />
                                {unit.quiz.questions?.length || 0} Questions (Pass: {unit.quiz.passingPercentage}%)
                            </span>
                        ) : (
                            <span className="text-xs text-slate-400 italic">Not added</span>
                        )}
                    </div>
                    <div className="flex items-center gap-2">
                        <button
                            onClick={() => openQuizModal(unit)}
                            className="text-xs font-semibold text-purple-600 hover:text-purple-700"
                        >
                            {unit.quiz ? "Edit Quiz" : "+ Create Mini-MCQ Quiz"}
                        </button>
                        {unit.quiz && (
                            <button
                                onClick={() => handleDeleteQuiz(unit._id)}
                                className="text-xs text-red-500 hover:text-red-700"
                            >
                                Remove
                            </button>
                        )}
                    </div>
                </div>
            </div>

            {/* 5. Custom Learning Timeline Order */}
            {(unit.timeline || []).length > 1 && (
                <div className="pt-4 border-t border-slate-100">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2.5">
                        Learning Timeline (Student Sequence)
                    </h4>
                    <div className="space-y-1.5">
                        {unit.timeline.map((item, tIdx) => (
                            <div
                                key={`${item.itemType}-${item.itemId}`}
                                className="flex items-center justify-between px-3 py-2 rounded-xl bg-slate-50 border border-slate-200/70 text-xs"
                            >
                                <div className="flex items-center gap-2.5 min-w-0">
                                    <span className="w-5 h-5 rounded-full bg-slate-200 text-slate-700 font-bold flex items-center justify-center shrink-0">
                                        {tIdx + 1}
                                    </span>
                                    <span
                                        className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase shrink-0 ${
                                            item.itemType === "quiz"
                                                ? "bg-purple-100 text-purple-700"
                                                : item.itemType === "material"
                                                ? "bg-emerald-100 text-emerald-700"
                                                : item.subType === "text"
                                                ? "bg-amber-100 text-amber-700"
                                                : "bg-blue-100 text-blue-700"
                                        }`}
                                    >
                                        {item.itemType === "lesson"
                                            ? item.subType === "text"
                                                ? "Text"
                                                : "Video"
                                            : item.itemType}
                                    </span>
                                    <span className="font-semibold text-slate-800 truncate">{item.title}</span>
                                </div>
                                <div className="flex items-center gap-1 shrink-0">
                                    <button
                                        type="button"
                                        onClick={() => handleMoveTimelineItem(unit, tIdx, -1)}
                                        disabled={tIdx === 0}
                                        className="p-1 rounded border border-slate-200 bg-white text-slate-600 disabled:opacity-30"
                                    >
                                        <ChevronUp className="w-3.5 h-3.5" />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => handleMoveTimelineItem(unit, tIdx, 1)}
                                        disabled={tIdx === unit.timeline.length - 1}
                                        className="p-1 rounded border border-slate-200 bg-white text-slate-600 disabled:opacity-30"
                                    >
                                        <ChevronDown className="w-3.5 h-3.5" />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
        );
    };

    return (
            <div className="flex items-center justify-center py-24">
                <LottieLoader size="md" />
            </div>
        );
    }

    if (!course) {
        return <div className="p-8 text-center text-slate-500">Course not found.</div>;
    }

    const renderUnitSections = (unit) => {
        const videoLessons = (unit.lessons || []).filter((l) => l.lessonType !== "text");
        const textLessons = (unit.lessons || []).filter((l) => l.lessonType === "text");

        return (
        <div className="space-y-5">
            {/* 1. Recorded Classes (Videos) */}
            <div>
                <div className="flex items-center justify-between mb-2.5">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                        <Video className="w-3.5 h-3.5 text-blue-600" />
                        Recorded Classes ({videoLessons.length})
                    </h4>
                    <button
                        onClick={() => setLessonModalModuleId(unit._id)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700"
                    >
                        <Plus className="w-3.5 h-3.5" />
                        Add Video Class
                    </button>
                </div>
                {videoLessons.length === 0 ? (
                    <p className="text-xs text-slate-400 italic">No recorded videos yet.</p>
                ) : (
                    <div className="space-y-2">
                        {videoLessons.map((lesson, lIdx) => (
                            <div
                                key={lesson._id}
                                className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-100"
                            >
                                <div className="flex items-center gap-3">
                                    <span className="w-6 h-6 rounded-full bg-blue-100 text-blue-700 text-xs font-bold flex items-center justify-center">
                                        {lIdx + 1}
                                    </span>
                                    <div>
                                        <p className="text-sm font-semibold text-slate-800">{lesson.title}</p>
                                        <p className="text-xs text-slate-500">
                                            {lesson.videoProvider} • {formatDuration(lesson.durationSeconds)}
                                        </p>
                                    </div>
                                </div>
                                <button
                                    onClick={() => handleDeleteLesson(lesson._id)}
                                    className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg"
                                >
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* 2. Text Notes / Content */}
            <div className="pt-4 border-t border-slate-100">
                <div className="flex items-center justify-between mb-2.5">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                        <FileText className="w-3.5 h-3.5 text-amber-600" />
                        Text Notes ({textLessons.length})
                    </h4>
                    <button
                        onClick={() => setTextModalModuleId(unit._id)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-amber-600 hover:text-amber-700"
                    >
                        <Plus className="w-3.5 h-3.5" />
                        Add Text Note
                    </button>
                </div>
                {textLessons.length === 0 ? (
                    <p className="text-xs text-slate-400 italic">No text notes added.</p>
                ) : (
                    <div className="space-y-2">
                        {textLessons.map((note, nIdx) => (
                            <div
                                key={note._id}
                                className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-amber-50/70 border border-amber-200/70"
                            >
                                <div className="flex items-center gap-3 min-w-0">
                                    <span className="w-6 h-6 rounded-full bg-amber-100 text-amber-700 text-xs font-bold flex items-center justify-center shrink-0">
                                        {nIdx + 1}
                                    </span>
                                    <div className="min-w-0">
                                        <p className="text-sm font-semibold text-slate-800 truncate">{note.title}</p>
                                        <p className="text-xs text-slate-500 truncate">{note.textContent}</p>
                                    </div>
                                </div>
                                <button
                                    onClick={() => handleDeleteLesson(note._id)}
                                    className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg shrink-0"
                                >
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* 2. Materials */}
            <div className="pt-4 border-t border-slate-100">
                <div className="flex items-center justify-between mb-2.5">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                        <FileText className="w-3.5 h-3.5 text-emerald-600" />
                        Materials ({unit.materials?.length || 0})
                    </h4>
                    <button
                        onClick={() => setMaterialModalModuleId(unit._id)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 hover:text-emerald-700"
                    >
                        <Plus className="w-3.5 h-3.5" />
                        Add Material
                    </button>
                </div>
                {(unit.materials || []).length === 0 ? (
                    <p className="text-xs text-slate-400 italic">No PDFs or notes attached.</p>
                ) : (
                    <div className="flex flex-wrap gap-2">
                        {unit.materials.map((mat) => (
                            <div
                                key={mat._id}
                                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs font-medium text-emerald-800"
                            >
                                <FileText className="w-3.5 h-3.5" />
                                <a href={mat.fileUrl} target="_blank" rel="noreferrer" className="hover:underline">
                                    {mat.title}
                                </a>
                                <button
                                    onClick={() => handleDeleteMaterial(unit._id, mat._id)}
                                    className="text-red-500 hover:text-red-700"
                                >
                                    <X className="w-3.5 h-3.5" />
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* 3. Mini-MCQ Quiz */}
            <div className="pt-4 border-t border-slate-100">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <HelpCircle className="w-4 h-4 text-purple-600" />
                        <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                            MCQ Test:
                        </span>
                        {unit.quiz ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-purple-100 text-purple-700 text-xs font-semibold">
                                <CheckCircle2 className="w-3 h-3" />
                                {unit.quiz.questions?.length || 0} Questions (Pass: {unit.quiz.passingPercentage}%)
                            </span>
                        ) : (
                            <span className="text-xs text-slate-400 italic">Not added</span>
                        )}
                    </div>
                    <div className="flex items-center gap-2">
                        <button
                            onClick={() => openQuizModal(unit)}
                            className="text-xs font-semibold text-purple-600 hover:text-purple-700"
                        >
                            {unit.quiz ? "Edit Quiz" : "+ Create Mini-MCQ Quiz"}
                        </button>
                        {unit.quiz && (
                            <button
                                onClick={() => handleDeleteQuiz(unit._id)}
                                className="text-xs text-red-500 hover:text-red-700"
                            >
                                Remove
                            </button>
                        )}
                    </div>
                </div>
            </div>

            {/* 5. Custom Learning Timeline Order */}
            {(unit.timeline || []).length > 1 && (
                <div className="pt-4 border-t border-slate-100">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2.5">
                        Learning Timeline (Student Sequence)
                    </h4>
                    <div className="space-y-1.5">
                        {unit.timeline.map((item, tIdx) => (
                            <div
                                key={`${item.itemType}-${item.itemId}`}
                                className="flex items-center justify-between px-3 py-2 rounded-xl bg-slate-50 border border-slate-200/70 text-xs"
                            >
                                <div className="flex items-center gap-2.5 min-w-0">
                                    <span className="w-5 h-5 rounded-full bg-slate-200 text-slate-700 font-bold flex items-center justify-center shrink-0">
                                        {tIdx + 1}
                                    </span>
                                    <span
                                        className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase shrink-0 ${
                                            item.itemType === "quiz"
                                                ? "bg-purple-100 text-purple-700"
                                                : item.itemType === "material"
                                                ? "bg-emerald-100 text-emerald-700"
                                                : item.subType === "text"
                                                ? "bg-amber-100 text-amber-700"
                                                : "bg-blue-100 text-blue-700"
                                        }`}
                                    >
                                        {item.itemType === "lesson"
                                            ? item.subType === "text"
                                                ? "Text"
                                                : "Video"
                                            : item.itemType}
                                    </span>
                                    <span className="font-semibold text-slate-800 truncate">{item.title}</span>
                                </div>
                                <div className="flex items-center gap-1 shrink-0">
                                    <button
                                        type="button"
                                        onClick={() => handleMoveTimelineItem(unit, tIdx, -1)}
                                        disabled={tIdx === 0}
                                        className="p-1 rounded border border-slate-200 bg-white text-slate-600 disabled:opacity-30"
                                    >
                                        <ChevronUp className="w-3.5 h-3.5" />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => handleMoveTimelineItem(unit, tIdx, 1)}
                                        disabled={tIdx === unit.timeline.length - 1}
                                        className="p-1 rounded border border-slate-200 bg-white text-slate-600 disabled:opacity-30"
                                    >
                                        <ChevronDown className="w-3.5 h-3.5" />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
        );
    };

    return (
        <div className="space-y-6 max-w-5xl mx-auto">
            {/* Header */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-3">
                    <button
                        onClick={() => navigate("/admin/courses")}
                        className="p-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 mt-0.5"
                    >
                        <ArrowLeft className="w-4 h-4" />
                    </button>
                    <div>
                        <div className="flex items-center gap-2">
                            <h1 className="text-xl font-bold text-slate-900">{course.title}</h1>
                            <span
                                className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                                    course.isPublished
                                        ? "bg-emerald-100 text-emerald-700"
                                        : "bg-amber-100 text-amber-800"
                                }`}
                            >
                                {course.isPublished ? "Published" : "Draft"}
                            </span>
                        </div>
                        <p className="text-xs text-slate-500 mt-1">
                            Assigned Classrooms:{" "}
                            {course.classrooms?.length > 0
                                ? course.classrooms.map((c) => c.name).join(", ")
                                : "None assigned yet"}
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    <button
                        onClick={() => setSettingsOpen(true)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                    >
                        <Settings className="w-4 h-4" />
                        Settings & Batches
                    </button>
                    <button
                        onClick={handleTogglePublish}
                        className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold text-white ${
                            course.isPublished
                                ? "bg-slate-700 hover:bg-slate-800"
                                : "bg-[#1F5A96] hover:bg-[#164677]"
                        }`}
                    >
                        {course.isPublished ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        {course.isPublished ? "Unpublish" : "Publish Course"}
                    </button>
                </div>
            </div>

            {/* Add Module Form */}
            <form
                onSubmit={handleAddModule}
                className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col sm:flex-row gap-3 items-stretch sm:items-end"
            >
                <div className="flex-1">
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                        New Module Title
                    </label>
                    <input
                        type="text"
                        value={newModuleTitle}
                        onChange={(e) => setNewModuleTitle(e.target.value)}
                        placeholder="e.g., Module 1: Kinematics & Motion"
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                </div>
                <div className="flex-1">
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                        Short Description (Optional)
                    </label>
                    <input
                        type="text"
                        value={newModuleDesc}
                        onChange={(e) => setNewModuleDesc(e.target.value)}
                        placeholder="Key topics covered in this module"
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                </div>
                <button
                    type="submit"
                    disabled={addingModule}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[#1F5A96] text-white text-sm font-semibold hover:bg-[#164677] disabled:opacity-50"
                >
                    <Plus className="w-4 h-4" />
                    Add Module
                </button>
            </form>

            {/* Modules List */}
            <div className="space-y-4">
                {(course.modules || []).length === 0 ? (
                    <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-10 text-center text-slate-500 text-sm">
                        No modules yet. Add your first module above to start uploading recorded classes, PDFs, and MCQs.
                    </div>
                ) : (
                    course.modules.map((mod, idx) => (
                        <div
                            key={mod._id}
                            className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm"
                        >
                            {/* Module Header */}
                            <div className="bg-slate-50 px-5 py-3.5 border-b border-slate-200 flex items-center justify-between gap-3">
                                <div>
                                    <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
                                        Module {idx + 1}
                                    </span>
                                    <h3 className="text-base font-bold text-slate-900">{mod.title}</h3>
                                    {mod.description && (
                                        <p className="text-xs text-slate-500">{mod.description}</p>
                                    )}
                                </div>
                                <div className="flex items-center gap-1.5">
                                    <button
                                        onClick={() => setSubModuleParent(mod)}
                                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-blue-200 bg-blue-50 text-blue-700 text-xs font-semibold hover:bg-blue-100"
                                    >
                                        <Plus className="w-3.5 h-3.5" />
                                        Add Sub-Module
                                    </button>
                                    <button
                                        onClick={() => handleMoveModule(idx, -1)}
                                        disabled={idx === 0}
                                        className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 disabled:opacity-30"
                                    >
                                        <ChevronUp className="w-4 h-4" />
                                    </button>
                                    <button
                                        onClick={() => handleMoveModule(idx, 1)}
                                        disabled={idx === course.modules.length - 1}
                                        className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 disabled:opacity-30"
                                    >
                                        <ChevronDown className="w-4 h-4" />
                                    </button>
                                    <button
                                        onClick={() => handleDeleteModule(mod._id, mod.title)}
                                        className="p-1.5 rounded-lg border border-red-200 bg-white text-red-600 hover:bg-red-50"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>

                            {/* Module Content + Sub-Modules */}
                            <div className="p-5 space-y-6">
                                {renderUnitSections(mod)}

                                {/* Sub-Modules */}
                                {(mod.subModules || []).length > 0 && (
                                    <div className="pt-4 border-t border-slate-200 space-y-4">
                                        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                                            Sub-Modules ({mod.subModules.length})
                                        </h4>
                                        <div className="space-y-4 pl-4 border-l-2 border-blue-200">
                                            {mod.subModules.map((sub, sIdx) => (
                                                <div
                                                    key={sub._id}
                                                    className="rounded-xl border border-slate-200 bg-white overflow-hidden"
                                                >
                                                    <div className="bg-blue-50/60 px-4 py-2.5 border-b border-slate-200 flex items-center justify-between">
                                                        <div>
                                                            <span className="text-[11px] font-bold uppercase text-blue-600">
                                                                Sub-Module {idx + 1}.{sIdx + 1}
                                                            </span>
                                                            <h5 className="text-sm font-bold text-slate-900">
                                                                {sub.title}
                                                            </h5>
                                                        </div>
                                                        <button
                                                            onClick={() => handleDeleteModule(sub._id, sub.title)}
                                                            className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg"
                                                        >
                                                            <Trash2 className="w-4 h-4" />
                                                        </button>
                                                    </div>
                                                    <div className="p-4">{renderUnitSections(sub)}</div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))
                )}
            </div>

            {/* Add Sub-Module Modal */}
            {subModuleParent && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
                    <div className="bg-white rounded-2xl max-w-md w-full p-6">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-lg font-bold text-slate-900">
                                Add Sub-Module to "{subModuleParent.title}"
                            </h2>
                            <button onClick={() => setSubModuleParent(null)}>
                                <X className="w-5 h-5 text-slate-400" />
                            </button>
                        </div>
                        <form onSubmit={handleAddSubModule} className="space-y-4">
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-1">
                                    Sub-Module Title *
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={subModuleTitle}
                                    onChange={(e) => setSubModuleTitle(e.target.value)}
                                    placeholder="e.g., 1.1 Vectors & Scalars"
                                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-1">
                                    Description (Optional)
                                </label>
                                <input
                                    type="text"
                                    value={subModuleDesc}
                                    onChange={(e) => setSubModuleDesc(e.target.value)}
                                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                                />
                            </div>
                            <div className="flex justify-end gap-2 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setSubModuleParent(null)}
                                    className="px-4 py-2 rounded-xl border border-slate-200 text-sm"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={addingSubModule}
                                    className="px-4 py-2 rounded-xl bg-[#1F5A96] text-white text-sm font-semibold disabled:opacity-50"
                                >
                                    {addingSubModule ? "Adding..." : "Add Sub-Module"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Settings & Batches Modal */}
            {settingsOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
                    <div className="bg-white rounded-2xl max-w-lg w-full p-6 max-h-[90vh] overflow-y-auto">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-lg font-bold text-slate-900">Course Settings & Classrooms</h2>
                            <button onClick={() => setSettingsOpen(false)}>
                                <X className="w-5 h-5 text-slate-400" />
                            </button>
                        </div>
                        <form onSubmit={handleSaveSettings} className="space-y-4">
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-1">Title</label>
                                <input
                                    type="text"
                                    required
                                    value={settingsForm.title}
                                    onChange={(e) => setSettingsForm({ ...settingsForm, title: e.target.value })}
                                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-1">Subject</label>
                                <input
                                    type="text"
                                    value={settingsForm.subject}
                                    onChange={(e) => setSettingsForm({ ...settingsForm, subject: e.target.value })}
                                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-1">Description</label>
                                <textarea
                                    rows={2}
                                    value={settingsForm.description}
                                    onChange={(e) => setSettingsForm({ ...settingsForm, description: e.target.value })}
                                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-2">
                                    Assigned Classrooms
                                </label>
                                <div className="max-h-40 overflow-y-auto border border-slate-200 rounded-xl p-3 space-y-2">
                                    {allClassrooms.map((cls) => (
                                        <label key={cls._id} className="flex items-center gap-2 text-sm cursor-pointer">
                                            <input
                                                type="checkbox"
                                                checked={settingsForm.classrooms.includes(cls._id)}
                                                onChange={() =>
                                                    setSettingsForm((prev) => ({
                                                        ...prev,
                                                        classrooms: prev.classrooms.includes(cls._id)
                                                            ? prev.classrooms.filter((c) => c !== cls._id)
                                                            : [...prev.classrooms, cls._id],
                                                    }))
                                                }
                                            />
                                            <span>
                                                {cls.name} ({cls.className})
                                            </span>
                                        </label>
                                    ))}
                                </div>
                            </div>
                            <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={settingsForm.sequentialUnlock}
                                    onChange={(e) =>
                                        setSettingsForm({ ...settingsForm, sequentialUnlock: e.target.checked })
                                    }
                                />
                                Unlock modules sequentially (require completing previous module + quiz)
                            </label>
                            <div className="flex justify-end gap-2 pt-3">
                                <button
                                    type="button"
                                    onClick={() => setSettingsOpen(false)}
                                    className="px-4 py-2 rounded-xl border border-slate-200 text-sm"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="px-4 py-2 rounded-xl bg-[#1F5A96] text-white text-sm font-semibold"
                                >
                                    Save Changes
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Add Recorded Video Class Modal */}
            {lessonModalModuleId && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
                    <div className="bg-white rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-lg font-bold text-slate-900">Add Recorded Video Class</h2>
                            <button onClick={() => setLessonModalModuleId(null)}>
                                <X className="w-5 h-5 text-slate-400" />
                            </button>
                        </div>
                        <form onSubmit={handleSaveLesson} className="space-y-4">
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-1">
                                    Class Title *
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={lessonForm.title}
                                    onChange={(e) => setLessonForm({ ...lessonForm, title: e.target.value })}
                                    placeholder="e.g., Lecture 1: Newton's First Law"
                                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                                />
                            </div>

                            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                                <div className="flex items-center justify-between">
                                    <span className="text-xs font-bold text-slate-700">Option 1: Upload Video File</span>
                                    <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1F5A96] text-white text-xs font-semibold cursor-pointer hover:bg-[#164677]">
                                        <Upload className="w-3.5 h-3.5" />
                                        Choose Video
                                        <input
                                            type="file"
                                            accept="video/*"
                                            onChange={handleVideoFileSelect}
                                            className="hidden"
                                        />
                                    </label>
                                </div>
                                {videoUploadProgress !== null && (
                                    <div className="space-y-1">
                                        <div className="flex justify-between text-xs text-blue-700 font-semibold">
                                            <span>Uploading to cloud...</span>
                                            <span>{videoUploadProgress}%</span>
                                        </div>
                                        <div className="w-full h-2 bg-blue-100 rounded-full overflow-hidden">
                                            <div
                                                className="h-full bg-[#1F5A96] transition-all"
                                                style={{ width: `${videoUploadProgress}%` }}
                                            />
                                        </div>
                                    </div>
                                )}

                                <div className="text-center text-[11px] text-slate-400 font-semibold">— OR —</div>

                                <div>
                                    <label className="block text-xs font-bold text-slate-700 mb-1">
                                        Option 2: Paste Video URL (YouTube / Vimeo / Bunny / Direct MP4)
                                    </label>
                                    <div className="flex gap-2">
                                        <select
                                            value={lessonForm.videoProvider}
                                            onChange={(e) =>
                                                setLessonForm({ ...lessonForm, videoProvider: e.target.value })
                                            }
                                            className="px-2.5 py-2 rounded-xl border border-slate-200 text-xs bg-white"
                                        >
                                            <option value="cloudinary">Cloudinary</option>
                                            <option value="youtube">YouTube</option>
                                            <option value="vimeo">Vimeo</option>
                                            <option value="bunny">Bunny</option>
                                            <option value="other">Other MP4</option>
                                        </select>
                                        <input
                                            type="url"
                                            required
                                            value={lessonForm.videoUrl}
                                            onChange={(e) =>
                                                setLessonForm({ ...lessonForm, videoUrl: e.target.value })
                                            }
                                            placeholder="https://..."
                                            className="flex-1 px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                                        Duration (seconds)
                                    </label>
                                    <input
                                        type="number"
                                        min="0"
                                        value={lessonForm.durationSeconds}
                                        onChange={(e) =>
                                            setLessonForm({ ...lessonForm, durationSeconds: e.target.value })
                                        }
                                        className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">
                                    Description (Optional)
                                </label>
                                <textarea
                                    rows={2}
                                    value={lessonForm.description}
                                    onChange={(e) =>
                                        setLessonForm({ ...lessonForm, description: e.target.value })
                                    }
                                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                                />
                            </div>

                            <div className="flex justify-end gap-2 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setLessonModalModuleId(null)}
                                    className="px-4 py-2 rounded-xl border border-slate-200 text-sm"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={savingLesson || videoUploadProgress !== null}
                                    className="px-4 py-2 rounded-xl bg-[#1F5A96] text-white text-sm font-semibold disabled:opacity-50"
                                >
                                    {savingLesson ? "Saving..." : "Save Recorded Class"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Add Text Note Modal */}
            {textModalModuleId && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
                    <div className="bg-white rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-lg font-bold text-slate-900">Add Text Note</h2>
                            <button onClick={() => setTextModalModuleId(null)}>
                                <X className="w-5 h-5 text-slate-400" />
                            </button>
                        </div>
                        <form onSubmit={handleSaveTextNote} className="space-y-4">
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-1">
                                    Note Title *
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={textForm.title}
                                    onChange={(e) => setTextForm({ ...textForm, title: e.target.value })}
                                    placeholder="e.g., Chapter 1 Key Formulas & Summary"
                                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-1">
                                    Text Content *
                                </label>
                                <textarea
                                    rows={8}
                                    required
                                    value={textForm.textContent}
                                    onChange={(e) => setTextForm({ ...textForm, textContent: e.target.value })}
                                    placeholder="Write the lesson notes, formulas, or reading material here..."
                                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm leading-relaxed"
                                />
                            </div>
                            <div className="flex justify-end gap-2 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setTextModalModuleId(null)}
                                    className="px-4 py-2 rounded-xl border border-slate-200 text-sm"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={savingText}
                                    className="px-4 py-2 rounded-xl bg-amber-600 text-white text-sm font-semibold disabled:opacity-50"
                                >
                                    {savingText ? "Saving..." : "Save Text Note"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Add Module Material Modal */}
            {materialModalModuleId && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
                    <div className="bg-white rounded-2xl max-w-md w-full p-6">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-lg font-bold text-slate-900">Add Module Material</h2>
                            <button onClick={() => setMaterialModalModuleId(null)}>
                                <X className="w-5 h-5 text-slate-400" />
                            </button>
                        </div>
                        <form onSubmit={handleSaveMaterial} className="space-y-4">
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-1">Title *</label>
                                <input
                                    type="text"
                                    required
                                    value={materialForm.title}
                                    onChange={(e) => setMaterialForm({ ...materialForm, title: e.target.value })}
                                    placeholder="e.g., Module 1 Formula Sheet"
                                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                                />
                            </div>
                            <div>
                                <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer">
                                    <Upload className="w-4 h-4" />
                                    {uploadingDoc ? "Uploading..." : "Upload PDF / PPT / Doc"}
                                    <input
                                        type="file"
                                        accept=".pdf,.ppt,.pptx,.doc,.docx,.xls,.xlsx,.txt"
                                        onChange={handleMaterialFileUpload}
                                        className="hidden"
                                    />
                                </label>
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">
                                    File URL *
                                </label>
                                <input
                                    type="url"
                                    required
                                    value={materialForm.fileUrl}
                                    onChange={(e) => setMaterialForm({ ...materialForm, fileUrl: e.target.value })}
                                    placeholder="Auto-filled on upload or paste link"
                                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                                />
                            </div>
                            <div className="flex justify-end gap-2 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setMaterialModalModuleId(null)}
                                    className="px-4 py-2 rounded-xl border border-slate-200 text-sm"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={uploadingDoc}
                                    className="px-4 py-2 rounded-xl bg-[#1F5A96] text-white text-sm font-semibold"
                                >
                                    Add Material
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Module MCQ Quiz Builder Modal */}
            {quizModalModule && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
                    <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-lg font-bold text-slate-900">
                                Module MCQ Quiz — {quizModalModule.title}
                            </h2>
                            <button onClick={() => setQuizModalModule(null)}>
                                <X className="w-5 h-5 text-slate-400" />
                            </button>
                        </div>
                        <form onSubmit={handleSaveQuiz} className="space-y-4">
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                <div className="sm:col-span-2">
                                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                                        Quiz Title
                                    </label>
                                    <input
                                        type="text"
                                        value={quizForm.title}
                                        onChange={(e) => setQuizForm({ ...quizForm, title: e.target.value })}
                                        className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                                        Pass %
                                    </label>
                                    <input
                                        type="number"
                                        min="0"
                                        max="100"
                                        value={quizForm.passingPercentage}
                                        onChange={(e) =>
                                            setQuizForm({ ...quizForm, passingPercentage: Number(e.target.value) })
                                        }
                                        className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                                    />
                                </div>
                            </div>

                            <div className="space-y-4">
                                {quizForm.questions.map((q, qIdx) => (
                                    <div
                                        key={qIdx}
                                        className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3"
                                    >
                                        <div className="flex items-center justify-between">
                                            <span className="text-xs font-bold text-purple-700">
                                                Question {qIdx + 1}
                                            </span>
                                            {quizForm.questions.length > 1 && (
                                                <button
                                                    type="button"
                                                    onClick={() => removeQuizQuestion(qIdx)}
                                                    className="text-xs text-red-500 hover:underline"
                                                >
                                                    Remove
                                                </button>
                                            )}
                                        </div>
                                        <input
                                            type="text"
                                            required
                                            placeholder="Enter MCQ question..."
                                            value={q.questionText}
                                            onChange={(e) =>
                                                updateQuizQuestion(qIdx, "questionText", e.target.value)
                                            }
                                            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
                                        />
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                            {q.options.map((opt, optIdx) => (
                                                <div key={optIdx} className="flex items-center gap-2">
                                                    <input
                                                        type="radio"
                                                        name={`correct-${qIdx}`}
                                                        checked={q.correctOptionIndex === optIdx}
                                                        onChange={() =>
                                                            updateQuizQuestion(qIdx, "correctOptionIndex", optIdx)
                                                        }
                                                        title="Mark as correct answer"
                                                    />
                                                    <input
                                                        type="text"
                                                        required
                                                        placeholder={`Option ${optIdx + 1}`}
                                                        value={opt}
                                                        onChange={(e) =>
                                                            updateQuizOption(qIdx, optIdx, e.target.value)
                                                        }
                                                        className="flex-1 px-3 py-1.5 rounded-lg border border-slate-200 text-xs bg-white"
                                                    />
                                                </div>
                                            ))}
                                        </div>
                                        <input
                                            type="text"
                                            placeholder="Explanation (optional, shown after submission)"
                                            value={q.explanation}
                                            onChange={(e) =>
                                                updateQuizQuestion(qIdx, "explanation", e.target.value)
                                            }
                                            className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-xs bg-white"
                                        />
                                    </div>
                                ))}
                            </div>

                            <button
                                type="button"
                                onClick={addQuizQuestion}
                                className="inline-flex items-center gap-1.5 text-xs font-semibold text-purple-600 hover:text-purple-700"
                            >
                                <Plus className="w-4 h-4" />
                                Add Another Question
                            </button>

                            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                                <button
                                    type="button"
                                    onClick={() => setQuizModalModule(null)}
                                    className="px-4 py-2 rounded-xl border border-slate-200 text-sm"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={savingQuiz}
                                    className="px-5 py-2 rounded-xl bg-purple-600 text-white text-sm font-semibold disabled:opacity-50"
                                >
                                    {savingQuiz ? "Saving..." : "Save Module Quiz"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default CourseBuilder;
