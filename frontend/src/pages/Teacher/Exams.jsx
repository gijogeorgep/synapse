import { useState, useEffect, useRef, useMemo } from "react";
import toast from "react-hot-toast";
import {
    GraduationCap,
    PlusCircle,
    FileText,
    Trash2,
    Edit2,
    ChevronLeft,
    Clock,
    Plus,
    CheckCircle2,
    AlertCircle,
    X,
    Eye,
    RotateCcw,
    ChevronRight,
    Search,
    Loader2,
    Users,
    Calendar,
    ArrowRight,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { getExamsBySpecificClassroom, createBulkExam, updateBulkExam, deleteExam, getExamDetails, getTeacherClassrooms, resetStudentResult } from "../../api/services";
import FormattedText from "../../components/Shared/FormattedText";
import MathToolbar from "../../components/Shared/MathToolbar";
import CustomSelect from "../../components/Shared/CustomSelect";
import Pagination from "../../components/Shared/Pagination";
import { normalizeMathText, handleMathPaste, insertMathSnippet } from "../../utils/mathText";

const Exams = () => {
    const { user } = useAuth();
    const [view, setView] = useState("selection"); // 'selection' or 'classroom'
    const [selectedClassroom, setSelectedClassroom] = useState(null);
    const [exams, setExams] = useState([]);
    const [classrooms, setClassrooms] = useState([]);
    const [loadingClassrooms, setLoadingClassrooms] = useState(true);
    const [loading, setLoading] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [examsPage, setExamsPage] = useState(1);
    const [resultsPage, setResultsPage] = useState(1);
    const EXAMS_PER_PAGE = 9;
    const RESULTS_PER_PAGE = 10;
    const [confirmAction, setConfirmAction] = useState(null);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [editingExamId, setEditingExamId] = useState(null);
    const [showDetailsModal, setShowDetailsModal] = useState(false);
    const [detailsTab, setDetailsTab] = useState("questions"); // 'questions' | 'results'
    const [selectedExamDetails, setSelectedExamDetails] = useState(null);
    const [loadingDetails, setLoadingDetails] = useState(false);
    const [isAnswersModalOpen, setIsAnswersModalOpen] = useState(false);
    const [selectedResult, setSelectedResult] = useState(null);
    const activeFieldRef = useRef({});

    const handleToolbarInsert = (qIndex, snippet, cursorOffset) => {
        const active = activeFieldRef.current[qIndex];
        if (active && active.el) {
            insertMathSnippet(active.el, active.getValue(), snippet, cursorOffset, active.setValue);
        } else {
            const q = formData.questions[qIndex];
            insertMathSnippet(null, q?.questionText || "", snippet, cursorOffset, (val) =>
                handleQuestionUpdate(qIndex, "questionText", val)
            );
        }
    };

    // Form State
    const [formData, setFormData] = useState({
        title: "",
        subject: "",
        description: "",
        duration: 30,
        date: "",
        examType: "subject-wise",
        totalMarks: 20,
        totalQuestions: 20,
        marksPerQuestion: 1,
        hasNegativeMarking: false,
        negativeMarks: 0,
        showAnswerKey: true,
        questions: [
            { questionText: "", options: ["", "", "", ""], correctAnswer: 0 },
        ],
    });

    const openCreateModal = () => {
        setIsEditing(false);
        setEditingExamId(null);
        const firstSubject = selectedClassroom?.subjects?.[0] || "";
        setFormData({
            title: "",
            subject: firstSubject,
            description: "",
            duration: 30,
            date: "",
            examType: "subject-wise",
            totalMarks: 20,
            totalQuestions: 20,
            marksPerQuestion: 1,
            hasNegativeMarking: false,
            negativeMarks: 0,
            showAnswerKey: true,
            questions: [
                { questionText: "", options: ["", "", "", ""], correctAnswer: 0 },
            ],
        });
        setShowCreateModal(true);
    };

    // Fetch teacher classrooms on mount
    useEffect(() => {
        const fetchClassrooms = async () => {
            try {
                setLoadingClassrooms(true);
                const data = await getTeacherClassrooms();
                setClassrooms(Array.isArray(data) ? data : []);
            } catch (error) {
                console.error("Error fetching classrooms:", error);
                toast.error("Failed to load classrooms.");
            } finally {
                setLoadingClassrooms(false);
            }
        };
        fetchClassrooms();
    }, []);

    useEffect(() => {
        const onKeyDown = (e) => {
            if (e.key !== "Escape") return;
            if (confirmAction) setConfirmAction(null);
            else if (isAnswersModalOpen) setIsAnswersModalOpen(false);
            else if (showDetailsModal) {
                setShowDetailsModal(false);
                setSelectedExamDetails(null);
                setDetailsTab("questions");
            } else if (showCreateModal) setShowCreateModal(false);
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [confirmAction, isAnswersModalOpen, showDetailsModal, showCreateModal]);

    const filteredExams = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        return exams.filter((exam) => {
            const matchesQuery =
                !q ||
                exam.title?.toLowerCase().includes(q) ||
                exam.subject?.toLowerCase().includes(q);
            const matchesStatus =
                statusFilter === "all" ||
                (statusFilter === "active" && exam.isActive) ||
                (statusFilter === "archived" && !exam.isActive);
            return matchesQuery && matchesStatus;
        });
    }, [exams, searchQuery, statusFilter]);

    useEffect(() => {
        setExamsPage(1);
    }, [searchQuery, statusFilter, selectedClassroom?._id]);

    const paginatedExams = useMemo(() => {
        const start = (examsPage - 1) * EXAMS_PER_PAGE;
        return filteredExams.slice(start, start + EXAMS_PER_PAGE);
    }, [filteredExams, examsPage]);

    const sortedResults = useMemo(() => {
        return [...(selectedExamDetails?.results || [])].sort((a, b) => {
            if (b.score !== a.score) return b.score - a.score;
            return a.timeTaken - b.timeTaken;
        });
    }, [selectedExamDetails?.results]);

    const paginatedResults = useMemo(() => {
        const start = (resultsPage - 1) * RESULTS_PER_PAGE;
        return sortedResults.slice(start, start + RESULTS_PER_PAGE);
    }, [sortedResults, resultsPage]);

    const fetchExams = async (classroomId) => {
        setLoading(true);
        try {
            const data = await getExamsBySpecificClassroom(classroomId);
            setExams(Array.isArray(data) ? data : []);
        } catch (error) {
            console.error("Error fetching exams:", error);
            toast.error("Failed to load exams for this classroom.");
        } finally {
            setLoading(false);
        }
    };

    const handleSelectClassroom = (classroom) => {
        setSelectedClassroom(classroom);
        fetchExams(classroom._id);
        setView("classroom");
    };

    const handleBack = () => {
        setView("selection");
        setSelectedClassroom(null);
        setExams([]);
    };

    const handleAddQuestion = () => {
        setFormData({
            ...formData,
            questions: [
                ...formData.questions,
                { questionText: "", options: ["", "", "", ""], correctAnswer: 0 },
            ],
        });
    };

    const handleRemoveQuestion = (index) => {
        const newQuestions = formData.questions.filter((_, i) => i !== index);
        setFormData({ ...formData, questions: newQuestions });
    };

    const handleQuestionUpdate = (index, field, value) => {
        const newQuestions = [...formData.questions];
        newQuestions[index][field] =
            field === "questionText" || field === "explanation"
                ? normalizeMathText(value)
                : value;
        setFormData({ ...formData, questions: newQuestions });
    };

    const handleOptionUpdate = (qIndex, oIndex, value) => {
        const newQuestions = [...formData.questions];
        newQuestions[qIndex].options[oIndex] = normalizeMathText(value);
        setFormData({ ...formData, questions: newQuestions });
    };

    const handleEditExam = async (exam) => {
        setIsEditing(true);
        setEditingExamId(exam._id);
        try {
            const details = await getExamDetails(exam._id);
            setFormData({
                title: details.title || exam.title || "",
                subject: details.subject || exam.subject || "",
                description: details.description || exam.description || "",
                duration: details.duration || exam.duration || 30,
                date: details.date ? new Date(details.date).toISOString().slice(0, 16) : "",
                examType: details.examType || "subject-wise",
                totalMarks: details.totalMarks || 20,
                totalQuestions: details.totalQuestions || details.questions?.length || 20,
                marksPerQuestion: details.marksPerQuestion || 1,
                hasNegativeMarking: (details.negativeMarks || 0) > 0,
                negativeMarks: details.negativeMarks || 0,
                showAnswerKey: details.showAnswerKey !== undefined ? details.showAnswerKey : true,
                questions: Array.isArray(details.questions) && details.questions.length > 0
                    ? details.questions.map(q => ({
                        questionText: q.questionText || "",
                        options: Array.isArray(q.options) && q.options.length === 4 ? q.options : ["", "", "", ""],
                        correctAnswer: q.correctAnswer || 0,
                    }))
                    : [{ questionText: "", options: ["", "", "", ""], correctAnswer: 0 }],
            });
            setShowCreateModal(true);
        } catch (error) {
            toast.error("Could not load exam details for editing.");
        }
    };

    const handleCreateExam = async (e) => {
        e.preventDefault();

        // Validate question count
        const expected = parseInt(formData.totalQuestions);
        if (formData.questions.length !== expected) {
            toast.error(`You set ${expected} total questions but added ${formData.questions.length}. Please match the count.`);
            return;
        }

        // Validate score feasibility
        const maxScore = expected * parseFloat(formData.marksPerQuestion);
        if (maxScore < parseFloat(formData.totalMarks)) {
            toast.error(`Invalid config: ${expected} Qs × ${formData.marksPerQuestion} = ${maxScore} max score, but Total Marks is ${formData.totalMarks}.`);
            return;
        }

        try {
            setIsSubmitting(true);
            if (isEditing && editingExamId) {
                await updateBulkExam(editingExamId, {
                    ...formData,
                    negativeMarks: formData.hasNegativeMarking ? formData.negativeMarks : 0,
                });
                setShowCreateModal(false);
                setIsEditing(false);
                setEditingExamId(null);
                fetchExams(selectedClassroom._id);
                toast.success("Exam updated successfully!");
            } else {
                await createBulkExam({
                    ...formData,
                    status: "published",
                    subject: formData.subject || selectedClassroom?.subjects?.[0] || "General",
                    classLevel: selectedClassroom?.className || "10",
                    classroom: selectedClassroom?._id,
                    negativeMarks: formData.hasNegativeMarking ? formData.negativeMarks : 0,
                });
                setShowCreateModal(false);
                fetchExams(selectedClassroom._id);
                toast.success("Exam created and published!");
            }
        } catch (error) {
            toast.error(error.message || "Failed to save exam");
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleViewDetails = async (examId) => {
        setLoadingDetails(true);
        setResultsPage(1);
        setShowDetailsModal(true);
        try {
            const data = await getExamDetails(examId);
            setSelectedExamDetails(data);
        } catch (error) {
            console.error("Error fetching exam details:", error);
            toast.error("Could not load exam details.");
            setShowDetailsModal(false);
        } finally {
            setLoadingDetails(false);
        }
    };

    const handleDeleteExam = (examId) => {
        setConfirmAction({
            title: "Delete Exam",
            message: "Are you sure you want to delete this exam? This action cannot be undone.",
            confirmLabel: "Delete Exam",
            onConfirm: async () => {
                try {
                    await deleteExam(examId);
                    fetchExams(selectedClassroom._id);
                    toast.success("Exam deleted successfully");
                } catch (error) {
                    toast.error("Error deleting exam: " + (error.message || error));
                }
            },
        });
    };

    const openAnswersModal = (result) => {
        setSelectedResult(result);
        setIsAnswersModalOpen(true);
    };

    const handleResetStudentResult = (examId, studentId, studentName) => {
        setConfirmAction({
            title: "Reset Student Submission",
            message: `Allow ${studentName || "this student"} to re-appear for this exam? This clears their previous score and submission.`,
            confirmLabel: "Reset Submission",
            onConfirm: async () => {
                try {
                    await resetStudentResult(examId, studentId);
                    toast.success(`Exam submission reset for ${studentName || "student"}.`);
                    const updated = await getExamDetails(examId);
                    setSelectedExamDetails(updated);
                } catch (error) {
                    console.error("Error resetting student result:", error);
                    toast.error("Failed to reset student result: " + (error.message || error));
                }
            },
        });
    };

    if (view === "selection") {
        return (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-6 duration-700">
                <header>
                    <div className="flex items-center space-x-2 text-[#1F5A96] font-bold tracking-wide uppercase text-xs mb-2">
                        <FileText className="w-4 h-4" />
                        <span>Exam Management</span>
                    </div>
                    <h1 className="text-4xl font-extrabold text-[#0B1F3A] tracking-tight">
                        Select a <span className="text-logo-gradient">Classroom</span>
                    </h1>
                    <p className="text-[#3B4E66] mt-2 text-lg">
                        Choose a subject to manage or create exams for your students.
                    </p>
                </header>

                {loadingClassrooms ? (
                    <div className="flex items-center justify-center py-20">
                        <Loader2 className="w-8 h-8 animate-spin text-[#1F5A96]" />
                        <span className="ml-3 text-sm font-medium text-[#3B4E66]">Loading your classrooms...</span>
                    </div>
                ) : classrooms.length === 0 ? (
                    <div className="glass-panel rounded-3xl border-dashed border-[#CBE0F7] p-14 text-center">
                        <GraduationCap className="w-12 h-12 text-[#3D6898] mx-auto mb-3 opacity-60" />
                        <h3 className="text-xl font-bold text-[#0B1F3A]">No Classrooms Assigned</h3>
                        <p className="text-[#3B4E66] mt-1 text-sm">You will be able to manage exams once you are assigned to a classroom.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {classrooms.map((cls) => (
                            <button
                                key={cls._id}
                                type="button"
                                onClick={() => handleSelectClassroom(cls)}
                                className="group glass-panel rounded-3xl border-[#DCE7F5] bg-white/85 hover:bg-white hover:shadow-xl hover:shadow-[#1F5A96]/10 hover:-translate-y-1 hover:border-[#3495E6]/50 transition-all duration-300 overflow-hidden text-left flex flex-col"
                            >
                                <div
                                    className="p-6 relative overflow-hidden"
                                    style={{ background: cls.themeColor || "linear-gradient(135deg, #0D356E 0%, #1F5A96 55%, #3495E6 100%)" }}
                                >
                                    <div className="absolute top-0 right-0 -mr-8 -mt-8 w-28 h-28 bg-white/10 rounded-full blur-2xl" />
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="w-11 h-11 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center text-white shrink-0">
                                            <GraduationCap className="w-6 h-6" />
                                        </div>
                                        <span className="px-2.5 py-1 rounded-lg bg-white/20 backdrop-blur-md text-white text-[10px] font-extrabold uppercase tracking-wider">
                                            Class {cls.className}
                                        </span>
                                    </div>
                                    <h3 className="text-xl font-bold text-white mt-4 line-clamp-1">{cls.name}</h3>
                                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                                        {cls.subjects?.slice(0, 3).map((sub) => (
                                            <span key={sub} className="bg-white/20 backdrop-blur-md text-white px-2 py-0.5 rounded text-[10px] font-bold tracking-wide uppercase">
                                                {sub}
                                            </span>
                                        ))}
                                        {cls.subjects?.length > 3 && (
                                            <span className="bg-white/25 text-white px-2 py-0.5 rounded text-[10px] font-bold">
                                                +{cls.subjects.length - 3}
                                            </span>
                                        )}
                                    </div>
                                </div>

                                <div className="p-5 flex items-center justify-between bg-[#F8FBFF] border-t border-[#DCE7F5] mt-auto">
                                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#3B4E66]">
                                        <Users className="w-3.5 h-3.5 text-[#1F5A96]" />
                                        {cls.students?.length || 0} students
                                    </span>
                                    <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#1F5A96] group-hover:translate-x-1 transition-transform">
                                        Manage Exams
                                        <ArrowRight className="w-3.5 h-3.5" />
                                    </span>
                                </div>
                            </button>
                        ))}
                    </div>
                )}
            </div>
        );
    }

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-6 duration-700">
            <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                    <button
                        onClick={handleBack}
                        className="flex items-center text-[#3B4E66] hover:text-[#1F5A96] font-semibold mb-4 transition-colors"
                    >
                        <ChevronLeft className="w-4 h-4 mr-1" />
                        Back to Selection
                    </button>
                    <div className="flex items-center space-x-2 text-[#1F5A96] font-bold tracking-wide uppercase text-xs mb-2">
                        <GraduationCap className="w-4 h-4" />
                        <span>{selectedClassroom?.name} - Class {selectedClassroom?.className}</span>
                    </div>
                    <h1 className="text-4xl font-extrabold text-[#0B1F3A] tracking-tight">
                        Manage <span className="text-logo-gradient">Exams</span>
                    </h1>
                </div>

                <button
                    onClick={openCreateModal}
                    className="btn-primary-blue flex items-center space-x-2 px-6 py-3 rounded-full font-bold"
                >
                    <PlusCircle className="w-5 h-5" />
                    <span>Create Exam</span>
                </button>
            </header>

            {loading ? (
                <div className="flex justify-center py-20">
                    <div className="w-10 h-10 border-4 border-[#1F5A96] border-t-transparent rounded-full animate-spin"></div>
                </div>
            ) : exams.length === 0 ? (
                <div className="glass-panel rounded-3xl border-[#DCE7F5] p-16 text-center">
                    <div className="w-20 h-20 bg-[#EEF6FF] rounded-full flex items-center justify-center mx-auto mb-6">
                        <FileText className="w-10 h-10 text-[#3D6898]" />
                    </div>
                    <h3 className="text-2xl font-bold text-[#0B1F3A]">No exams yet</h3>
                    <p className="text-[#3B4E66] mt-2 max-w-sm mx-auto">
                        Create your first exam for this classroom to start evaluating your students.
                    </p>
                    <button
                        type="button"
                        onClick={openCreateModal}
                        className="mt-6 btn-primary-blue inline-flex items-center space-x-2 px-6 py-3 rounded-full font-bold text-sm"
                    >
                        <PlusCircle className="w-4 h-4" />
                        <span>Create Exam</span>
                    </button>
                </div>
            ) : (
                <div className="space-y-6">
                    <div className="glass-panel p-4 rounded-2xl border-[#DCE7F5] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                        <div className="relative flex-1">
                            <Search className="w-4 h-4 text-[#3D6898] absolute left-4 top-1/2 -translate-y-1/2" />
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Search exams by title or subject..."
                                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/80 border border-[#DCE7F5] text-sm text-[#0B1F3A] placeholder-[#3D6898]/70 focus:outline-none focus:border-[#1F5A96]"
                            />
                        </div>
                        <div className="flex items-center gap-1.5 bg-[#EEF6FF] p-1 rounded-xl border border-[#CBE0F7]">
                            {[
                                { id: "all", label: `All (${exams.length})` },
                                { id: "active", label: "Active" },
                                { id: "archived", label: "Archived" },
                            ].map((tab) => (
                                <button
                                    key={tab.id}
                                    type="button"
                                    onClick={() => setStatusFilter(tab.id)}
                                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${statusFilter === tab.id
                                        ? "bg-white text-[#1F5A96] shadow-sm"
                                        : "text-[#3B4E66] hover:text-[#0B1F3A]"
                                        }`}
                                >
                                    {tab.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    {filteredExams.length === 0 ? (
                        <div className="glass-panel rounded-3xl border-[#DCE7F5] p-12 text-center">
                            <p className="text-[#0B1F3A] font-bold">No exams match your filter</p>
                            <button
                                type="button"
                                onClick={() => { setSearchQuery(""); setStatusFilter("all"); }}
                                className="mt-3 text-xs font-bold text-[#1F5A96] hover:underline"
                            >
                                Clear filters
                            </button>
                        </div>
                    ) : (
                        <>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {paginatedExams.map((exam) => {
                                const qCount = exam.questions?.length || exam.totalQuestions || 0;
                                const marksCount = exam.totalMarks || qCount;
                                const formattedDate = exam.date
                                    ? new Date(exam.date).toLocaleDateString("en-IN", { day: "numeric", month: "short" })
                                    : null;

                                return (
                                    <div
                                        key={exam._id}
                                        className="group glass-panel rounded-3xl border-[#DCE7F5] bg-white/85 hover:bg-white hover:shadow-xl hover:shadow-[#1F5A96]/10 hover:-translate-y-1 hover:border-[#3495E6]/50 transition-all duration-300 overflow-hidden flex flex-col"
                                    >
                                        {/* Top status accent strip */}
                                        <div
                                            className={`h-1.5 w-full ${exam.isActive
                                                ? "bg-gradient-to-r from-[#0D356E] via-[#1F5A96] to-[#3495E6]"
                                                : "bg-slate-300"
                                                }`}
                                        />

                                        <div className="p-6 flex-1 flex flex-col">
                                            {/* Header row */}
                                            <div className="flex items-start justify-between gap-2 mb-4">
                                                <div className="flex items-center gap-2.5 min-w-0">
                                                    <div className="w-11 h-11 rounded-2xl bg-[#EEF6FF] border border-[#CBE0F7] text-[#1F5A96] flex items-center justify-center shrink-0">
                                                        <FileText className="w-5 h-5" />
                                                    </div>
                                                    <div className="flex flex-wrap items-center gap-1.5">
                                                        <span
                                                            className={`px-2.5 py-1 rounded-lg text-[10px] font-extrabold uppercase tracking-wider ${exam.isActive
                                                                ? "bg-emerald-50 text-emerald-700 border border-emerald-200/60"
                                                                : "bg-slate-100 text-slate-500 border border-slate-200/60"
                                                                }`}
                                                        >
                                                            {exam.isActive ? "Active" : "Archived"}
                                                        </span>
                                                        <span className="px-2.5 py-1 rounded-lg text-[10px] font-extrabold uppercase tracking-wider bg-[#EEF6FF] text-[#1F5A96] border border-[#CBE0F7] truncate max-w-[120px]">
                                                            {exam.subject || "General"}
                                                        </span>
                                                    </div>
                                                </div>

                                                <div className="flex items-center gap-1 shrink-0">
                                                    <button
                                                        type="button"
                                                        onClick={() => handleEditExam(exam)}
                                                        className="w-8 h-8 rounded-xl text-[#3D6898] hover:text-[#1F5A96] hover:bg-[#EEF6FF] transition-all flex items-center justify-center"
                                                        title="Edit Exam"
                                                        aria-label={`Edit ${exam.title}`}
                                                    >
                                                        <Edit2 className="w-4 h-4" />
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => handleDeleteExam(exam._id)}
                                                        className="w-8 h-8 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-all flex items-center justify-center"
                                                        title="Delete Exam"
                                                        aria-label={`Delete ${exam.title}`}
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                </div>
                                            </div>

                                            {/* Title & Description */}
                                            <button
                                                type="button"
                                                onClick={() => handleViewDetails(exam._id)}
                                                title={exam.title}
                                                className="text-left group/title"
                                            >
                                                <h3 className="text-base font-bold text-[#0B1F3A] group-hover/title:text-[#1F5A96] transition-colors line-clamp-2 leading-snug min-h-[2.75rem]">
                                                    {exam.title}
                                                </h3>
                                            </button>
                                            <p className="text-xs text-[#3B4E66] line-clamp-2 mt-1.5 min-h-[2rem]">
                                                {exam.description || "No instructions provided for this exam."}
                                            </p>

                                            {/* Metadata chips */}
                                            <div className="mt-auto pt-5 flex flex-wrap items-center gap-2 text-xs font-semibold text-[#3B4E66]">
                                                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-[#F5F9FF] border border-[#DCE7F5]">
                                                    <Clock className="w-3.5 h-3.5 text-[#1F5A96]" />
                                                    {exam.duration} mins
                                                </span>
                                                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-slate-50 border border-slate-100">
                                                    {qCount} Qs • {marksCount} Marks
                                                </span>
                                                {formattedDate && (
                                                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-slate-50 border border-slate-100">
                                                        <Calendar className="w-3.5 h-3.5 text-[#3D6898]" />
                                                        {formattedDate}
                                                    </span>
                                                )}
                                            </div>
                                        </div>

                                        {/* Action Footer */}
                                        <div className="px-5 py-3.5 bg-[#F8FBFF] border-t border-[#DCE7F5] flex items-center gap-2.5">
                                            <button
                                                type="button"
                                                onClick={() => handleViewDetails(exam._id)}
                                                className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#EEF6FF] border border-[#CBE0F7] text-[#1F5A96] hover:bg-[#1F5A96] hover:text-white hover:border-[#1F5A96] text-xs font-bold transition-all"
                                            >
                                                <Eye className="w-3.5 h-3.5" />
                                                <span>View Details & Results</span>
                                            </button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                        <Pagination
                            currentPage={examsPage}
                            totalItems={filteredExams.length}
                            itemsPerPage={EXAMS_PER_PAGE}
                            onPageChange={(page) => {
                                setExamsPage(page);
                                window.scrollTo({ top: 0, behavior: "smooth" });
                            }}
                            itemLabel="exams"
                        />
                        </>
                    )}
                </div>
            )}

            {/* Create / Edit Exam Modal */}
            {showCreateModal && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300"
                    onClick={() => setShowCreateModal(false)}
                >
                    <div
                        className="bg-white w-full max-w-4xl max-h-[90vh] rounded-3xl shadow-2xl overflow-hidden flex flex-col animate-in zoom-in-95 duration-300"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/60">
                            <div>
                                <h2 className="text-lg font-bold text-slate-900">{isEditing ? "Edit Exam" : "Create New Exam"}</h2>
                                <p className="text-slate-500 text-xs">{selectedClassroom?.name} • Class {selectedClassroom?.className}</p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setShowCreateModal(false)}
                                className="p-2 hover:bg-white rounded-full transition-colors"
                            >
                                <X className="w-5 h-5 text-slate-400" />
                            </button>
                        </div>

                        <form id="exam-form" onSubmit={handleCreateExam} className="overflow-y-auto p-6 flex-1 space-y-6">
                            {/* Basic Details */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2 col-span-1 md:col-span-1">
                                    <label className="text-sm font-bold text-slate-700">Exam Title</label>
                                    <input
                                        type="text"
                                        required
                                        className="w-full px-5 py-3 rounded-2xl border border-slate-100 bg-slate-50 focus:bg-white focus:ring-4 focus:ring-cyan-50 focus:border-cyan-200 outline-none transition-all"
                                        placeholder="Half Yearly Exam"
                                        value={formData.title}
                                        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-2 col-span-1 md:col-span-1">
                                    <label className="text-sm font-bold text-slate-700">Date & Time</label>
                                    <input
                                        type="datetime-local"
                                        required
                                        className="w-full px-5 py-3 rounded-2xl border border-slate-100 bg-slate-50 focus:bg-white focus:ring-4 focus:ring-cyan-50 focus:border-cyan-200 outline-none transition-all"
                                        value={formData.date || ""}
                                        onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-2 col-span-1 md:col-span-1">
                                    <label className="text-sm font-bold text-slate-700">Duration (Mins)</label>
                                    <input
                                        type="number"
                                        required
                                        className="w-full px-5 py-3 rounded-2xl border border-slate-100 bg-slate-50 focus:bg-white focus:ring-4 focus:ring-cyan-50 focus:border-cyan-200 outline-none transition-all"
                                        value={formData.duration}
                                        onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-2 col-span-1 md:col-span-1">
                                    <label className="text-sm font-bold text-slate-700">Subject</label>
                                    {Array.isArray(selectedClassroom?.subjects) && selectedClassroom.subjects.length > 0 ? (
                                        <div className="relative">
                                            <input
                                                type="text"
                                                required
                                                value={formData.subject}
                                                onChange={() => { }}
                                                className="sr-only"
                                                tabIndex={-1}
                                                aria-hidden="true"
                                            />
                                            <CustomSelect
                                                value={formData.subject}
                                                onChange={(val) => setFormData({ ...formData, subject: val })}
                                                placeholder="Select subject"
                                                options={selectedClassroom.subjects}
                                                buttonClassName="px-5 py-3"
                                            />
                                        </div>
                                    ) : (
                                        <input
                                            type="text"
                                            required
                                            className="w-full px-5 py-3 rounded-2xl border border-slate-100 bg-slate-50 focus:bg-white focus:ring-4 focus:ring-cyan-50 focus:border-cyan-200 outline-none transition-all"
                                            placeholder="e.g. Mathematics"
                                            value={formData.subject}
                                            onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                                        />
                                    )}
                                </div>
                                <div className="col-span-1 md:col-span-2 space-y-2">
                                    <label className="text-sm font-bold text-slate-700">Description</label>
                                    <textarea
                                        className="w-full px-5 py-3 rounded-2xl border border-slate-100 bg-slate-50 focus:bg-white focus:ring-4 focus:ring-cyan-50 focus:border-cyan-200 outline-none transition-all h-24 resize-none"
                                        placeholder="Enter instructions for students..."
                                        value={formData.description}
                                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                    />
                                </div>
                            </div>

                            <hr className="border-slate-100" />

                            {/* Marking Config */}
                            <div>
                                <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wider mb-3">Marking Configuration</h3>
                                <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                                    <div className="space-y-1.5">
                                        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Questions</label>
                                        <input
                                            type="number" min="1" required
                                            className="w-full px-4 py-2.5 rounded-xl border border-slate-100 bg-slate-50 focus:ring-4 focus:ring-cyan-50 focus:border-cyan-200 outline-none transition-all text-sm"
                                            placeholder="e.g. 20"
                                            value={formData.totalQuestions}
                                            onChange={(e) => setFormData({ ...formData, totalQuestions: e.target.value })}
                                        />
                                    </div>
                                    <div className="space-y-1.5">
                                        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Marks</label>
                                        <input
                                            type="number" min="1" required
                                            className="w-full px-4 py-2.5 rounded-xl border border-slate-100 bg-slate-50 focus:ring-4 focus:ring-cyan-50 focus:border-cyan-200 outline-none transition-all text-sm"
                                            placeholder="e.g. 20"
                                            value={formData.totalMarks}
                                            onChange={(e) => setFormData({ ...formData, totalMarks: e.target.value })}
                                        />
                                    </div>
                                    <div className="space-y-1.5">
                                        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Marks / Question</label>
                                        <input
                                            type="number" min="0" step="0.25" required
                                            className="w-full px-4 py-2.5 rounded-xl border border-slate-100 bg-slate-50 focus:ring-4 focus:ring-cyan-50 focus:border-cyan-200 outline-none transition-all text-sm"
                                            placeholder="e.g. 1"
                                            value={formData.marksPerQuestion}
                                            onChange={(e) => setFormData({ ...formData, marksPerQuestion: e.target.value })}
                                        />
                                    </div>
                                    <div className="space-y-1.5">
                                        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Negative Marking</label>
                                        <div className="flex items-center gap-2 pt-2">
                                            <button
                                                type="button"
                                                onClick={() => setFormData({ ...formData, hasNegativeMarking: !formData.hasNegativeMarking, negativeMarks: !formData.hasNegativeMarking ? (formData.negativeMarks || 1) : 0 })}
                                                className={`relative w-10 h-5 rounded-full transition-colors duration-200 focus:outline-none shrink-0 ${formData.hasNegativeMarking ? 'bg-rose-500' : 'bg-slate-300'}`}
                                            >
                                                <span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-all duration-200 ${formData.hasNegativeMarking ? 'left-5' : 'left-0.5'}`} />
                                            </button>
                                            {formData.hasNegativeMarking ? (
                                                <div className="flex items-center gap-1">
                                                    <span className="text-xs font-bold text-rose-600">-</span>
                                                    <input
                                                        type="number"
                                                        min="0.25"
                                                        step="0.25"
                                                        className="w-16 px-2 py-1 rounded-lg border border-rose-200 bg-rose-50/50 text-xs font-bold text-rose-700 outline-none"
                                                        value={formData.negativeMarks}
                                                        onChange={(e) => setFormData({ ...formData, negativeMarks: e.target.value })}
                                                    />
                                                </div>
                                            ) : (
                                                <span className="text-sm font-semibold text-slate-600">Disabled</span>
                                            )}
                                        </div>
                                    </div>
                                    <div className="space-y-1.5">
                                        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Answer Key</label>
                                        <div className="flex items-center gap-3 pt-2">
                                            <button
                                                type="button"
                                                onClick={() => setFormData({ ...formData, showAnswerKey: !formData.showAnswerKey })}
                                                className={`relative w-10 h-5 rounded-full transition-colors duration-200 focus:outline-none ${formData.showAnswerKey ? 'bg-[#1F5A96]' : 'bg-slate-300'}`}
                                            >
                                                <span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-all duration-200 ${formData.showAnswerKey ? 'left-5' : 'left-0.5'}`} />
                                            </button>
                                            <span className="text-sm font-semibold text-slate-600">
                                                {formData.showAnswerKey ? 'Visible' : 'Hidden'}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <hr className="border-slate-100" />

                            {/* Questions Section */}
                            <div className="space-y-6">
                                <div className="flex items-center justify-between">
                                    <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wider">
                                        Questions ({formData.questions.length} / {formData.totalQuestions})
                                    </h3>
                                    <button
                                        type="button"
                                        onClick={handleAddQuestion}
                                        className="flex items-center space-x-2 text-sm text-[#1F5A96] font-bold hover:underline"
                                    >
                                        <Plus className="w-4 h-4" />
                                        <span>Add Question</span>
                                    </button>
                                </div>

                                {formData.questions.map((q, qIndex) => (
                                    <div key={qIndex} className="p-6 rounded-2xl border border-slate-100 bg-slate-50/50 space-y-4">
                                        <MathToolbar onInsert={(snippet, offset) => handleToolbarInsert(qIndex, snippet, offset)} />
                                        <div className="flex items-center justify-between gap-4">
                                            <span className="font-bold text-slate-700 text-sm">Q{qIndex + 1}</span>
                                            <div className="flex-1 space-y-2">
                                                <textarea
                                                    rows={2}
                                                    required
                                                    className="w-full px-5 py-3 rounded-xl border border-slate-100 bg-white focus:ring-4 focus:ring-cyan-50 focus:border-cyan-200 outline-none transition-all text-sm resize-y"
                                                    placeholder="Enter question (e.g., H2O + CO2 -> H2CO3 or $E = mc^2$ or H<sub>2</sub>O)"
                                                    value={q.questionText}
                                                    onChange={(e) => handleQuestionUpdate(qIndex, "questionText", e.target.value)}
                                                    onPaste={(e) => handleMathPaste(e, q.questionText, (val) => handleQuestionUpdate(qIndex, "questionText", val))}
                                                    onFocus={(e) => {
                                                        activeFieldRef.current[qIndex] = {
                                                            el: e.target,
                                                            getValue: () => formData.questions[qIndex]?.questionText || "",
                                                            setValue: (val) => handleQuestionUpdate(qIndex, "questionText", val),
                                                        };
                                                    }}
                                                />
                                                {q.questionText && (
                                                    <div className="p-3 bg-cyan-50/50 border border-cyan-100 rounded-xl text-sm font-semibold text-slate-800">
                                                        <span className="text-[10px] font-bold text-cyan-600 uppercase tracking-widest block mb-1">Live Formula Preview:</span>
                                                        <FormattedText text={q.questionText} />
                                                    </div>
                                                )}
                                            </div>
                                            {formData.questions.length > 1 && (
                                                <button
                                                    type="button"
                                                    onClick={() => handleRemoveQuestion(qIndex)}
                                                    className="p-2 text-slate-400 hover:text-rose-500 transition-colors"
                                                >
                                                    <Trash2 className="w-5 h-5" />
                                                </button>
                                            )}
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            {q.options.map((option, oIndex) => (
                                                <div key={oIndex} className="flex flex-col gap-1">
                                                    <div className="flex items-center gap-3">
                                                        <button
                                                            type="button"
                                                            onClick={() => handleQuestionUpdate(qIndex, "correctAnswer", oIndex)}
                                                            className={`w-6 h-6 rounded-full flex items-center justify-center border-2 transition-all ${q.correctAnswer === oIndex ? 'bg-emerald-500 border-emerald-500 shadow-sm' : 'border-slate-200 hover:border-emerald-300'}`}
                                                        >
                                                            {q.correctAnswer === oIndex && <CheckCircle2 className="w-4 h-4 text-white" />}
                                                        </button>
                                                        <input
                                                            type="text"
                                                            required
                                                            className="flex-1 px-4 py-2 rounded-xl border border-slate-100 bg-white focus:border-cyan-200 outline-none transition-all text-sm"
                                                            placeholder={`Option ${oIndex + 1}`}
                                                            value={option}
                                                            onChange={(e) => handleOptionUpdate(qIndex, oIndex, e.target.value)}
                                                            onPaste={(e) => handleMathPaste(e, option, (val) => handleOptionUpdate(qIndex, oIndex, val))}
                                                            onFocus={(e) => {
                                                                activeFieldRef.current[qIndex] = {
                                                                    el: e.target,
                                                                    getValue: () => formData.questions[qIndex]?.options?.[oIndex] || "",
                                                                    setValue: (val) => handleOptionUpdate(qIndex, oIndex, val),
                                                                };
                                                            }}
                                                        />
                                                    </div>
                                                    {option && (
                                                        <div className="ml-9 text-xs text-slate-600 bg-white/60 p-1.5 rounded-lg border border-slate-100">
                                                            <FormattedText text={option} />
                                                        </div>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </form>

                        <div className="px-6 py-4 border-t border-slate-100 flex justify-end gap-3 bg-slate-50/60">
                            <button
                                type="button"
                                onClick={() => setShowCreateModal(false)}
                                className="px-5 py-2.5 rounded-full text-sm text-slate-600 font-bold hover:bg-white transition-all"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                form="exam-form"
                                disabled={isSubmitting}
                                className="btn-primary-blue px-7 py-2.5 rounded-full text-sm font-bold disabled:opacity-60 inline-flex items-center gap-2"
                            >
                                {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
                                <span>{isEditing ? "Update Exam" : "Create & Publish"}</span>
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Exam Details Modal */}
            {showDetailsModal && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300"
                    onClick={() => { setShowDetailsModal(false); setSelectedExamDetails(null); setDetailsTab("questions"); }}
                >
                    <div
                        className="bg-white w-full max-w-4xl max-h-[88vh] rounded-3xl shadow-2xl overflow-hidden flex flex-col animate-in zoom-in-95 duration-300"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="px-6 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3 bg-slate-50/60">
                            <div className="min-w-0">
                                <h2 className="text-lg font-bold text-slate-900 truncate">{selectedExamDetails?.title || "Exam Details"}</h2>
                                <p className="text-slate-500 text-xs">{selectedClassroom?.name} • Class {selectedClassroom?.className}</p>
                            </div>
                            <div className="flex items-center gap-3">
                                <div className="flex items-center p-1 bg-slate-100 rounded-xl">
                                    <button
                                        type="button"
                                        onClick={() => setDetailsTab("questions")}
                                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${detailsTab === "questions" ? 'bg-white text-[#1F5A96] shadow-sm' : 'text-[#3B4E66] hover:text-[#0B1F3A]'}`}
                                    >
                                        Questions ({selectedExamDetails?.questions?.length || 0})
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setDetailsTab("results")}
                                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${detailsTab === "results" ? 'bg-white text-[#1F5A96] shadow-sm' : 'text-[#3B4E66] hover:text-[#0B1F3A]'}`}
                                    >
                                        Results ({selectedExamDetails?.results?.length || 0})
                                    </button>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => { setShowDetailsModal(false); setSelectedExamDetails(null); setDetailsTab("questions"); }}
                                    className="p-2 hover:bg-white rounded-full transition-colors"
                                >
                                    <X className="w-5 h-5 text-slate-400" />
                                </button>
                            </div>
                        </div>

                        <div className="overflow-y-auto p-6 flex-1 space-y-5">
                            {loadingDetails ? (
                                <div className="flex justify-center py-16">
                                    <div className="w-9 h-9 border-4 border-[#1F5A96] border-t-transparent rounded-full animate-spin"></div>
                                </div>
                            ) : selectedExamDetails ? (
                                <div className="space-y-5">
                                    {detailsTab === "questions" ? (
                                        <div className="space-y-5 animate-in fade-in duration-300">
                                            {/* Compact Exam Summary */}
                                            <div className="grid grid-cols-3 gap-3">
                                                <div className="px-4 py-3 rounded-xl bg-slate-50 border border-slate-100">
                                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Duration</p>
                                                    <p className="text-sm text-slate-900 font-bold mt-0.5">{selectedExamDetails.duration} mins</p>
                                                </div>
                                                <div className="px-4 py-3 rounded-xl bg-slate-50 border border-slate-100">
                                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Questions</p>
                                                    <p className="text-sm text-slate-900 font-bold mt-0.5">{selectedExamDetails.questions?.length || 0}</p>
                                                </div>
                                                <div className="px-4 py-3 rounded-xl bg-slate-50 border border-slate-100">
                                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total Marks</p>
                                                    <p className="text-sm text-slate-900 font-bold mt-0.5">{selectedExamDetails.totalMarks || selectedExamDetails.questions?.length || 0}</p>
                                                </div>
                                            </div>

                                            {/* Compact Questions List */}
                                            <div className="space-y-3">
                                                <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wider">Question Bank</h3>
                                                <div className="space-y-3">
                                                    {selectedExamDetails.questions?.map((q, idx) => (
                                                        <div key={idx} className="p-4 rounded-2xl border border-slate-100 bg-slate-50/40 space-y-3">
                                                            <div className="flex items-start gap-3">
                                                                <span className="w-6 h-6 rounded-lg bg-[#1F5A96] text-white flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">{idx + 1}</span>
                                                                <div className="text-sm font-bold text-slate-900 leading-snug"><FormattedText text={q.questionText} /></div>
                                                            </div>
                                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                                                                {q.options?.map((opt, oIdx) => (
                                                                    <div key={oIdx} className={`px-3 py-2 rounded-xl border flex items-center gap-2.5 text-xs transition-all ${q.correctAnswer === oIdx ? 'bg-emerald-50 border-emerald-400 text-emerald-900 font-bold' : 'bg-white border-slate-100 text-slate-600 font-medium'}`}>
                                                                        <span className={`w-5 h-5 rounded-md flex items-center justify-center text-[10px] font-bold shrink-0 ${q.correctAnswer === oIdx ? 'bg-emerald-500 text-white' : 'bg-slate-100 text-slate-500'}`}>
                                                                            {String.fromCharCode(65 + oIdx)}
                                                                        </span>
                                                                        <span className="flex-1 min-w-0"><FormattedText text={opt} /></span>
                                                                        {q.correctAnswer === oIdx && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />}
                                                                    </div>
                                                                ))}
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="space-y-4 animate-in fade-in duration-300">
                                            <div className="flex items-center justify-between">
                                                <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wider">Student Rankings</h3>
                                                <span className="px-3 py-1 rounded-full bg-[#EEF6FF] text-[#1F5A96] border border-[#CBE0F7] text-xs font-bold">
                                                    {selectedExamDetails.results?.length || 0} Submissions
                                                </span>
                                            </div>

                                            {selectedExamDetails.results?.length === 0 ? (
                                                <div className="text-center py-12 bg-slate-50 rounded-2xl border border-slate-100">
                                                    <p className="text-slate-400 text-sm font-semibold">No students have taken this exam yet.</p>
                                                </div>
                                            ) : (
                                                <div className="overflow-x-auto bg-white border border-slate-100 rounded-2xl shadow-sm">
                                                    <table className="w-full min-w-[600px] text-left border-collapse">
                                                        <thead>
                                                            <tr className="bg-slate-50/70">
                                                                <th className="px-4 py-3 text-[11px] font-bold text-slate-400 uppercase tracking-wider">Rank</th>
                                                                <th className="px-4 py-3 text-[11px] font-bold text-slate-400 uppercase tracking-wider">Student</th>
                                                                <th className="px-4 py-3 text-[11px] font-bold text-slate-400 uppercase tracking-wider text-center">Score</th>
                                                                <th className="px-4 py-3 text-[11px] font-bold text-slate-400 uppercase tracking-wider text-center">Time</th>
                                                                <th className="px-4 py-3 text-[11px] font-bold text-slate-400 uppercase tracking-wider text-center">Grade</th>
                                                                <th className="px-4 py-3 text-[11px] font-bold text-slate-400 uppercase tracking-wider text-right">Actions</th>
                                                            </tr>
                                                        </thead>
                                                        <tbody className="divide-y divide-slate-100">
                                                            {paginatedResults.map((res, rIdx) => {
                                                                    const globalRank = (resultsPage - 1) * RESULTS_PER_PAGE + rIdx + 1;
                                                                    const totalQ = selectedExamDetails.questions?.length || 1;
                                                                    const maxMarks = selectedExamDetails.totalMarks || totalQ;
                                                                    const percentage = (res.score / maxMarks) * 100;
                                                                    let grade = 'F';
                                                                    if (percentage >= 90) grade = 'A+';
                                                                    else if (percentage >= 80) grade = 'A';
                                                                    else if (percentage >= 70) grade = 'B';
                                                                    else if (percentage >= 60) grade = 'C';
                                                                    else if (percentage >= 50) grade = 'D';

                                                                    return (
                                                                        <tr key={res._id} className="hover:bg-slate-50/50 transition-colors">
                                                                            <td className="px-4 py-3.5">
                                                                                <span className={`w-7 h-7 rounded-full flex items-center justify-center font-black text-xs ${globalRank === 1 ? 'bg-amber-100 text-amber-700' : globalRank === 2 ? 'bg-slate-200 text-slate-700' : globalRank === 3 ? 'bg-orange-100 text-orange-700' : 'bg-slate-50 text-slate-400'}`}>
                                                                                    {globalRank}
                                                                                </span>
                                                                            </td>
                                                                            <td className="px-6 py-5">
                                                                                <p className="font-bold text-slate-900">{res.student?.name || 'Anonymous'}</p>
                                                                            </td>
                                                                            <td className="px-6 py-5 text-center">
                                                                                <span className="font-black text-[#1F5A96]">{res.score}</span>
                                                                                <span className="text-slate-400 text-xs ml-1">/ {selectedExamDetails.totalMarks || totalQ}</span>
                                                                            </td>
                                                                            <td className="px-6 py-5 text-center font-medium text-slate-500">
                                                                                {res.timeTaken ? `${Math.floor(res.timeTaken / 60)}m ${res.timeTaken % 60}s` : 'N/A'}
                                                                            </td>
                                                                            <td className="px-6 py-5 text-center">
                                                                                <span className={`px-3 py-1 rounded-lg text-xs font-black ${percentage >= 50 ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
                                                                                    {grade}
                                                                                </span>
                                                                            </td>
                                                                            <td className="px-6 py-5 text-right">
                                                                                <div className="flex items-center justify-end gap-2">
                                                                                    <button
                                                                                        type="button"
                                                                                        onClick={() => openAnswersModal(res)}
                                                                                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#EEF6FF] text-[#1F5A96] border border-[#CBE0F7] text-xs font-black hover:bg-[#E1EEFD] transition-all"
                                                                                        title="View Student Answers"
                                                                                    >
                                                                                        <Eye className="w-3.5 h-3.5" />
                                                                                        Answers
                                                                                    </button>
                                                                                    <button
                                                                                        type="button"
                                                                                        onClick={() => handleResetStudentResult(selectedExamDetails._id, res.student?._id, res.student?.name)}
                                                                                        className="p-1.5 rounded-xl bg-slate-50 text-slate-400 hover:text-amber-600 hover:bg-amber-50 transition-all border border-slate-200"
                                                                                        title="Reset Result (Allow student to re-take)"
                                                                                    >
                                                                                        <RotateCcw className="w-4 h-4" />
                                                                                    </button>
                                                                                </div>
                                                                            </td>
                                                                        </tr>
                                                                    );
                                                                })}
                                                        </tbody>
                                                    </table>
                                                    <Pagination
                                                        currentPage={resultsPage}
                                                        totalItems={sortedResults.length}
                                                        itemsPerPage={RESULTS_PER_PAGE}
                                                        onPageChange={setResultsPage}
                                                        itemLabel="students"
                                                        compact
                                                    />
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            ) : (
                                <p className="text-center text-slate-500">Failed to load details.</p>
                            )}
                        </div>

                        <div className="p-8 border-t border-slate-100 flex justify-end bg-slate-50/50">
                            <button
                                onClick={() => { setShowDetailsModal(false); setSelectedExamDetails(null); setDetailsTab("questions"); }}
                                className="btn-primary-blue px-10 py-3 rounded-full font-black"
                            >
                                Done
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Student Answers Modal */}
            {isAnswersModalOpen && selectedExamDetails && selectedResult && (
                <div className="fixed inset-0 z-[120] flex items-center justify-center bg-slate-900/60 backdrop-blur-md p-4 overflow-y-auto">
                    <div className="bg-white rounded-[2.5rem] w-full max-w-4xl shadow-2xl my-8 overflow-hidden border border-white/20">
                        <div className="bg-white p-6 md:p-7 border-b border-slate-100 flex justify-between items-start">
                            <div className="space-y-1">
                                <p className="text-xs font-black text-slate-400 uppercase tracking-wider">
                                    Student Submitted Answers
                                </p>
                                <h3 className="text-xl md:text-2xl font-black text-slate-900">
                                    {selectedResult.student?.name || "Student"}
                                </h3>
                                <p className="text-sm text-slate-500 font-bold">
                                    Score: {selectedResult.score} / {selectedExamDetails.totalMarks || selectedExamDetails.questions?.length || 0}
                                    {selectedResult.timeTaken
                                        ? ` • Time Taken: ${Math.floor(selectedResult.timeTaken / 60)}m ${selectedResult.timeTaken % 60}s`
                                        : ""}
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => { setIsAnswersModalOpen(false); setSelectedResult(null); }}
                                className="p-2 hover:bg-slate-100 rounded-2xl transition-all"
                            >
                                <X className="w-6 h-6 text-slate-400" />
                            </button>
                        </div>

                        <div className="p-6 md:p-7 overflow-y-auto max-h-[75vh] space-y-5 custom-scrollbar bg-slate-50">
                            {selectedExamDetails.questions?.map((q, qidx) => {
                                const ans = (selectedResult.answers || []).find((a) => {
                                    const aId = a?.questionId?._id || a?.questionId;
                                    return aId?.toString?.() === q._id?.toString?.();
                                });
                                const selected = ans?.selectedOption;
                                const isAttempted = selected !== null && selected !== undefined;
                                const isCorrect = ans?.isCorrect === true;
                                return (
                                    <div
                                        key={q._id || qidx}
                                        className="bg-white rounded-[1.75rem] border border-slate-100 shadow-sm p-5 space-y-4"
                                    >
                                        <div className="flex items-start justify-between gap-4">
                                            <div className="space-y-1 flex-1">
                                                <p className="text-xs font-black text-slate-400 uppercase tracking-wider">
                                                    Question {qidx + 1}
                                                </p>
                                                <div className="text-sm md:text-base font-black text-slate-900 leading-relaxed">
                                                    <FormattedText text={q.questionText} />
                                                </div>
                                                {q.imageUrl && (
                                                    <img
                                                        src={q.imageUrl}
                                                        alt={`Question ${qidx + 1}`}
                                                        className="max-h-48 rounded-xl object-contain border border-slate-100 mt-2"
                                                    />
                                                )}
                                            </div>
                                            <span
                                                className={`shrink-0 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${!isAttempted ? "bg-slate-100 text-slate-600" : isCorrect ? "bg-emerald-50 text-emerald-700 border border-emerald-200" : "bg-rose-50 text-rose-700 border border-rose-200"}`}
                                            >
                                                {!isAttempted
                                                    ? "Not Attempted"
                                                    : isCorrect
                                                        ? "Correct"
                                                        : "Wrong"}
                                            </span>
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                            {q.options?.map((opt, oidx) => {
                                                const isSelected = isAttempted && selected === oidx;
                                                const isRight = q.correctAnswer === oidx;
                                                const base =
                                                    "rounded-2xl border px-4 py-3 text-sm font-bold flex items-start gap-3 transition-all";
                                                const style = isRight
                                                    ? "bg-emerald-50 border-emerald-300 text-emerald-900 shadow-sm"
                                                    : isSelected
                                                        ? "bg-rose-50 border-rose-300 text-rose-900 shadow-sm"
                                                        : "bg-slate-50 border-slate-200 text-slate-700";
                                                return (
                                                    <div key={oidx} className={`${base} ${style}`}>
                                                        <span className={`mt-0.5 inline-flex items-center justify-center w-7 h-7 rounded-xl text-xs font-black ${isRight ? 'bg-emerald-500 text-white' : isSelected ? 'bg-rose-500 text-white' : 'bg-white border border-slate-200 text-slate-500'}`}>
                                                            {String.fromCharCode(65 + oidx)}
                                                        </span>
                                                        <div className="flex-1">
                                                            <div className="leading-relaxed"><FormattedText text={opt} /></div>
                                                            <div className="flex flex-wrap gap-2 mt-2">
                                                                {isRight && (
                                                                    <span className="text-[10px] font-black px-2 py-0.5 bg-emerald-600 text-white rounded-full">
                                                                        Correct Answer
                                                                    </span>
                                                                )}
                                                                {isSelected && (
                                                                    <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${isRight ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-600 text-white'}`}>
                                                                        Student Selected
                                                                    </span>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>

                                        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-50 text-xs font-bold">
                                            <div className="flex items-center gap-2">
                                                <span className="px-2.5 py-1 bg-emerald-50 text-emerald-700 rounded-lg">
                                                    Correct: Option {String.fromCharCode(65 + q.correctAnswer)}
                                                </span>
                                                <span className={`px-2.5 py-1 rounded-lg ${!isAttempted ? 'bg-slate-100 text-slate-500' : isCorrect ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}>
                                                    Student: {isAttempted ? `Option ${String.fromCharCode(65 + selected)}` : "—"}
                                                </span>
                                            </div>
                                            {q.explanation && (
                                                <div className="w-full mt-2 p-3 bg-cyan-50/60 border border-cyan-100 rounded-xl text-slate-700 font-medium">
                                                    <span className="text-[10px] font-black text-cyan-700 uppercase tracking-widest block mb-1">Explanation:</span>
                                                    <FormattedText text={q.explanation} />
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>
            )}

            {/* Confirmation Modal */}
            {confirmAction && (
                <div
                    className="fixed inset-0 z-[130] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200"
                    onClick={() => setConfirmAction(null)}
                >
                    <div
                        className="bg-white w-full max-w-md rounded-3xl p-6 shadow-2xl border border-slate-100 space-y-4"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-2xl bg-rose-50 flex items-center justify-center text-rose-600 shrink-0">
                                <AlertCircle className="w-5 h-5" />
                            </div>
                            <h3 className="text-lg font-bold text-slate-900">{confirmAction.title}</h3>
                        </div>
                        <p className="text-sm text-slate-600 leading-relaxed">{confirmAction.message}</p>
                        <div className="flex justify-end gap-3 pt-2">
                            <button
                                type="button"
                                onClick={() => setConfirmAction(null)}
                                className="px-4 py-2 rounded-full text-sm font-semibold text-slate-600 hover:bg-slate-100 transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                onClick={async () => {
                                    const fn = confirmAction.onConfirm;
                                    setConfirmAction(null);
                                    await fn();
                                }}
                                className="px-5 py-2 rounded-full text-sm font-bold bg-rose-600 text-white hover:bg-rose-700 transition-colors"
                            >
                                {confirmAction.confirmLabel || "Confirm"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Exams;
