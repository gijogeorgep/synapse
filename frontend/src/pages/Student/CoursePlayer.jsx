import { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
    ArrowLeft,
    PlayCircle,
    CheckCircle2,
    Lock,
    FileText,
    HelpCircle,
    ChevronDown,
    ChevronUp,
    Loader2,
    Download,
    Award,
    RotateCcw,
    ChevronLeft,
    ChevronRight,
} from "lucide-react";
import { toast } from "react-hot-toast";
import {
    getCourseCurriculum,
    updateCourseLessonProgress,
    submitCourseModuleQuiz,
} from "../../api/services";

const getEmbedUrl = (url, provider) => {
    if (!url) return null;
    if (provider === "youtube" || url.includes("youtube.com") || url.includes("youtu.be")) {
        const match = url.match(/(?:v=|youtu\.be\/|embed\/)([A-Za-z0-9_-]{11})/);
        if (match) return `https://www.youtube.com/embed/${match[1]}?rel=0`;
    }
    if (provider === "vimeo" || url.includes("vimeo.com")) {
        const match = url.match(/vimeo\.com\/(\d+)/);
        if (match) return `https://player.vimeo.com/video/${match[1]}`;
    }
    return null;
};

const CoursePlayer = () => {
    const { courseId } = useParams();
    const navigate = useNavigate();
    const videoRef = useRef(null);
    const lastSavedTimeRef = useRef(0);

    const [loading, setLoading] = useState(true);
    const [course, setCourse] = useState(null);
    const [modules, setModules] = useState([]);
    const [activeModuleId, setActiveModuleId] = useState(null);
    const [activeLesson, setActiveLesson] = useState(null);
    const [expandedModules, setExpandedModules] = useState({});
    const [activeTab, setActiveTab] = useState("overview"); // overview | notes | materials | quiz
    const [activeMaterialId, setActiveMaterialId] = useState(null);
    const [playbackRate, setPlaybackRate] = useState(1);

    // Quiz state
    const [quizAnswers, setQuizAnswers] = useState({});
    const [submittingQuiz, setSubmittingQuiz] = useState(false);
    const [quizResult, setQuizResult] = useState(null);

    const loadCurriculum = async (preserveSelection = false) => {
        try {
            if (!preserveSelection) setLoading(true);
            const data = await getCourseCurriculum(courseId);
            setCourse(data.course);
            const mods = data.modules || [];
            setModules(mods);

            if (!preserveSelection && mods.length > 0) {
                const lastLessonId = data.progress?.lastAccessedLesson;
                let foundModule = mods[0];
                let foundLesson = mods[0].lessons?.[0] || null;

                if (lastLessonId) {
                    for (const m of mods) {
                        const match = (m.lessons || []).find((l) => l._id === lastLessonId);
                        if (match) {
                            foundModule = m;
                            foundLesson = match;
                            break;
                        }
                        for (const sm of m.subModules || []) {
                            const subMatch = (sm.lessons || []).find((l) => l._id === lastLessonId);
                            if (subMatch) {
                                foundModule = sm;
                                foundLesson = subMatch;
                                setExpandedModules({ [m._id]: true, [sm._id]: true });
                                break;
                            }
                        }
                    }
                } else if (!foundLesson && (mods[0].subModules || []).length > 0) {
                    const firstSub = mods[0].subModules[0];
                    foundModule = firstSub;
                    foundLesson = firstSub.lessons?.[0] || null;
                    setExpandedModules({ [mods[0]._id]: true, [firstSub._id]: true });
                }

                setActiveModuleId(foundModule._id);
                setActiveLesson(foundLesson);
                setExpandedModules((prev) => ({
                    ...prev,
                    [mods[0]._id]: true,
                    [foundModule._id]: true,
                }));
            }
        } catch (err) {
            toast.error(err?.toString() || "Failed to load course");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadCurriculum(false);
    }, [courseId]);

    useEffect(() => {
        if (videoRef.current) {
            videoRef.current.playbackRate = playbackRate;
        }
    }, [playbackRate, activeLesson]);

    const allUnits = [];
    modules.forEach((m) => {
        allUnits.push(m);
        (m.subModules || []).forEach((sm) => allUnits.push(sm));
    });

    const activeModule = allUnits.find((u) => u._id === activeModuleId) || null;

    // Build sequential flow steps following custom timeline order
    const flowSteps = [];
    allUnits.forEach((unit) => {
        if (unit.isLocked) return;
        const timeline = unit.timeline || [];
        if (timeline.length > 0) {
            timeline.forEach((item) => {
                if (item.itemType === "lesson") {
                    const lesson = (unit.lessons || []).find((l) => l._id === item.itemId);
                    if (lesson) flowSteps.push({ type: "lesson", unit, lesson });
                } else if (item.itemType === "material") {
                    flowSteps.push({ type: "material", unit, materialId: item.itemId, title: item.title });
                } else if (item.itemType === "quiz" && unit.quiz) {
                    flowSteps.push({ type: "quiz", unit });
                }
            });
        } else {
            (unit.lessons || []).forEach((lesson) => {
                flowSteps.push({ type: "lesson", unit, lesson });
            });
            if (unit.quiz) {
                flowSteps.push({ type: "quiz", unit });
            }
        }
    });

    const currentFlowIndex = flowSteps.findIndex((step) => {
        if (activeTab === "quiz") {
            return step.type === "quiz" && step.unit._id === activeModuleId;
        }
        if (activeTab === "materials" && activeMaterialId) {
            return step.type === "material" && step.materialId === activeMaterialId;
        }
        return step.type === "lesson" && step.lesson._id === activeLesson?._id;
    });

    const prevFlowStep = currentFlowIndex > 0 ? flowSteps[currentFlowIndex - 1] : null;
    const nextFlowStep =
        currentFlowIndex >= 0 && currentFlowIndex < flowSteps.length - 1
            ? flowSteps[currentFlowIndex + 1]
            : null;

    const goToFlowStep = (step) => {
        if (!step) return;
        if (step.type === "quiz") {
            handleOpenModuleQuiz(step.unit);
        } else if (step.type === "material") {
            handleOpenModuleMaterial(step.unit, step.materialId);
        } else {
            handleSelectLesson(step.unit, step.lesson);
        }
        setExpandedModules((prev) => ({
            ...prev,
            [step.unit._id]: true,
            ...(step.unit.parentModule ? { [step.unit.parentModule]: true } : {}),
        }));
    };

    const parentModuleForActive = activeModule?.parentModule
        ? modules.find((m) => m._id === activeModule.parentModule)
        : null;

    const handleSelectLesson = (mod, lesson) => {
        if (mod.isLocked) {
            toast.error("Complete the previous module and its quiz to unlock this module.");
            return;
        }
        setActiveModuleId(mod._id);
        setActiveLesson(lesson);
        setActiveMaterialId(null);
        setActiveTab("overview");
        setQuizResult(null);
        setQuizAnswers({});
        lastSavedTimeRef.current = lesson.watchedSeconds || 0;
    };

    const handleOpenModuleMaterial = (mod, materialId) => {
        if (mod.isLocked) {
            toast.error("Complete the previous module first.");
            return;
        }
        setActiveModuleId(mod._id);
        setActiveMaterialId(materialId);
        setActiveTab("materials");
        setQuizResult(null);
    };

    const handleOpenModuleQuiz = (mod) => {
        if (mod.isLocked) {
            toast.error("Complete the previous module first.");
            return;
        }
        setActiveModuleId(mod._id);
        setActiveMaterialId(null);
        setActiveTab("quiz");
        setQuizResult(null);
        setQuizAnswers({});
    };

    const handleMarkComplete = async (lesson = activeLesson) => {
        if (!lesson) return;
        try {
            await updateCourseLessonProgress(courseId, {
                lessonId: lesson._id,
                watchedSeconds: videoRef.current ? Math.round(videoRef.current.currentTime) : lesson.watchedSeconds || 0,
                completed: true,
            });
            toast.success("Lesson marked as completed!");
            await loadCurriculum(true);
            setActiveLesson((prev) => (prev ? { ...prev, completed: true } : prev));
        } catch {
            toast.error("Could not update progress");
        }
    };

    const handleVideoTimeUpdate = () => {
        const el = videoRef.current;
        if (!el || !activeLesson) return;
        const current = Math.floor(el.currentTime);
        if (current - lastSavedTimeRef.current >= 15) {
            lastSavedTimeRef.current = current;
            const nearEnd = el.duration > 0 && current / el.duration >= 0.9;
            updateCourseLessonProgress(courseId, {
                lessonId: activeLesson._id,
                watchedSeconds: current,
                completed: nearEnd && !activeLesson.completed ? true : undefined,
            }).catch(() => {});
        }
    };

    const handleQuizSubmit = async () => {
        if (!activeModule?.quiz) return;
        const total = activeModule.quiz.questions.length;
        const answersArray = activeModule.quiz.questions.map((_, idx) =>
            quizAnswers[idx] !== undefined ? quizAnswers[idx] : -1
        );
        if (answersArray.includes(-1)) {
            toast.error("Please answer all questions before submitting.");
            return;
        }
        try {
            setSubmittingQuiz(true);
            const res = await submitCourseModuleQuiz(courseId, activeModule._id, answersArray);
            setQuizResult(res);
            toast.success(
                res.passed
                    ? `Passed! You scored ${res.score}/${res.total} (${res.percentage}%)`
                    : `Scored ${res.score}/${res.total} (${res.percentage}%). Try again to pass!`
            );
            await loadCurriculum(true);
        } catch (err) {
            toast.error(err?.toString() || "Failed to submit quiz");
        } finally {
            setSubmittingQuiz(false);
        }
    };

    const formatDuration = (sec) => {
        if (!sec) return "";
        const m = Math.floor(sec / 60);
        const s = sec % 60;
        return `${m}:${s < 10 ? "0" : ""}${s}`;
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center py-24">
                <Loader2 className="w-8 h-8 animate-spin text-[#1F5A96]" />
            </div>
        );
    }

    if (!course) {
        return <div className="p-8 text-center text-[#3B4E66]">Course not found or access denied.</div>;
    }

    const embedUrl = activeLesson ? getEmbedUrl(activeLesson.videoUrl, activeLesson.videoProvider) : null;

    return (
        <div className="space-y-6">
            {/* Top Bar */}
            <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                    <button
                        onClick={() => navigate("/student/courses")}
                        className="p-2 rounded-xl border border-[#CBE0F7] bg-white text-[#0B1F3A] hover:bg-[#EEF6FF]"
                    >
                        <ArrowLeft className="w-4 h-4" />
                    </button>
                    <div>
                        <p className="text-xs font-bold uppercase tracking-wider text-[#1F5A96]">
                            {course.subject || "Recorded Course"}
                        </p>
                        <h1 className="text-xl font-extrabold text-[#0B1F3A]">{course.title}</h1>
                    </div>
                </div>
            </div>

            {/* Breadcrumb & Module Timeline Stepper */}
            {activeModule && (
                <div className="bg-white rounded-2xl border border-[#CBE0F7] p-4 shadow-sm space-y-3">
                    <div className="flex flex-wrap items-center gap-1.5 text-xs text-[#3B4E66]">
                        <span className="font-semibold text-[#0B1F3A]">{course.title}</span>
                        {parentModuleForActive && (
                            <>
                                <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                                <span>{parentModuleForActive.title}</span>
                            </>
                        )}
                        <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                        <span className="font-bold text-[#1F5A96]">{activeModule.title}</span>
                        {activeLesson && activeTab !== "quiz" && activeTab !== "materials" && (
                            <>
                                <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                                <span className="text-[#0B1F3A] font-medium truncate max-w-xs">
                                    {activeLesson.title}
                                </span>
                            </>
                        )}
                    </div>

                    {(activeModule.timeline || []).length > 0 && (
                        <div className="flex items-center gap-2 overflow-x-auto pb-1">
                            {activeModule.timeline.map((step, sIdx) => {
                                const isCurrent =
                                    (step.itemType === "quiz" && activeTab === "quiz") ||
                                    (step.itemType === "material" &&
                                        activeTab === "materials" &&
                                        activeMaterialId === step.itemId) ||
                                    (step.itemType === "lesson" &&
                                        activeTab !== "quiz" &&
                                        activeTab !== "materials" &&
                                        activeLesson?._id === step.itemId);

                                const label =
                                    step.itemType === "lesson"
                                        ? step.subType === "text"
                                            ? "Text"
                                            : "Video"
                                        : step.itemType === "material"
                                        ? "PDF"
                                        : "Quiz";

                                return (
                                    <div key={`${step.itemType}-${step.itemId}`} className="flex items-center gap-2 shrink-0">
                                        <button
                                            type="button"
                                            onClick={() => {
                                                if (step.itemType === "quiz") {
                                                    handleOpenModuleQuiz(activeModule);
                                                } else if (step.itemType === "material") {
                                                    handleOpenModuleMaterial(activeModule, step.itemId);
                                                } else {
                                                    const l = (activeModule.lessons || []).find(
                                                        (x) => x._id === step.itemId
                                                    );
                                                    if (l) handleSelectLesson(activeModule, l);
                                                }
                                            }}
                                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                                                isCurrent
                                                    ? "bg-[#1F5A96] text-white border-[#1F5A96] shadow-sm"
                                                    : step.completed
                                                    ? "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100"
                                                    : "bg-slate-50 text-[#3B4E66] border-slate-200 hover:bg-[#EEF6FF]"
                                            }`}
                                        >
                                            {step.completed ? (
                                                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                                            ) : (
                                                <span className="font-bold">{sIdx + 1}.</span>
                                            )}
                                            <span className="uppercase text-[10px] opacity-80">{label}:</span>
                                            <span className="max-w-[130px] truncate">{step.title}</span>
                                        </button>
                                        {sIdx < activeModule.timeline.length - 1 && (
                                            <div className="w-4 h-0.5 bg-[#CBE0F7] shrink-0" />
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            )}

            {/* 2-Column Udemy-Style Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
                {/* Left / Main Column */}
                <div className="lg:col-span-2 space-y-5">
                    {/* Video Player or Text Reader */}
                    {activeLesson?.lessonType === "text" ? (
                        <div className="bg-white rounded-2xl border border-[#CBE0F7] p-6 sm:p-8 shadow-sm space-y-4">
                            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#1F5A96]">
                                <FileText className="w-4 h-4" />
                                <span>Reading / Text Notes</span>
                            </div>
                            <h2 className="text-2xl font-extrabold text-[#0B1F3A]">{activeLesson.title}</h2>
                            <div className="text-sm sm:text-base text-[#3B4E66] leading-relaxed whitespace-pre-wrap border-t border-slate-100 pt-4">
                                {activeLesson.textContent}
                            </div>
                        </div>
                    ) : (
                        <div className="bg-black rounded-2xl overflow-hidden shadow-lg aspect-video relative">
                            {!activeLesson ? (
                                <div className="w-full h-full flex flex-col items-center justify-center text-white/70 p-6 text-center">
                                    <PlayCircle className="w-14 h-14 mb-2 opacity-50" />
                                    <p className="text-sm">Select a recorded class from the curriculum to start watching.</p>
                                </div>
                            ) : embedUrl ? (
                                <iframe
                                    src={embedUrl}
                                    title={activeLesson.title}
                                    className="w-full h-full"
                                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                    allowFullScreen
                                />
                            ) : (
                                <video
                                    ref={videoRef}
                                    key={activeLesson._id}
                                    src={activeLesson.videoUrl}
                                    controls
                                    controlsList="nodownload"
                                    onLoadedMetadata={() => {
                                        if (videoRef.current && activeLesson.watchedSeconds > 0) {
                                            videoRef.current.currentTime = activeLesson.watchedSeconds;
                                        }
                                    }}
                                    onTimeUpdate={handleVideoTimeUpdate}
                                    onEnded={() => {
                                        if (!activeLesson.completed) handleMarkComplete(activeLesson);
                                    }}
                                    className="w-full h-full object-contain"
                                />
                            )}
                        </div>
                    )}

                    {/* Lesson Controls Bar */}
                    {activeLesson && (
                        <div className="bg-white rounded-2xl border border-[#CBE0F7] p-4 flex flex-wrap items-center justify-between gap-3">
                            <div>
                                <h2 className="text-lg font-bold text-[#0B1F3A]">{activeLesson.title}</h2>
                                <p className="text-xs text-[#3B4E66]">{activeModule?.title}</p>
                            </div>
                            <div className="flex items-center gap-2">
                                {!embedUrl && activeLesson.lessonType !== "text" && (
                                    <select
                                        value={playbackRate}
                                        onChange={(e) => setPlaybackRate(Number(e.target.value))}
                                        className="px-2.5 py-1.5 rounded-xl border border-[#CBE0F7] text-xs font-semibold text-[#0B1F3A]"
                                    >
                                        <option value={1}>1x</option>
                                        <option value={1.25}>1.25x</option>
                                        <option value={1.5}>1.5x</option>
                                        <option value={2}>2x</option>
                                    </select>
                                )}
                                <button
                                    onClick={() => handleMarkComplete(activeLesson)}
                                    className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
                                        activeLesson.completed
                                            ? "bg-emerald-100 text-emerald-700"
                                            : "bg-[#1F5A96] text-white hover:bg-[#164677]"
                                    }`}
                                >
                                    <CheckCircle2 className="w-4 h-4" />
                                    {activeLesson.completed ? "Completed" : "Mark as Complete"}
                                </button>
                                <div className="flex items-center gap-1 border-l border-slate-200 pl-2">
                                    <button
                                        onClick={() => goToFlowStep(prevFlowStep)}
                                        disabled={!prevFlowStep}
                                        className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl border border-[#CBE0F7] text-xs font-semibold text-[#0B1F3A] hover:bg-[#EEF6FF] disabled:opacity-40"
                                    >
                                        <ChevronLeft className="w-3.5 h-3.5" />
                                        Prev
                                    </button>
                                    <button
                                        onClick={() => goToFlowStep(nextFlowStep)}
                                        disabled={!nextFlowStep}
                                        className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-[#0B1F3A] text-white text-xs font-semibold hover:bg-[#16345c] disabled:opacity-40"
                                    >
                                        Next
                                        <ChevronRight className="w-3.5 h-3.5" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Below-Video Tabs */}
                    <div className="bg-white rounded-2xl border border-[#CBE0F7] overflow-hidden">
                        <div className="flex border-b border-slate-100">
                            <button
                                onClick={() => setActiveTab("overview")}
                                className={`px-5 py-3 text-sm font-bold border-b-2 transition-colors ${
                                    activeTab === "overview"
                                        ? "border-[#1F5A96] text-[#1F5A96]"
                                        : "border-transparent text-[#3B4E66] hover:text-[#0B1F3A]"
                                }`}
                            >
                                Overview
                            </button>
                            <button
                                onClick={() => setActiveTab("notes")}
                                className={`px-5 py-3 text-sm font-bold border-b-2 transition-colors ${
                                    activeTab === "notes"
                                        ? "border-[#1F5A96] text-[#1F5A96]"
                                        : "border-transparent text-[#3B4E66] hover:text-[#0B1F3A]"
                                }`}
                            >
                                Text Notes ({(activeModule?.lessons || []).filter((l) => l.lessonType === "text").length})
                            </button>
                            <button
                                onClick={() => setActiveTab("materials")}
                                className={`px-5 py-3 text-sm font-bold border-b-2 transition-colors ${
                                    activeTab === "materials"
                                        ? "border-[#1F5A96] text-[#1F5A96]"
                                        : "border-transparent text-[#3B4E66] hover:text-[#0B1F3A]"
                                }`}
                            >
                                Module Materials ({activeModule?.materials?.length || 0})
                            </button>
                            <button
                                onClick={() => setActiveTab("quiz")}
                                className={`px-5 py-3 text-sm font-bold border-b-2 transition-colors ${
                                    activeTab === "quiz"
                                        ? "border-[#1F5A96] text-[#1F5A96]"
                                        : "border-transparent text-[#3B4E66] hover:text-[#0B1F3A]"
                                }`}
                            >
                                Module MCQ Quiz
                            </button>
                        </div>

                        <div className="p-5">
                            {activeTab === "overview" && (
                                <div className="text-sm text-[#3B4E66] leading-relaxed">
                                    {activeLesson?.description ||
                                        activeModule?.description ||
                                        course.description ||
                                        "No additional notes for this class."}
                                </div>
                            )}

                            {activeTab === "notes" && (
                                <div className="space-y-4">
                                    {!(activeModule?.lessons || []).some((l) => l.lessonType === "text") ? (
                                        <p className="text-sm text-slate-400">
                                            No text notes added to this module.
                                        </p>
                                    ) : (
                                        (activeModule?.lessons || [])
                                            .filter((l) => l.lessonType === "text")
                                            .map((note) => (
                                                <div
                                                    key={note._id}
                                                    className="p-4 rounded-xl border border-amber-200 bg-amber-50/50 space-y-2"
                                                >
                                                    <div className="flex items-center justify-between gap-2">
                                                        <h4 className="text-sm font-bold text-[#0B1F3A]">
                                                            {note.title}
                                                        </h4>
                                                        <button
                                                            onClick={() => handleMarkComplete(note)}
                                                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold ${
                                                                note.completed
                                                                    ? "bg-emerald-100 text-emerald-700"
                                                                    : "bg-white border border-amber-300 text-amber-800 hover:bg-amber-100"
                                                            }`}
                                                        >
                                                            <CheckCircle2 className="w-3.5 h-3.5" />
                                                            {note.completed ? "Completed" : "Mark Read"}
                                                        </button>
                                                    </div>
                                                    <p className="text-sm text-[#3B4E66] whitespace-pre-wrap leading-relaxed">
                                                        {note.textContent}
                                                    </p>
                                                </div>
                                            ))
                                    )}
                                </div>
                            )}

                            {activeTab === "materials" && (
                                <div className="space-y-3">
                                    {!activeModule?.materials?.length ? (
                                        <p className="text-sm text-slate-400">
                                            No materials attached to this module.
                                        </p>
                                    ) : (
                                        activeModule.materials.map((mat) => (
                                            <a
                                                key={mat._id}
                                                href={mat.fileUrl}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="flex items-center justify-between p-3.5 rounded-xl border border-slate-200 hover:bg-[#EEF6FF] transition-colors"
                                            >
                                                <div className="flex items-center gap-3">
                                                    <FileText className="w-5 h-5 text-[#1F5A96]" />
                                                    <div>
                                                        <p className="text-sm font-semibold text-[#0B1F3A]">
                                                            {mat.title}
                                                        </p>
                                                        <p className="text-xs uppercase text-slate-400">
                                                            {mat.fileType}
                                                        </p>
                                                    </div>
                                                </div>
                                                <Download className="w-4 h-4 text-[#1F5A96]" />
                                            </a>
                                        ))
                                    )}
                                </div>
                            )}

                            {activeTab === "quiz" && (
                                <div>
                                    {!activeModule?.quiz ? (
                                        <p className="text-sm text-slate-400">
                                            No MCQ quiz has been added to this module.
                                        </p>
                                    ) : quizResult ? (
                                        <div className="space-y-4">
                                            <div
                                                className={`p-4 rounded-xl border ${
                                                    quizResult.passed
                                                        ? "bg-emerald-50 border-emerald-200"
                                                        : "bg-amber-50 border-amber-200"
                                                }`}
                                            >
                                                <div className="flex items-center justify-between">
                                                    <div className="flex items-center gap-2">
                                                        <Award className="w-5 h-5 text-emerald-600" />
                                                        <h3 className="font-bold text-[#0B1F3A]">
                                                            Score: {quizResult.score} / {quizResult.total} ({quizResult.percentage}%)
                                                        </h3>
                                                    </div>
                                                    <div className="flex items-center gap-3">
                                                        {quizResult.passed && nextFlowStep && (
                                                            <button
                                                                onClick={() => goToFlowStep(nextFlowStep)}
                                                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700"
                                                            >
                                                                Continue to Next
                                                                <ChevronRight className="w-3.5 h-3.5" />
                                                            </button>
                                                        )}
                                                        <button
                                                            onClick={() => {
                                                                setQuizResult(null);
                                                                setQuizAnswers({});
                                                            }}
                                                            className="inline-flex items-center gap-1 text-xs font-bold text-[#1F5A96]"
                                                        >
                                                            <RotateCcw className="w-3.5 h-3.5" />
                                                            Retake Quiz
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="space-y-3">
                                                {quizResult.results.map((r, i) => (
                                                    <div
                                                        key={i}
                                                        className="p-4 rounded-xl border border-slate-200 space-y-2"
                                                    >
                                                        <p className="text-sm font-semibold text-[#0B1F3A]">
                                                            {i + 1}. {r.questionText}
                                                        </p>
                                                        <p className="text-xs">
                                                            Your answer:{" "}
                                                            <span
                                                                className={
                                                                    r.isCorrect
                                                                        ? "text-emerald-600 font-bold"
                                                                        : "text-red-600 font-bold"
                                                                }
                                                            >
                                                                {r.options[r.selectedOptionIndex] || "None"}
                                                            </span>
                                                            {!r.isCorrect && (
                                                                <span className="ml-2 text-emerald-700 font-semibold">
                                                                    (Correct: {r.options[r.correctOptionIndex]})
                                                                </span>
                                                            )}
                                                        </p>
                                                        {r.explanation && (
                                                            <p className="text-xs text-slate-500 bg-slate-50 p-2 rounded-lg">
                                                                {r.explanation}
                                                            </p>
                                                        )}
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="space-y-5">
                                            <div className="flex items-center justify-between">
                                                <div>
                                                    <h3 className="font-bold text-[#0B1F3A]">
                                                        {activeModule.quiz.title}
                                                    </h3>
                                                    <p className="text-xs text-[#3B4E66]">
                                                        {activeModule.quiz.questionCount} Questions • Pass:{" "}
                                                        {activeModule.quiz.passingPercentage}%
                                                    </p>
                                                </div>
                                                {activeModule.quiz.latestAttempt && (
                                                    <span className="px-3 py-1 rounded-full bg-blue-50 text-[#1F5A96] text-xs font-bold">
                                                        Last Score: {activeModule.quiz.latestAttempt.percentage}%
                                                    </span>
                                                )}
                                            </div>

                                            {activeModule.quiz.questions.map((q, qIdx) => (
                                                <div
                                                    key={q._id || qIdx}
                                                    className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5"
                                                >
                                                    <p className="text-sm font-semibold text-[#0B1F3A]">
                                                        {qIdx + 1}. {q.questionText}
                                                    </p>
                                                    <div className="space-y-2">
                                                        {q.options.map((opt, optIdx) => (
                                                            <label
                                                                key={optIdx}
                                                                className={`flex items-center gap-2.5 p-2.5 rounded-lg border text-sm cursor-pointer transition-colors ${
                                                                    quizAnswers[qIdx] === optIdx
                                                                        ? "border-[#1F5A96] bg-[#EEF6FF] font-semibold"
                                                                        : "border-slate-200 bg-white hover:bg-slate-50"
                                                                }`}
                                                            >
                                                                <input
                                                                    type="radio"
                                                                    name={`q-${qIdx}`}
                                                                    checked={quizAnswers[qIdx] === optIdx}
                                                                    onChange={() =>
                                                                        setQuizAnswers((prev) => ({
                                                                            ...prev,
                                                                            [qIdx]: optIdx,
                                                                        }))
                                                                    }
                                                                />
                                                                <span>{opt}</span>
                                                            </label>
                                                        ))}
                                                    </div>
                                                </div>
                                            ))}

                                            <button
                                                onClick={handleQuizSubmit}
                                                disabled={submittingQuiz}
                                                className="px-6 py-2.5 rounded-xl bg-[#1F5A96] text-white text-sm font-bold hover:bg-[#164677] disabled:opacity-50"
                                            >
                                                {submittingQuiz ? "Submitting..." : "Submit Module Quiz"}
                                            </button>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Right Column: Curriculum Sidebar */}
                <div className="bg-white rounded-2xl border border-[#CBE0F7] overflow-hidden shadow-sm">
                    <div className="px-5 py-4 border-b border-slate-100 bg-[#F8FBFF]">
                        <h3 className="font-bold text-[#0B1F3A]">Course Curriculum</h3>
                        <p className="text-xs text-[#3B4E66] mt-0.5">{modules.length} Modules</p>
                    </div>

                    <div className="divide-y divide-slate-100 max-h-[75vh] overflow-y-auto">
                        {modules.map((mod, mIdx) => {
                            const isOpen = Boolean(expandedModules[mod._id]);
                            return (
                                <div key={mod._id}>
                                    <button
                                        onClick={() =>
                                            setExpandedModules((prev) => ({
                                                ...prev,
                                                [mod._id]: !prev[mod._id],
                                            }))
                                        }
                                        className="w-full px-5 py-3.5 flex items-center justify-between text-left hover:bg-slate-50"
                                    >
                                        <div className="flex items-center gap-2.5">
                                            {mod.isLocked ? (
                                                <Lock className="w-4 h-4 text-slate-400 shrink-0" />
                                            ) : mod.isCompleted ? (
                                                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                                            ) : (
                                                <span className="w-5 h-5 rounded-full bg-[#EEF6FF] text-[#1F5A96] text-xs font-bold flex items-center justify-center shrink-0">
                                                    {mIdx + 1}
                                                </span>
                                            )}
                                            <div>
                                                <p className="text-sm font-bold text-[#0B1F3A]">{mod.title}</p>
                                                <p className="text-[11px] text-[#3B4E66]">
                                                    {mod.lessonCount || 0} classes
                                                    {mod.quiz ? " • 1 quiz" : ""}
                                                </p>
                                            </div>
                                        </div>
                                        {isOpen ? (
                                            <ChevronUp className="w-4 h-4 text-slate-400" />
                                        ) : (
                                            <ChevronDown className="w-4 h-4 text-slate-400" />
                                        )}
                                    </button>

                                    {isOpen && (
                                        <div className="bg-slate-50/70 px-3 pb-3 space-y-1.5">
                                            {mod.isLocked ? (
                                                <p className="text-xs text-slate-500 px-3 py-2">
                                                    Complete the previous module and pass its quiz to unlock.
                                                </p>
                                            ) : (
                                                <>
                                                    {(mod.lessons || []).map((lesson) => {
                                                        const isActive = activeLesson?._id === lesson._id && activeTab !== "quiz";
                                                        return (
                                                            <button
                                                                key={lesson._id}
                                                                onClick={() => handleSelectLesson(mod, lesson)}
                                                                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-left text-xs transition-colors ${
                                                                    isActive
                                                                        ? "bg-[#1F5A96] text-white font-semibold"
                                                                        : "hover:bg-white text-[#0B1F3A]"
                                                                }`}
                                                            >
                                                                <div className="flex items-center gap-2 min-w-0">
                                                                    {lesson.completed ? (
                                                                        <CheckCircle2
                                                                            className={`w-4 h-4 shrink-0 ${
                                                                                isActive ? "text-white" : "text-emerald-500"
                                                                            }`}
                                                                        />
                                                                    ) : lesson.lessonType === "text" ? (
                                                                        <FileText className="w-4 h-4 shrink-0 opacity-75" />
                                                                    ) : (
                                                                        <PlayCircle className="w-4 h-4 shrink-0 opacity-75" />
                                                                    )}
                                                                    <span className="truncate">{lesson.title}</span>
                                                                </div>
                                                                {lesson.durationSeconds > 0 && (
                                                                    <span className="ml-2 text-[11px] opacity-75 shrink-0">
                                                                        {formatDuration(lesson.durationSeconds)}
                                                                    </span>
                                                                )}
                                                            </button>
                                                        );
                                                    })}

                                                    {mod.quiz && (
                                                        <button
                                                            onClick={() => handleOpenModuleQuiz(mod)}
                                                            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-left text-xs transition-colors ${
                                                                activeModuleId === mod._id && activeTab === "quiz"
                                                                    ? "bg-purple-600 text-white font-semibold"
                                                                    : "bg-purple-50 text-purple-800 hover:bg-purple-100"
                                                            }`}
                                                        >
                                                            <div className="flex items-center gap-2">
                                                                <HelpCircle className="w-4 h-4 shrink-0" />
                                                                <span>Module MCQ Quiz ({mod.quiz.questionCount} Qs)</span>
                                                            </div>
                                                            {mod.quiz.latestAttempt && (
                                                                <span className="text-[11px] font-bold">
                                                                    {mod.quiz.latestAttempt.percentage}%
                                                                </span>
                                                            )}
                                                        </button>
                                                    )}

                                                    {/* Nested Sub-Modules */}
                                                    {(mod.subModules || []).map((sub, sIdx) => {
                                                        const isSubOpen = expandedModules[sub._id] !== false;
                                                        return (
                                                            <div
                                                                key={sub._id}
                                                                className="ml-2 pl-2.5 border-l-2 border-[#CBE0F7] space-y-1 pt-1"
                                                            >
                                                                <button
                                                                    onClick={() =>
                                                                        setExpandedModules((prev) => ({
                                                                            ...prev,
                                                                            [sub._id]: !isSubOpen,
                                                                        }))
                                                                    }
                                                                    className="w-full flex items-center justify-between px-2 py-1.5 text-left text-xs font-bold text-[#1F5A96] hover:bg-white rounded-lg"
                                                                >
                                                                    <span className="flex items-center gap-1.5 truncate">
                                                                        {sub.isLocked ? (
                                                                            <Lock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                                                        ) : sub.isCompleted ? (
                                                                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                                                                        ) : (
                                                                            <span>{mIdx + 1}.{sIdx + 1}</span>
                                                                        )}
                                                                        <span className="truncate">{sub.title}</span>
                                                                    </span>
                                                                    {isSubOpen ? (
                                                                        <ChevronUp className="w-3.5 h-3.5 shrink-0" />
                                                                    ) : (
                                                                        <ChevronDown className="w-3.5 h-3.5 shrink-0" />
                                                                    )}
                                                                </button>

                                                                {isSubOpen && !sub.isLocked && (
                                                                    <div className="space-y-1">
                                                                        {(sub.lessons || []).map((lesson) => {
                                                                            const isActive =
                                                                                activeLesson?._id === lesson._id &&
                                                                                activeTab !== "quiz";
                                                                            return (
                                                                                <button
                                                                                    key={lesson._id}
                                                                                    onClick={() =>
                                                                                        handleSelectLesson(sub, lesson)
                                                                                    }
                                                                                    className={`w-full flex items-center justify-between px-2.5 py-2 rounded-xl text-left text-xs transition-colors ${
                                                                                        isActive
                                                                                            ? "bg-[#1F5A96] text-white font-semibold"
                                                                                            : "hover:bg-white text-[#0B1F3A]"
                                                                                    }`}
                                                                                >
                                                                                    <div className="flex items-center gap-2 min-w-0">
                                                                                        {lesson.completed ? (
                                                                                            <CheckCircle2
                                                                                                className={`w-3.5 h-3.5 shrink-0 ${
                                                                                                    isActive
                                                                                                        ? "text-white"
                                                                                                        : "text-emerald-500"
                                                                                                }`}
                                                                                            />
                                                                                        ) : lesson.lessonType === "text" ? (
                                                                                            <FileText className="w-3.5 h-3.5 shrink-0 opacity-75" />
                                                                                        ) : (
                                                                                            <PlayCircle className="w-3.5 h-3.5 shrink-0 opacity-75" />
                                                                                        )}
                                                                                        <span className="truncate">
                                                                                            {lesson.title}
                                                                                        </span>
                                                                                    </div>
                                                                                    {lesson.durationSeconds > 0 && (
                                                                                        <span className="ml-2 text-[11px] opacity-75 shrink-0">
                                                                                            {formatDuration(
                                                                                                lesson.durationSeconds
                                                                                            )}
                                                                                        </span>
                                                                                    )}
                                                                                </button>
                                                                            );
                                                                        })}

                                                                        {sub.quiz && (
                                                                            <button
                                                                                onClick={() => handleOpenModuleQuiz(sub)}
                                                                                className={`w-full flex items-center justify-between px-2.5 py-2 rounded-xl text-left text-xs transition-colors ${
                                                                                    activeModuleId === sub._id &&
                                                                                    activeTab === "quiz"
                                                                                        ? "bg-purple-600 text-white font-semibold"
                                                                                        : "bg-purple-50 text-purple-800 hover:bg-purple-100"
                                                                                }`}
                                                                            >
                                                                                <div className="flex items-center gap-1.5">
                                                                                    <HelpCircle className="w-3.5 h-3.5 shrink-0" />
                                                                                    <span>
                                                                                        Quiz ({sub.quiz.questionCount} Qs)
                                                                                    </span>
                                                                                </div>
                                                                                {sub.quiz.latestAttempt && (
                                                                                    <span className="text-[11px] font-bold">
                                                                                        {sub.quiz.latestAttempt.percentage}%
                                                                                    </span>
                                                                                )}
                                                                            </button>
                                                                        )}
                                                                    </div>
                                                                )}
                                                            </div>
                                                        );
                                                    })}
                                                </>
                                            )}
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CoursePlayer;
