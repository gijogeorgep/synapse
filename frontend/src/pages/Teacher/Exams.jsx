import { useState, useEffect, useRef } from "react";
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
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { getExamsBySpecificClassroom, createBulkExam, updateBulkExam, deleteExam, getExamDetails, getTeacherClassrooms, resetStudentResult } from "../../api/services";
import FormattedText from "../../components/Shared/FormattedText";
import MathToolbar from "../../components/Shared/MathToolbar";
import CustomSelect from "../../components/Shared/CustomSelect";
import { normalizeMathText, handleMathPaste, insertMathSnippet } from "../../utils/mathText";

const Exams = () => {
    const { user } = useAuth();
    const [view, setView] = useState("selection"); // 'selection' or 'classroom'
    const [selectedClassroom, setSelectedClassroom] = useState(null);
    const [exams, setExams] = useState([]);
    const [classrooms, setClassrooms] = useState([]);
    const [loading, setLoading] = useState(false);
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
                const data = await getTeacherClassrooms();
                setClassrooms(Array.isArray(data) ? data : []);
            } catch (error) {
                console.error("Error fetching classrooms:", error);
            }
        };
        fetchClassrooms();
    }, []);

    const fetchExams = async (classroomId) => {
        setLoading(true);
        try {
            const data = await getExamsBySpecificClassroom(classroomId);
            setExams(data);
        } catch (error) {
            console.error("Error fetching exams:", error);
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
        }
    };

    const handleViewDetails = async (examId) => {
        setLoadingDetails(true);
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

    const handleDeleteExam = async (examId) => {
        if (!window.confirm("Are you sure you want to delete this exam? This action cannot be undone.")) return;

        try {
            await deleteExam(examId);
            fetchExams(selectedClassroom._id);
            toast.success("Exam deleted successfully");
        } catch (error) {
            toast.error("Error deleting exam: " + (error.message || error));
        }
    };

    const openAnswersModal = (result) => {
        setSelectedResult(result);
        setIsAnswersModalOpen(true);
    };

    const handleResetStudentResult = async (examId, studentId, studentName) => {
        if (!window.confirm(`Allow ${studentName || "student"} to re-appear for this exam?\n\nThis will clear their previous score and submission, allowing them to take the exam again.`)) return;

        try {
            await resetStudentResult(examId, studentId);
            toast.success(`Exam submission reset for ${studentName || "student"}. They can now re-take the exam.`);
            const updated = await getExamDetails(examId);
            setSelectedExamDetails(updated);
        } catch (error) {
            console.error("Error resetting student result:", error);
            toast.error("Failed to reset student result: " + (error.message || error));
        }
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

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {classrooms.map((cls) => (
                        <button
                            key={cls._id}
                            onClick={() => handleSelectClassroom(cls)}
                            className="glass-panel p-8 rounded-3xl border-[#DCE7F5] hover:border-[#3495E6]/50 hover:bg-[#EEF6FF]/60 transition-all text-left group"
                        >
                            <div className="w-14 h-14 rounded-2xl bg-[#EEF6FF] border border-[#CBE0F7] flex items-center justify-center mb-6 group-hover:bg-[#E1EEFD] transition-colors">
                                <GraduationCap className="w-7 h-7 text-[#1F5A96]" />
                            </div>
                            <h3 className="text-xl font-bold text-[#0B1F3A] mb-1">{cls.name}</h3>
                            <p className="text-[#3B4E66] font-medium">Class {cls.className} • {cls.subjects?.join(", ")}</p>
                            <div className="mt-6 flex items-center text-[#1F5A96] font-semibold group-hover:translate-x-1 transition-transform">
                                <span>Manage Exams</span>
                                <Plus className="w-4 h-4 ml-2" />
                            </div>
                        </button>
                    ))}
                </div>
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
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {exams.map((exam) => (
                        <div
                            key={exam._id}
                            className="glass-panel p-6 rounded-3xl border-[#DCE7F5] hover:border-[#3495E6]/50 transition-colors"
                        >
                            <div className="flex justify-between items-start mb-4">
                                <div className="p-3 bg-[#EEF6FF] border border-[#CBE0F7] rounded-2xl">
                                    <FileText className="w-6 h-6 text-[#1F5A96]" />
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${exam.isActive ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-100 text-slate-500'}`}>
                                        {exam.isActive ? 'Active' : 'Archived'}
                                    </span>
                                    <button
                                        onClick={() => handleEditExam(exam)}
                                        className="p-2 text-[#3D6898] hover:text-[#1F5A96] hover:bg-[#EEF6FF] rounded-xl transition-all"
                                        title="Edit Exam"
                                    >
                                        <Edit2 className="w-4 h-4" />
                                    </button>
                                    <button
                                        onClick={() => handleDeleteExam(exam._id)}
                                        className="p-2 text-[#3D6898] hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all"
                                        title="Delete Exam"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>
                            <h3 className="text-xl font-bold text-[#0B1F3A] mb-2 truncate">
                                {exam.title}
                            </h3>
                            <p className="text-xs text-[#3D6898] font-bold mb-2">
                                {exam.subject || "General"}
                            </p>
                            <p className="text-[#3B4E66] text-sm line-clamp-2 mb-6 h-10">
                                {exam.description}
                            </p>
                            <div className="flex items-center justify-between text-sm">
                                <div className="flex items-center text-[#3B4E66] font-bold">
                                    <Clock className="w-4 h-4 mr-2 text-[#1F5A96]" />
                                    {exam.duration} mins
                                </div>
                                <button
                                    onClick={() => handleViewDetails(exam._id)}
                                    className="px-4 py-2 rounded-xl text-[#1F5A96] font-black hover:bg-[#EEF6FF] transition-all"
                                >
                                    View Details
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Create / Edit Exam Modal */}
            {showCreateModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300">
                    <div className="bg-white w-full max-w-4xl max-h-[90vh] rounded-[2rem] shadow-2xl overflow-hidden flex flex-col animate-in zoom-in-95 duration-300">
                        <div className="p-8 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                            <div>
                                <h2 className="text-2xl font-bold text-slate-900">{isEditing ? "Edit Exam" : "Create New Exam"}</h2>
                                <p className="text-slate-500 text-sm">{selectedClassroom?.name} - Class {selectedClassroom?.className}</p>
                            </div>
                            <button
                                onClick={() => setShowCreateModal(false)}
                                className="p-2 hover:bg-white rounded-full transition-colors"
                            >
                                <X className="w-6 h-6 text-slate-400" />
                            </button>
                        </div>

                        <form onSubmit={handleCreateExam} className="overflow-y-auto p-8 flex-1 space-y-8">
                            {/* Basic Details */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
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
                                                onChange={() => {}}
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
                                <div className="col-span-1 md:col-span-3 space-y-2">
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
                                        <div className="flex items-center gap-3 pt-2">
                                            <button
                                                type="button"
                                                onClick={() => setFormData({...formData, hasNegativeMarking: !formData.hasNegativeMarking, negativeMarks: !formData.hasNegativeMarking ? 1 : 0})}
                                                className={`relative w-10 h-5 rounded-full transition-colors duration-200 focus:outline-none ${formData.hasNegativeMarking ? 'bg-rose-500' : 'bg-slate-300'}`}
                                            >
                                                <span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-all duration-200 ${formData.hasNegativeMarking ? 'left-5' : 'left-0.5'}`} />
                                            </button>
                                            <span className="text-sm font-semibold text-slate-600">
                                                {formData.hasNegativeMarking ? 'Enabled (-1)' : 'Disabled'}
                                            </span>
                                        </div>
                                    </div>
                                    <div className="space-y-1.5">
                                        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Answer Key</label>
                                        <div className="flex items-center gap-3 pt-2">
                                            <button
                                                type="button"
                                                onClick={() => setFormData({...formData, showAnswerKey: !formData.showAnswerKey})}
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
                                                <input
                                                    type="text"
                                                    required
                                                    className="w-full px-5 py-3 rounded-xl border border-slate-100 bg-white focus:ring-4 focus:ring-cyan-50 focus:border-cyan-200 outline-none transition-all text-sm"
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

                        <div className="p-8 border-t border-slate-100 flex justify-end gap-3 bg-slate-50/50">
                            <button
                                type="button"
                                onClick={() => setShowCreateModal(false)}
                                className="px-6 py-3 rounded-full text-slate-600 font-bold hover:bg-white transition-all"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleCreateExam}
                                className="btn-primary-blue px-10 py-3 rounded-full font-bold"
                            >
                                {isEditing ? "Update Exam" : "Create & Publish"}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Exam Details Modal */}
            {showDetailsModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300">
                    <div className="bg-white w-full max-w-4xl max-h-[90vh] rounded-[2rem] shadow-2xl overflow-hidden flex flex-col animate-in zoom-in-95 duration-300">
                        <div className="p-8 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                            <div>
                                <h2 className="text-2xl font-bold text-slate-900">{isEditing ? "Edit Exam" : "Create New Exam"}</h2>
                                <p className="text-slate-500 text-sm">{selectedClassroom?.name} - Class {selectedClassroom?.className}</p>
                                <div className="flex items-center gap-4 mt-2">
                                    <p className="text-slate-500 text-sm">Review questions or track student performance.</p>
                                    <div className="flex items-center p-1 bg-slate-100 rounded-xl w-fit">
                                        <button
                                            onClick={() => setDetailsTab("questions")}
                                            className={`px-3 py-1 rounded-lg text-xs font-black transition-all ${detailsTab === "questions" ? 'bg-white text-[#1F5A96] shadow-sm' : 'text-[#3B4E66] hover:text-[#0B1F3A]'}`}
                                        >
                                            Questions
                                        </button>
                                        <button
                                            onClick={() => setDetailsTab("results")}
                                            className={`px-3 py-1 rounded-lg text-xs font-black transition-all ${detailsTab === "results" ? 'bg-white text-[#1F5A96] shadow-sm' : 'text-[#3B4E66] hover:text-[#0B1F3A]'}`}
                                        >
                                            Results
                                        </button>
                                    </div>
                                </div>
                            </div>
                            <button
                                onClick={() => { setShowDetailsModal(false); setSelectedExamDetails(null); setDetailsTab("questions"); }}
                                className="p-2 hover:bg-white rounded-full transition-colors"
                            >
                                <X className="w-6 h-6 text-slate-400" />
                            </button>
                        </div>

                        <div className="overflow-y-auto p-8 flex-1 space-y-8">
                            {loadingDetails ? (
                                <div className="flex justify-center py-20">
                                    <div className="w-10 h-10 border-4 border-cyan-600 border-t-transparent rounded-full animate-spin"></div>
                                </div>
                            ) : selectedExamDetails ? (
                                <div className="space-y-8">
                                    {detailsTab === "questions" ? (
                                        <div className="space-y-8 animate-in fade-in duration-300">
                                            {/* Exam Summary */}
                                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                                <div className="p-5 rounded-2xl bg-slate-50 border border-slate-100">
                                                    <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-1">Title</p>
                                                    <p className="text-slate-900 font-bold">{selectedExamDetails.title}</p>
                                                </div>
                                                <div className="p-5 rounded-2xl bg-slate-50 border border-slate-100">
                                                    <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-1">Duration</p>
                                                    <p className="text-slate-900 font-bold">{selectedExamDetails.duration} Minutes</p>
                                                </div>
                                                <div className="p-5 rounded-2xl bg-slate-50 border border-slate-100">
                                                    <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-1">Total Questions</p>
                                                    <p className="text-slate-900 font-bold">{selectedExamDetails.questions?.length || 0}</p>
                                                </div>
                                            </div>

                                            {/* Questions List */}
                                            <div className="space-y-6">
                                                <h3 className="text-xl font-black text-slate-900">Question Bank</h3>
                                                <div className="space-y-4">
                                                    {selectedExamDetails.questions?.map((q, idx) => (
                                                        <div key={idx} className="p-6 rounded-3xl border border-slate-100 bg-slate-50/20 space-y-4">
                                                            <div className="flex items-start gap-4">
                                                                <span className="w-8 h-8 rounded-full bg-[#1F5A96] text-white flex items-center justify-center font-black flex-shrink-0">{idx + 1}</span>
                                                                <p className="text-lg font-bold text-slate-900 pt-0.5"><FormattedText text={q.questionText} /></p>
                                                            </div>
                                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pl-12">
                                                                {q.options?.map((opt, oIdx) => (
                                                                    <div key={oIdx} className={`p-4 rounded-2xl border-2 flex items-center gap-3 transition-all ${q.correctAnswer === oIdx ? 'bg-emerald-50 border-emerald-500 text-emerald-900' : 'bg-white border-slate-100 text-slate-600'}`}>
                                                                        <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-black ${q.correctAnswer === oIdx ? 'bg-emerald-500 text-white' : 'bg-slate-100 text-slate-400'}`}>
                                                                            {String.fromCharCode(65 + oIdx)}
                                                                        </span>
                                                                        <span className="font-bold"><FormattedText text={opt} /></span>
                                                                        {q.correctAnswer === oIdx && <CheckCircle2 className="w-4 h-4 ml-auto" />}
                                                                    </div>
                                                                ))}
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="space-y-8 animate-in fade-in duration-300">
                                            <div className="flex items-center justify-between">
                                                <h3 className="text-xl font-black text-slate-900">Student Rankings</h3>
                                                <span className="px-4 py-1 rounded-full bg-[#EEF6FF] text-[#1F5A96] border border-[#CBE0F7] text-xs font-black uppercase tracking-widest">
                                                    {selectedExamDetails.results?.length || 0} Submissions
                                                </span>
                                            </div>

                                            {selectedExamDetails.results?.length === 0 ? (
                                                <div className="text-center py-20 bg-slate-50 rounded-[2rem] border border-slate-100">
                                                    <p className="text-slate-400 font-bold">No students have taken this exam yet.</p>
                                                </div>
                                            ) : (
                                                <div className="overflow-hidden bg-white border border-slate-100 rounded-[2rem] shadow-sm">
                                                    <table className="w-full text-left border-collapse">
                                                        <thead>
                                                            <tr className="bg-slate-50/50">
                                                                 <th className="px-6 py-4 text-xs font-black text-slate-400 uppercase tracking-widest">Rank</th>
                                                                <th className="px-6 py-4 text-xs font-black text-slate-400 uppercase tracking-widest">Student Name</th>
                                                                <th className="px-6 py-4 text-xs font-black text-slate-400 uppercase tracking-widest text-center">Score</th>
                                                                <th className="px-6 py-4 text-xs font-black text-slate-400 uppercase tracking-widest text-center">Time Taken</th>
                                                                <th className="px-6 py-4 text-xs font-black text-slate-400 uppercase tracking-widest text-center">Grade</th>
                                                                <th className="px-6 py-4 text-xs font-black text-slate-400 uppercase tracking-widest text-right">Actions</th>
                                                            </tr>
                                                        </thead>
                                                        <tbody className="divide-y divide-slate-100">
                                                            {selectedExamDetails.results
                                                                ?.sort((a, b) => {
                                                                    if (b.score !== a.score) return b.score - a.score;
                                                                    return a.timeTaken - b.timeTaken;
                                                                })
                                                                .map((res, rIdx) => {
                                                                    const totalQ = selectedExamDetails.questions?.length || 1;
                                                                    const percentage = (res.score / totalQ) * 100;
                                                                    let grade = 'F';
                                                                    if (percentage >= 90) grade = 'A+';
                                                                    else if (percentage >= 80) grade = 'A';
                                                                    else if (percentage >= 70) grade = 'B';
                                                                    else if (percentage >= 60) grade = 'C';
                                                                    else if (percentage >= 50) grade = 'D';

                                                                    return (
                                                                        <tr key={res._id} className="hover:bg-slate-50/50 transition-colors">
                                                                            <td className="px-6 py-5">
                                                                                <span className={`w-8 h-8 rounded-full flex items-center justify-center font-black text-xs ${rIdx === 0 ? 'bg-amber-100 text-amber-700' : rIdx === 1 ? 'bg-slate-200 text-slate-700' : rIdx === 2 ? 'bg-orange-100 text-orange-700' : 'bg-slate-50 text-slate-400'}`}>
                                                                                    {rIdx + 1}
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
        </div>
    );
};

export default Exams;
