import { useState, useEffect } from "react";
import toast from "react-hot-toast";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

import {
    Video,
    Link2,
    Upload,
    Users,
    FileCheck,
    FileSpreadsheet,
    ArrowLeft,
    Save,
    ExternalLink,
    AlertCircle,
    Calendar,
    Plus,
    CheckCircle2,
    Loader2,
    Trash2,
    X,
    BookOpen,
    Download,
    Radio
} from "lucide-react";
import {
    updateClassroomResources,
    uploadFile,
    getAssignments,
    createAssignment,
    getAssignmentSubmissions,
    gradeHomework,
    deleteAssignment,
    deleteClassroomResource,
    getClassroomLiveClass,
    getTeacherClassrooms
} from "../../api/services";
import apiClient, { getApiUrl } from "../../api/apiClient";

const TeacherClassroom = () => {
    const { user } = useAuth();
    const location = useLocation();
    const navigate = useNavigate();
    const { id: routeClassroomId } = useParams();

    const [classroom, setClassroom] = useState(location.state?.classroom || null);
    const [resolvingClassroom, setResolvingClassroom] = useState(!location.state?.classroom && Boolean(routeClassroomId));
    const isEZone = classroom?.programType === "E-Zone";

    // Resolve classroom from URL param on refresh, or redirect if neither exists
    useEffect(() => {
        if (location.state?.classroom) {
            setClassroom(location.state.classroom);
            setResolvingClassroom(false);
            return;
        }
        if (!routeClassroomId) {
            navigate('/teacher/classrooms', { replace: true });
            return;
        }
        let cancelled = false;
        const resolve = async () => {
            try {
                setResolvingClassroom(true);
                const list = await getTeacherClassrooms();
                const found = Array.isArray(list) ? list.find(c => c._id === routeClassroomId) : null;
                if (!cancelled) {
                    if (found) setClassroom(found);
                    else navigate('/teacher/classrooms', { replace: true });
                }
            } catch {
                if (!cancelled) navigate('/teacher/classrooms', { replace: true });
            } finally {
                if (!cancelled) setResolvingClassroom(false);
            }
        };
        resolve();
        return () => { cancelled = true; };
    }, [location.state?.classroom, routeClassroomId, navigate]);

    useEffect(() => {
        setMeetLink(classroom?.onlineClassLink || "");
    }, [classroom?._id, classroom?.onlineClassLink]);

    const fallbackSubject = classroom?.subjects?.[0] || classroom?.name || "Subject";
    const fallbackClass = classroom?.className || "10";

    const [meetLink, setMeetLink] = useState(
        classroom?.onlineClassLink || ""
    );

    // Real data hooks
    const students = classroom?.students || [];
    const [loadingStudents] = useState(false);

    const [lectures, setLectures] = useState(classroom?.lectureNotes || []);

    useEffect(() => {
        setLectures(classroom?.lectureNotes || []);
    }, [classroom?._id, classroom?.lectureNotes]);

    // Assignment & Submission state
    const [assignments, setAssignments] = useState([]);
    const [loadingAssignments, setLoadingAssignments] = useState(true);
    const [selectedAssignment, setSelectedAssignment] = useState(null);
    const [submissions, setSubmissions] = useState([]);
    const [loadingSubmissions, setLoadingSubmissions] = useState(false);
    const [previewSubmission, setPreviewSubmission] = useState(null);
    const [previewUrl, setPreviewUrl] = useState("");
    const [previewLoading, setPreviewLoading] = useState(false);
    const [previewError, setPreviewError] = useState("");

    const [isCreatingAssignment, setIsCreatingAssignment] = useState(false);
    const [newAssignment, setNewAssignment] = useState({
        title: "",
        description: "",
        dueDate: "",
        maxPoints: 100,
        attachments: [],
    });
    const [creatingAction, setCreatingAction] = useState(false);
    const [uploadingAttachments, setUploadingAttachments] = useState(false);

    // Grading state
    const [gradingSubmission, setGradingSubmission] = useState(null);
    const [gradeData, setGradeData] = useState({ score: "", feedback: "" });
    const [isGrading, setIsGrading] = useState(false);
    const [deleteConfirm, setDeleteConfirm] = useState({ isOpen: false, type: null, id: null });
    const [selectedMaterial, setSelectedMaterial] = useState(null);

    // Classroom specific lesson reports
    const [lessonReports, setLessonReports] = useState([]);
    const [loadingLessons, setLoadingLessons] = useState(true);

    // Live class state for this specific classroom
    const [classroomLiveClass, setClassroomLiveClass] = useState(null);

    useEffect(() => {
        const fetchLessonReports = async () => {
            if (!classroom?.name) return;
            try {
                setLoadingLessons(true);
                const data = await apiClient(`/lesson-reports?class=${encodeURIComponent(classroom.name)}`);
                setLessonReports(Array.isArray(data) ? data : []);
            } catch (error) {
                console.error("Error fetching class lesson reports:", error);
            } finally {
                setLoadingLessons(false);
            }
        };
        fetchLessonReports();
    }, [classroom]);

    // Fetch live class linked to this classroom
    useEffect(() => {
        const fetchClassroomLiveClass = async () => {
            if (!classroom?._id) return;
            try {
                const data = await getClassroomLiveClass(classroom._id);
                if (data?.active && data?.liveClass) {
                    setClassroomLiveClass(data.liveClass);
                } else {
                    setClassroomLiveClass(null);
                }
            } catch (error) {
                console.error("Error fetching classroom live class:", error);
                setClassroomLiveClass(null);
            }
        };
        fetchClassroomLiveClass();
        const interval = setInterval(fetchClassroomLiveClass, 60000);
        return () => clearInterval(interval);
    }, [classroom?._id]);

    // Filter lesson reports to the logged-in teacher and calculate their classroom stats
    const myLessonReports = lessonReports.filter((report) => {
        const teacherId = report?.teacher?._id || report?.teacher;
        return user?._id && teacherId && String(teacherId) === String(user._id);
    });

    let classTotalMinutes = 0;
    myLessonReports.forEach((report) => {
        const duration = report.duration || "";
        let minutes = 0;
        const hrMatch = duration.match(/(\d+)\s*Hr/i);
        const minMatch = duration.match(/(\d+)\s*Min/i);
        if (hrMatch) minutes += parseInt(hrMatch[1]) * 60;
        if (minMatch) minutes += parseInt(minMatch[1]);
        classTotalMinutes += minutes;
    });
    const classTotalHours = Math.round((classTotalMinutes / 60) * 10) / 10;

    const getSubmissionScore = (submission) => {
        if (submission?.score !== null && submission?.score !== undefined) {
            return submission.score;
        }
        const parsed = Number(String(submission?.grade || "").split("/")[0]);
        return Number.isFinite(parsed) ? parsed : "";
    };

    // Fetch assignments
    useEffect(() => {
        const fetchAssignments = async () => {
            if (!classroom?._id) return;
            try {
                setLoadingAssignments(true);
                const data = await getAssignments(classroom._id);
                setAssignments(data);
                if (data.length > 0) {
                    setSelectedAssignment(data[0]);
                }
            } catch (error) {
                console.error("Error fetching assignments:", error);
            } finally {
                setLoadingAssignments(false);
            }
        };
        fetchAssignments();
    }, [classroom]);

    // Fetch submissions when an assignment is selected
    useEffect(() => {
        const fetchSubmissions = async () => {
            if (!selectedAssignment?._id) return;
            try {
                setLoadingSubmissions(true);
                const data = await getAssignmentSubmissions(selectedAssignment._id);
                setSubmissions(data);
            } catch (error) {
                console.error("Error fetching submissions:", error);
            } finally {
                setLoadingSubmissions(false);
            }
        };
        fetchSubmissions();
    }, [selectedAssignment]);

    useEffect(() => {
        let objectUrl = "";

        const loadPreview = async () => {
            if (!previewSubmission?._id) {
                setPreviewUrl("");
                setPreviewLoading(false);
                setPreviewError("");
                return;
            }

            const userInfo = localStorage.getItem("userInfo")
                ? JSON.parse(localStorage.getItem("userInfo"))
                : null;

            if (!userInfo?.token) {
                setPreviewError("Not authorized, no token");
                setPreviewUrl("");
                setPreviewLoading(false);
                return;
            }

            setPreviewLoading(true);
            setPreviewError("");

            try {
                const response = await fetch(
                    `${getApiUrl()}/assignments/submissions/${previewSubmission._id}/view`,
                    {
                        headers: {
                            Authorization: `Bearer ${userInfo.token}`,
                        },
                    }
                );

                if (!response.ok) {
                    const text = await response.text();
                    throw new Error(text || `Preview failed (${response.status})`);
                }

                const blob = new Blob([await response.arrayBuffer()], { type: "application/pdf" });
                objectUrl = URL.createObjectURL(blob);
                setPreviewUrl(objectUrl);
            } catch (error) {
                console.error("Error loading submission preview:", error);
                setPreviewError(error.message || "Unable to preview file");
                setPreviewUrl("");
            } finally {
                setPreviewLoading(false);
            }
        };

        loadPreview();

        return () => {
            if (objectUrl) {
                URL.revokeObjectURL(objectUrl);
            }
        };
    }, [previewSubmission?._id]);



    const handleCreateAssignment = async (e) => {
        e.preventDefault();
        if (!newAssignment.title || !newAssignment.dueDate) {
            toast.error("Title and Due Date are required");
            return;
        }

        try {
            const parsedMaxPoints = Number(newAssignment.maxPoints);
            setCreatingAction(true);
            const data = await createAssignment({
                ...newAssignment,
                maxPoints: Number.isFinite(parsedMaxPoints) && parsedMaxPoints > 0 ? parsedMaxPoints : 100,
                classroomId: classroom._id
            });
            setAssignments([data, ...assignments]);
            setSelectedAssignment(data);
            setIsCreatingAssignment(false);
            setNewAssignment({ title: "", description: "", dueDate: "", maxPoints: 100, attachments: [] });
            toast.success("Assignment created successfully!");
        } catch (error) {
            console.error("Error creating assignment:", error);
            toast.error("Failed to create assignment");
        } finally {
            setCreatingAction(false);
        }
    };

    const handleAssignmentFileUpload = async (e) => {
        const files = e.target.files;
        if (!files || files.length === 0) return;

        setUploadingAttachments(true);
        const uploaded = [...(newAssignment.attachments || [])];

        try {
            for (let i = 0; i < files.length; i++) {
                const file = files[i];
                const formData = new FormData();
                formData.append('file', file);

                const uploadData = await uploadFile(formData);
                uploaded.push({
                    title: file.name,
                    url: uploadData.url
                });
            }
            setNewAssignment(prev => ({
                ...prev,
                attachments: uploaded
            }));
            toast.success("Attachment(s) uploaded successfully!");
        } catch (error) {
            console.error("Error uploading assignment attachment:", error);
            toast.error("Failed to upload attachment(s)");
        } finally {
            setUploadingAttachments(false);
            e.target.value = "";
        }
    };

    const handleRemoveAssignmentAttachment = (indexToRemove) => {
        setNewAssignment(prev => ({
            ...prev,
            attachments: prev.attachments.filter((_, idx) => idx !== indexToRemove)
        }));
    };

    const handleGradeSubmission = async (e) => {
        e.preventDefault();
        if (!gradingSubmission) return;

        try {
            setIsGrading(true);
            const updated = await gradeHomework(gradingSubmission._id, gradeData);
            setSubmissions(submissions.map(s => s._id === updated._id ? { ...s, ...updated } : s));
            setGradingSubmission(null);
            setGradeData({ score: "", feedback: "" });
            toast.success("Graded successfully!");
        } catch (error) {
            console.error("Error grading:", error);
            toast.error("Failed to save grade");
        } finally {
            setIsGrading(false);
        }
    };

    const handleUploadLecture = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        try {
            const formData = new FormData();
            formData.append('file', file); // Use 'file' for PDF uploads

            const uploadData = await uploadFile(formData);

            const newNote = {
                // Keep the original filename (with extension) so the preview modal can infer file type reliably.
                title: file.name,
                url: uploadData.url,
            };

            const updatedClassroom = await updateClassroomResources(classroom._id, {
                lectureNote: newNote
            });

            setLectures(updatedClassroom.lectureNotes);
        } catch (error) {
            console.error("Error uploading lecture:", error);
            toast.error("Failed to upload lecture note");
        }
    };

    const executeDeleteLecture = async (noteId) => {
        try {
            const updatedClassroom = await deleteClassroomResource(classroom._id, noteId);
            setLectures(updatedClassroom.lectureNotes);
            toast.success("Lecture note deleted");
        } catch (error) {
            console.error("Error deleting lecture:", error);
            toast.error("Failed to delete lecture note");
        } finally {
            setDeleteConfirm({ isOpen: false, type: null, id: null });
        }
    };

    const executeDeleteAssignment = async (assignmentId) => {
        try {
            await deleteAssignment(assignmentId);
            const remaining = assignments.filter(a => a._id !== assignmentId);
            setAssignments(remaining);
            if (selectedAssignment?._id === assignmentId) {
                setSelectedAssignment(remaining.length > 0 ? remaining[0] : null);
            }
            toast.success("Assignment deleted");
        } catch (error) {
            console.error("Error deleting assignment:", error);
            toast.error("Failed to delete assignment");
        } finally {
            setDeleteConfirm({ isOpen: false, type: null, id: null });
        }
    };

    if (resolvingClassroom || !classroom) {
        return (
            <div className="flex items-center justify-center py-24">
                <Loader2 className="w-8 h-8 animate-spin text-[#1F5A96]" />
                <span className="ml-3 text-sm font-medium text-[#3B4E66]">Loading classroom...</span>
            </div>
        );
    }

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <button
                type="button"
                onClick={() => navigate('/teacher/classrooms')}
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#3B4E66] hover:text-[#1F5A96] transition-colors"
            >
                <ArrowLeft className="w-4 h-4" />
                Back to classrooms
            </button>

            {/* ── Live Class Banner (Classroom-linked) ── */}
            {classroomLiveClass && (
                <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-red-600 via-rose-600 to-red-700 p-5 md:p-6 text-white shadow-xl shadow-red-500/30 border border-red-500/20 animate-in fade-in duration-500">
                    <div className="absolute top-0 right-0 w-48 h-48 bg-white/5 rounded-full -mr-24 -mt-24 blur-3xl pointer-events-none" />
                    <div className="absolute bottom-0 left-1/4 w-32 h-32 bg-white/5 rounded-full -mb-16 blur-2xl pointer-events-none" />
                    <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="flex items-center gap-4">
                            <div className="relative shrink-0">
                                <div className="w-12 h-12 rounded-2xl bg-white/15 flex items-center justify-center border border-white/20 backdrop-blur-sm">
                                    <Radio className="w-6 h-6 text-white" />
                                </div>
                                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-white flex items-center justify-center">
                                    <span className="w-2.5 h-2.5 rounded-full bg-red-600 animate-ping absolute" />
                                    <span className="w-2 h-2 rounded-full bg-red-600 relative" />
                                </span>
                            </div>
                            <div>
                                <div className="flex items-center gap-2 mb-0.5">
                                    <span className="px-2 py-0.5 bg-white/20 rounded-full text-[10px] font-black uppercase tracking-widest backdrop-blur-sm border border-white/20">
                                        {classroomLiveClass.badgeText || 'LIVE NOW'}
                                    </span>
                                </div>
                                <h3 className="text-lg font-extrabold leading-tight">{classroomLiveClass.title}</h3>
                                {classroomLiveClass.teacherName && (
                                    <p className="text-red-100 text-sm mt-0.5">
                                        🎓 {classroomLiveClass.teacherName}
                                        {classroomLiveClass.teacherSubject && ` • ${classroomLiveClass.teacherSubject}`}
                                    </p>
                                )}
                                {(classroomLiveClass.scheduledDate || classroomLiveClass.scheduledTime) && (
                                    <p className="text-red-200 text-xs font-semibold mt-1">
                                        📅 {classroomLiveClass.scheduledDate ? new Date(classroomLiveClass.scheduledDate).toLocaleDateString() : ""}
                                        {classroomLiveClass.scheduledDate && classroomLiveClass.scheduledTime ? " @ " : ""}
                                        {classroomLiveClass.scheduledTime || ""}
                                    </p>
                                )}
                            </div>
                        </div>
                        <a
                            href={classroomLiveClass.meetingLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-2xl bg-white text-red-700 font-extrabold text-sm shadow-lg hover:shadow-xl hover:scale-105 active:scale-95 transition-all shrink-0"
                        >
                            <Video className="w-5 h-5" />
                            Join Live Class
                            <ExternalLink className="w-4 h-4 opacity-60" />
                        </a>
                    </div>
                </div>
            )}

            <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                    <p className="text-xs font-semibold text-[#1F5A96] uppercase tracking-[0.16em] mb-1">
                        Manage classroom
                    </p>
                    <h1 className="text-3xl md:text-4xl font-extrabold text-[#0B1F3A] tracking-tight">
                        {classroom?.name || fallbackSubject}
                    </h1>
                    <div className="flex items-center gap-2 mt-2">
                        <span className="px-2.5 py-1 rounded-md bg-[#EEF6FF] border border-[#CBE0F7] text-[#1F5A96] text-xs font-bold uppercase tracking-wider">
                            Class {fallbackClass}
                        </span>
                        <span className="px-2.5 py-1 rounded-md bg-[#E1EEFD] border border-[#CBE0F7] text-[#0D356E] text-xs font-bold uppercase tracking-wider">
                            {classroom?.board || "Board"}
                        </span>
                    </div>
                    <p className="mt-2 text-[#3B4E66]">
                        Post live link, upload lecture notes, and view student submissions.
                    </p>
                </div>
                <div className="flex flex-wrap gap-3">
                    {!isEZone && (
                        <button
                            onClick={() => navigate(classroom?.name ? `/teacher/lesson-tracker?classroom=${encodeURIComponent(classroom.name)}` : "/teacher/lesson-tracker")}
                            className="glass-panel inline-flex items-center gap-2 px-6 py-3 rounded-2xl text-[#0B1F3A] font-bold border-[#CBE0F7] hover:bg-white transition-all"
                        >
                            <FileSpreadsheet className="w-5 h-5 text-[#1F5A96]" />
                            Lesson Tracker
                        </button>
                    )}
                    {meetLink && (
                        <a href={meetLink} target="_blank" rel="noopener noreferrer" className="btn-primary-blue inline-flex items-center gap-2 px-6 py-3 rounded-2xl font-bold">
                            <Video className="w-5 h-5" />Start Class
                        </a>
                    )}
                </div>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] gap-8">
                <div className="space-y-6">


                    {/* Upload lecture notes */}
                    <section className="glass-panel rounded-3xl border-[#DCE7F5] p-6 md:p-8">
                        <h2 className="text-lg font-semibold text-[#0B1F3A] flex items-center gap-2 mb-4">
                            <Upload className="w-5 h-5 text-[#1F5A96]" />
                            Lecture notes & resources
                        </h2>
                        <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#EEF6FF] border border-[#CBE0F7] hover:bg-[#E1EEFD] text-[#1F5A96] text-sm font-semibold cursor-pointer transition-colors">
                            <Upload className="w-4 h-4" />
                            Upload (PDF, PPT, Slides)
                            <input
                                type="file"
                                accept=".pdf,.ppt,.pptx,.doc,.docx,image/*"
                                className="hidden"
                                onChange={handleUploadLecture}
                            />
                        </label>

                        <div className="mt-4 space-y-2">
                            {lectures.map((lec, index) => (
                                <div
                                    key={lec._id || index}
                                    className="flex items-center justify-between p-3 rounded-2xl bg-white/75 border border-[#DCE7F5]"
                                >
                                    <div className="flex-1 min-w-0 mr-4">
                                        <p className="text-sm font-semibold text-[#0B1F3A] truncate">
                                            {lec.title}
                                        </p>
                                        <p className="text-xs text-[#3B4E66]">
                                            {new Date(lec.createdAt).toLocaleDateString()}
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-3 shrink-0">
                                        <button
                                            type="button"
                                            onClick={() => setSelectedMaterial({ ...lec, isLecture: true, _id: lec?._id || lec?.id })}
                                            className="text-xs font-semibold text-[#1F5A96] hover:text-[#0B2A5B]"
                                        >
                                            View
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setDeleteConfirm({ isOpen: true, type: 'lecture', id: lec._id })}
                                            className="text-xs font-semibold text-rose-600 hover:text-rose-700"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>

                    {/* Assignments & Tasks */}
                    {!isEZone && (
                        <section className="glass-panel rounded-3xl border-[#DCE7F5] p-6 md:p-8">
                            <div className="flex items-center justify-between mb-6">
                                <h2 className="text-lg font-semibold text-[#0B1F3A] flex items-center gap-2">
                                    <FileCheck className="w-5 h-5 text-emerald-600" />
                                    Assignments & Tasks
                                </h2>
                                <button
                                    onClick={() => setIsCreatingAssignment(!isCreatingAssignment)}
                                    className="btn-primary-blue inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold"
                                >
                                    <Plus className="w-4 h-4" />
                                    {isCreatingAssignment ? "Cancel" : "Assign task"}
                                </button>
                            </div>

                            {isCreatingAssignment && (
                                <form onSubmit={handleCreateAssignment} className="mb-8 p-6 rounded-2xl bg-slate-50 border border-slate-200 space-y-4 animate-in slide-in-from-top-4 duration-300">
                                    <div className="space-y-1.5">
                                        <label className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">Assignment Title</label>
                                        <input
                                            type="text"
                                            required
                                            value={newAssignment.title}
                                            onChange={(e) => setNewAssignment({ ...newAssignment, title: e.target.value })}
                                            placeholder="e.g. Chapter 1 Practice"
                                            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-cyan-500 text-sm"
                                        />
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div className="space-y-1.5">
                                            <label className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">Due Date</label>
                                            <input
                                                type="date"
                                                required
                                                value={newAssignment.dueDate}
                                                onChange={(e) => setNewAssignment({ ...newAssignment, dueDate: e.target.value })}
                                                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-cyan-500 text-sm"
                                            />
                                        </div>
                                        <div className="space-y-1.5">
                                            <label className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">Total Points</label>
                                            <input
                                                type="number"
                                                min="1"
                                                required
                                                value={newAssignment.maxPoints}
                                                onChange={(e) => setNewAssignment({ ...newAssignment, maxPoints: e.target.value })}
                                                placeholder="100"
                                                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-cyan-500 text-sm"
                                            />
                                        </div>
                                        <div className="flex items-end shadow-sm">
                                            <button
                                                type="submit"
                                                disabled={creatingAction}
                                                className="btn-primary-blue w-full py-2.5 rounded-xl text-sm font-bold disabled:opacity-50"
                                            >
                                                {creatingAction ? "Posting..." : "Post assignment"}
                                            </button>
                                        </div>
                                    </div>
                                    <div className="space-y-1.5">
                                        <label className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">Instructions (Optional)</label>
                                        <textarea
                                            value={newAssignment.description}
                                            onChange={(e) => setNewAssignment({ ...newAssignment, description: e.target.value })}
                                            rows={3}
                                            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-cyan-500 text-sm"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1 block">Attachments (Optional)</label>
                                        <div className="flex flex-wrap items-center gap-3">
                                            <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold cursor-pointer transition-colors shadow-sm">
                                                {uploadingAttachments ? (
                                                    <Loader2 className="w-4 h-4 animate-spin text-cyan-600" />
                                                ) : (
                                                    <Upload className="w-4 h-4 text-cyan-600" />
                                                )}
                                                {uploadingAttachments ? "Uploading..." : "Attach Document"}
                                                <input
                                                    type="file"
                                                    multiple
                                                    accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.txt"
                                                    className="hidden"
                                                    onChange={handleAssignmentFileUpload}
                                                    disabled={uploadingAttachments}
                                                />
                                            </label>

                                            {newAssignment.attachments && newAssignment.attachments.length > 0 && (
                                                <div className="flex flex-wrap gap-2">
                                                    {newAssignment.attachments.map((att, idx) => (
                                                        <div key={idx} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-cyan-50/50 border border-cyan-100 text-cyan-800 text-xs font-medium">
                                                            <span className="truncate max-w-[150px]">{att.title}</span>
                                                            <button
                                                                type="button"
                                                                onClick={() => handleRemoveAssignmentAttachment(idx)}
                                                                className="text-rose-500 hover:text-rose-700 ml-1 p-0.5 rounded-full hover:bg-rose-50"
                                                            >
                                                                <X className="w-3.5 h-3.5" />
                                                            </button>
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </form>
                            )}

                            {loadingAssignments ? (
                                <div className="flex justify-center py-6 text-slate-400">
                                    <Loader2 className="w-6 h-6 animate-spin" />
                                </div>
                            ) : assignments.length === 0 ? (
                                <div className="text-center py-8 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                                    <p className="text-sm text-slate-500">No assignments posted yet.</p>
                                </div>
                            ) : (
                                <div className="flex gap-2 overflow-x-auto pb-4 scrollbar-hide">
                                    {assignments.map(a => (
                                        <button
                                            key={a._id}
                                            onClick={() => setSelectedAssignment(a)}
                                            className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all border ${selectedAssignment?._id === a._id
                                                ? 'btn-primary-blue border-transparent'
                                                : 'bg-white border-[#CBE0F7] text-[#3B4E66] hover:border-[#1F5A96] hover:text-[#1F5A96]'
                                                }`}
                                        >
                                            {a.title} • {a.maxPoints || 100} pts
                                        </button>
                                    ))}
                                </div>
                            )}

                            <div className="mt-6">
                                {selectedAssignment ? (
                                    <div className="space-y-4">
                                        <div className="flex items-center justify-between text-xs text-slate-500 border-b border-slate-50 pb-2">
                                            <div className="flex items-center gap-3">
                                                <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> Due {new Date(selectedAssignment.dueDate).toLocaleDateString()}</span>
                                                <span>•</span>
                                                <span>{selectedAssignment.maxPoints || 100} points</span>
                                                <span>•</span>
                                                <span>{submissions.length} submissions</span>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => setDeleteConfirm({ isOpen: true, type: 'assignment', id: selectedAssignment._id })}
                                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-50 text-rose-600 text-xs font-semibold hover:bg-rose-100 transition-colors"
                                            >
                                                <Trash2 className="w-3.5 h-3.5" />
                                                Delete
                                            </button>
                                        </div>

                                        {/* Description and Attachments details */}
                                        {selectedAssignment.description && (
                                            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
                                                <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Instructions</p>
                                                <p className="text-sm text-slate-700 whitespace-pre-wrap">{selectedAssignment.description}</p>
                                            </div>
                                        )}

                                        {selectedAssignment.attachments && selectedAssignment.attachments.length > 0 && (
                                            <div className="space-y-2 p-1">
                                                <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Reference Attachments</p>
                                                <div className="flex flex-wrap gap-2">
                                                    {selectedAssignment.attachments.map((att, idx) => (
                                                        <button
                                                            key={idx}
                                                            type="button"
                                                            onClick={() => setSelectedMaterial({
                                                                _id: att._id,
                                                                assignmentId: selectedAssignment._id,
                                                                title: att.title || `Attachment ${idx + 1}`,
                                                                fileUrl: att.url,
                                                                isAttachment: true
                                                            })}
                                                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-slate-200 hover:border-cyan-200 hover:bg-cyan-50/30 text-slate-700 text-xs font-semibold transition-all shadow-sm"
                                                        >
                                                            <ExternalLink className="w-3.5 h-3.5 text-cyan-600" />
                                                            <span className="truncate max-w-[180px]">{att.title || `Attachment ${idx + 1}`}</span>
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>
                                        )}

                                        <div className="space-y-2 max-h-80 overflow-y-auto pr-2">
                                            {loadingSubmissions ? (
                                                <div className="flex justify-center py-10">
                                                    <Loader2 className="w-6 h-6 animate-spin text-cyan-600" />
                                                </div>
                                            ) : submissions.length === 0 ? (
                                                <div className="text-center py-10 bg-slate-50 rounded-2xl border border-dashed border-slate-100">
                                                    <p className="text-xs text-slate-400">No submissions yet for this task.</p>
                                                </div>
                                            ) : (
                                                submissions.map((s) => (
                                                    <div
                                                        key={s._id}
                                                        className="flex flex-col gap-3 p-4 rounded-2xl bg-slate-50 border border-slate-100"
                                                    >
                                                        <div className="flex items-start justify-between">
                                                            <div>
                                                                <p className="text-sm font-bold text-slate-900">{s.student?.name}</p>
                                                                <p className="text-[10px] text-slate-500">{s.student?.uniqueId} • Submitted {new Date(s.submittedAt).toLocaleDateString()}</p>
                                                            </div>
                                                            <div className="flex items-center gap-2">
                                                                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${s.status === 'Graded' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
                                                                    {s.status}
                                                                </span>
                                                                <button
                                                                    onClick={() => setPreviewSubmission(s)}
                                                                    className="inline-flex items-center gap-1.5 p-1.5 rounded-lg bg-white border border-slate-200 text-slate-600 hover:text-cyan-600 transition-colors"
                                                                    title="Preview submission"
                                                                >
                                                                    <ExternalLink className="w-3.5 h-3.5" />
                                                                    <span className="text-[10px] font-bold">View</span>
                                                                </button>
                                                            </div>
                                                        </div>

                                                        {s.status === 'Graded' ? (
                                                            <div className="p-3 bg-white rounded-xl border border-slate-100">
                                                                <div className="flex items-center justify-between mb-1">
                                                                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                                                                        Result: {getSubmissionScore(s) || 0}/{selectedAssignment?.maxPoints || 100}
                                                                    </span>
                                                                    <button onClick={() => { setGradingSubmission(s); setGradeData({ score: getSubmissionScore(s), feedback: s.feedback }); }} className="text-[10px] font-bold text-cyan-600 hover:underline">Edit</button>
                                                                </div>
                                                                <p className="text-xs text-slate-600 italic">"{s.feedback}"</p>
                                                            </div>
                                                        ) : (
                                                            <button
                                                                onClick={() => setGradingSubmission(s)}
                                                                className="text-xs font-bold text-cyan-600 hover:underline text-left w-fit"
                                                            >
                                                                Grade this student →
                                                            </button>
                                                        )}
                                                    </div>
                                                ))
                                            )}
                                        </div>
                                    </div>
                                ) : !loadingAssignments && (
                                    <div className="text-center py-10">
                                        <p className="text-sm text-slate-400">Select an assignment to view submissions.</p>
                                    </div>
                                )}
                            </div>
                        </section>
                    )}

                    {/* Grading Modal */}
                    {gradingSubmission && (
                        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300">
                            <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl p-6 md:p-8 space-y-6 animate-in zoom-in-95 duration-300">
                                <div>
                                    <h3 className="text-xl font-bold text-slate-900">Grade Homework</h3>
                                    <p className="text-sm text-slate-500">Student: {gradingSubmission.student?.name}</p>
                                    <p className="text-xs text-slate-400 mt-1">
                                        Grade out of {selectedAssignment?.maxPoints || 100} points
                                    </p>
                                </div>

                                <div className="flex items-center justify-between gap-3 rounded-2xl border border-slate-100 bg-slate-50 p-3">
                                    <div className="min-w-0">
                                        <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Submission file</p>
                                        <p className="text-xs text-slate-500 truncate">{gradingSubmission.fileName || "student submission"}</p>
                                    </div>
                                    <button
                                        onClick={() => setPreviewSubmission(gradingSubmission)}
                                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 text-xs font-semibold hover:border-cyan-200 hover:text-cyan-700 transition-colors"
                                    >
                                        <ExternalLink className="w-3.5 h-3.5" />
                                        View
                                    </button>
                                </div>

                                <form onSubmit={handleGradeSubmission} className="space-y-4">
                                    <div className="space-y-1.5">
                                        <label className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">Score</label>
                                        <input
                                            type="number"
                                            min="0"
                                            max={selectedAssignment?.maxPoints || 100}
                                            required
                                            value={gradeData.score}
                                            onChange={(e) => setGradeData({ ...gradeData, score: e.target.value })}
                                            placeholder={`0 - ${selectedAssignment?.maxPoints || 100}`}
                                            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-cyan-500 text-sm"
                                        />
                                    </div>
                                    <div className="space-y-1.5">
                                        <label className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">Feedback</label>
                                        <textarea
                                            value={gradeData.feedback}
                                            onChange={(e) => setGradeData({ ...gradeData, feedback: e.target.value })}
                                            rows={4}
                                            placeholder="Enter student feedback..."
                                            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-cyan-500 text-sm"
                                        />
                                    </div>

                                    <div className="flex gap-3 pt-2">
                                        <button
                                            type="button"
                                            onClick={() => setGradingSubmission(null)}
                                            className="flex-1 py-3 rounded-xl bg-slate-100 text-slate-600 font-bold text-sm hover:bg-slate-200"
                                        >
                                            Cancel
                                        </button>
                                        <button
                                            type="submit"
                                            disabled={isGrading}
                                            className="btn-primary-blue flex-[2] py-3 rounded-xl font-bold text-sm disabled:opacity-50"
                                        >
                                            {isGrading ? "Saving..." : "Save Grade"}
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </div>
                    )}

                    {/* Delete Confirmation Modal */}
                    {deleteConfirm.isOpen && (
                        <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300">
                            <div className="bg-white w-full max-w-sm rounded-3xl shadow-2xl p-6 md:p-8 space-y-6 animate-in zoom-in-95 duration-300 text-center">
                                <div className="w-16 h-16 bg-rose-100 text-rose-600 rounded-full flex items-center justify-center mx-auto mb-4">
                                    <AlertCircle className="w-8 h-8" />
                                </div>
                                <div>
                                    <h3 className="text-xl font-bold text-slate-900">Confirm Deletion</h3>
                                    <p className="text-sm text-slate-500 mt-2">
                                        {deleteConfirm.type === 'lecture'
                                            ? "Are you sure you want to delete this lecture note? This action cannot be undone."
                                            : "Are you sure you want to delete this assignment? All associated student submissions will also be permanently deleted."}
                                    </p>
                                </div>
                                <div className="flex gap-3 pt-4">
                                    <button
                                        type="button"
                                        onClick={() => setDeleteConfirm({ isOpen: false, type: null, id: null })}
                                        className="flex-1 py-3 rounded-xl bg-slate-100 text-slate-700 font-bold text-sm hover:bg-slate-200 transition-colors"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            if (deleteConfirm.type === 'lecture') {
                                                executeDeleteLecture(deleteConfirm.id);
                                            } else {
                                                executeDeleteAssignment(deleteConfirm.id);
                                            }
                                        }}
                                        className="flex-1 py-3 rounded-xl bg-rose-600 text-white font-bold text-sm shadow-lg shadow-rose-600/20 hover:bg-rose-700 transition-colors"
                                    >
                                        Delete
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

                    {previewSubmission && (
                        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-sm">
                            <div className="w-full max-w-5xl h-[85vh] rounded-[2rem] bg-white shadow-2xl overflow-hidden flex flex-col">
                                <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-slate-100">
                                    <div className="min-w-0">
                                        <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Preview submission</p>
                                        <p className="text-sm font-semibold text-slate-900 truncate">
                                            {previewSubmission.fileName || previewSubmission.student?.name || "Submission"}
                                        </p>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => setPreviewSubmission(null)}
                                        className="px-3 py-2 rounded-xl bg-slate-100 text-slate-700 text-sm font-semibold hover:bg-slate-200 transition-colors"
                                    >
                                        Close
                                    </button>
                                </div>
                                <div className="flex-1 relative bg-slate-50">
                                    {previewLoading ? (
                                        <div className="absolute inset-0 flex items-center justify-center text-slate-500 text-sm">
                                            Loading preview...
                                        </div>
                                    ) : previewError ? (
                                        <div className="absolute inset-0 flex items-center justify-center p-6 text-center text-rose-600 text-sm">
                                            {previewError}
                                        </div>
                                    ) : (
                                        <object
                                            title="Submission preview"
                                            data={previewUrl || undefined}
                                            type="application/pdf"
                                            className="w-full h-full"
                                        >
                                            <div className="p-6 text-center text-slate-500 text-sm">
                                                Your browser can't display this file inline. Use the close button and try again.
                                            </div>
                                        </object>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Lecture/Resource Preview Modal */}
                    {selectedMaterial && (
                        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300">
                            <div className="bg-white rounded-[2rem] shadow-2xl w-full max-w-5xl h-[85vh] flex flex-col overflow-hidden animate-in zoom-in-95 duration-300">
                                <div className="flex items-center justify-between p-4 md:p-6 border-b border-slate-100">
                                    <div className="flex items-center gap-4">
                                        <div className="w-10 h-10 rounded-xl bg-cyan-50 flex items-center justify-center">
                                            <BookOpen className="w-5 h-5 text-cyan-600" />
                                        </div>
                                        <div>
                                            <h3 className="font-bold text-slate-900 leading-tight">{selectedMaterial.title}</h3>
                                            <p className="text-xs text-slate-500">{selectedMaterial.isLecture ? "Lecture Note" : "Resource"}</p>
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => setSelectedMaterial(null)}
                                        className="p-2 rounded-xl hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors"
                                    >
                                        <X className="w-6 h-6" />
                                    </button>
                                </div>

                                <div className="flex-1 bg-slate-50 relative overflow-hidden">
                                    {(() => {
                                        const rawUrl = selectedMaterial.fileUrl || selectedMaterial.url || "";
                                        const token = user?.token || "";

                                        const normalizeUrl = (inputUrl) => {
                                            if (!inputUrl) return "";
                                            if (/^(blob:|data:)/i.test(inputUrl)) return inputUrl;
                                            if (inputUrl.startsWith("/")) return `${getApiUrl()}${inputUrl}`;
                                            return inputUrl;
                                        };

                                        const addTokenIfMissing = (inputUrl) => {
                                            const normalized = normalizeUrl(inputUrl);
                                            if (!normalized || !token) return normalized;
                                            if (normalized.includes("token=")) return normalized;
                                            if (!normalized.startsWith(getApiUrl())) return normalized;
                                            return `${normalized}${normalized.includes("?") ? "&" : "?"}token=${encodeURIComponent(token)}`;
                                        };

                                        const inferExt = (inputUrl, title) => {
                                            const cleaned = (inputUrl || "").split("?")[0];
                                            const lastSegment = cleaned.split("/").pop() || "";
                                            const fromUrl = lastSegment.includes(".") ? lastSegment.split(".").pop().toLowerCase() : "";
                                            if (fromUrl) return fromUrl;

                                            const t = (title || "").split("?")[0];
                                            const fromTitle = t.includes(".") ? t.split(".").pop().toLowerCase() : "";
                                            return fromTitle;
                                        };

                                        const lectureNoteId = selectedMaterial?._id || selectedMaterial?.id || "";
                                        const lectureProxyUrl = (selectedMaterial.isLecture && classroom?._id && lectureNoteId)
                                            ? `${getApiUrl()}/classrooms/view-note/${classroom?._id}/${lectureNoteId}?token=${encodeURIComponent(token)}`
                                            : "";
                                        const lecturePreviewPdfUrl = (selectedMaterial.isLecture && classroom?._id && lectureNoteId)
                                            ? `${getApiUrl()}/classrooms/view-note/${classroom?._id}/${lectureNoteId}/preview.pdf?token=${encodeURIComponent(token)}`
                                            : "";

                                        const publicUrl = normalizeUrl(rawUrl);
                                        const authedApiUrl = addTokenIfMissing(rawUrl);

                                        const urlExt = inferExt(publicUrl, selectedMaterial.title) || inferExt(lectureProxyUrl, selectedMaterial.title);

                                        const url = selectedMaterial.isLecture ? (lectureProxyUrl || publicUrl) : (authedApiUrl || publicUrl);

                                        if (selectedMaterial.isLecture && lecturePreviewPdfUrl) {
                                            return (
                                                <iframe
                                                    src={lecturePreviewPdfUrl}
                                                    title={selectedMaterial.title}
                                                    className="w-full h-full border-none bg-white"
                                                />
                                            );
                                        }

                                        // Enhanced detection
                                        const isPdf = urlExt === 'pdf' ||
                                            (selectedMaterial.fileType || "").toLowerCase() === 'pdf' ||
                                            (selectedMaterial.title || "").toLowerCase().endsWith(".pdf") ||
                                            (url || rawUrl).toLowerCase().includes('.pdf');
                                        const isImg = ['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(urlExt) ||
                                            ['image/jpeg', 'image/png', 'image/jpg'].includes(selectedMaterial.fileType) ||
                                            /\.(jpe?g|png|gif|webp)(\?|$)/i.test(url || rawUrl) ||
                                            /\.(jpe?g|png|gif|webp)$/i.test((selectedMaterial.title || "").split('?')[0]);
                                        const isOffice = ['ppt', 'pptx', 'doc', 'docx', 'xls', 'xlsx'].includes(urlExt) ||
                                            (selectedMaterial.fileType || "").toLowerCase().includes('presentation') ||
                                            (selectedMaterial.fileType || "").toLowerCase().includes('wordprocessingml') ||
                                            /\.(pptx?|docx?|xlsx?)$/i.test((selectedMaterial.title || "").split('?')[0]);

                                        if (isPdf) {
                                            const previewPdfUrl = selectedMaterial.isAttachment
                                                ? `${getApiUrl()}/assignments/${selectedMaterial.assignmentId}/attachments/${selectedMaterial._id}/view?token=${user?.token}`
                                                : selectedMaterial.isSubmission
                                                    ? url
                                                    : `${getApiUrl()}/classrooms/view-note/${classroom._id}/${selectedMaterial._id}/preview.pdf?token=${user?.token}`;
                                            return (
                                                <iframe
                                                    src={previewPdfUrl}
                                                    title={selectedMaterial.title}
                                                    className="w-full h-full border-none bg-white"
                                                />
                                            );
                                        } else if (isImg) {
                                            const imgSrc = selectedMaterial.isAttachment
                                                ? `${getApiUrl()}/assignments/${selectedMaterial.assignmentId}/attachments/${selectedMaterial._id}/view?token=${user?.token}`
                                                : selectedMaterial.isSubmission
                                                    ? url
                                                    : lectureProxyUrl || url || `${getApiUrl()}/classrooms/view-note/${classroom._id}/${selectedMaterial._id}?token=${user?.token}`;
                                            return (
                                                <div className="w-full h-full flex items-center justify-center p-8 bg-white overflow-auto">
                                                    <img
                                                        src={imgSrc}
                                                        alt={selectedMaterial.title}
                                                        className="max-w-full max-h-full object-contain rounded-xl shadow-lg"
                                                    />
                                                </div>
                                            );
                                        } else if (isOffice || (publicUrl || url || rawUrl).toLowerCase().includes('.ppt') || (publicUrl || url || rawUrl).toLowerCase().includes('.doc') || (publicUrl || url || rawUrl).toLowerCase().includes('.xls')) {
                                            const directUrl = (publicUrl || url || rawUrl).replace('http://', 'https://');
                                            const googleUrl = `https://docs.google.com/viewer?url=${encodeURIComponent(directUrl)}&embedded=true`;
                                            return (
                                                <iframe
                                                    src={googleUrl}
                                                    title={selectedMaterial.title}
                                                    className="w-full h-full border-none bg-white"
                                                />
                                            );
                                        } else {
                                            return (
                                                <div className="w-full h-full flex flex-col items-center justify-center p-8 bg-white text-center">
                                                    <div className="w-20 h-20 rounded-full bg-slate-50 flex items-center justify-center mb-4">
                                                        <FileCheck className="w-10 h-10 text-cyan-600" />
                                                    </div>
                                                    <h4 className="text-lg font-bold text-slate-900">Preview Not Supported</h4>
                                                    <p className="text-sm text-slate-500 max-w-xs mt-2">
                                                        This file type cannot be previewed directly.
                                                        You can try opening it in a new tab or downloading it.
                                                    </p>
                                                    <div className="flex gap-4 mt-6">
                                                        <a
                                                            href={publicUrl || url || rawUrl}
                                                            target="_blank"
                                                            rel="noreferrer"
                                                            className={`px-6 py-3 rounded-xl font-bold text-sm ${publicUrl || url || rawUrl ? "bg-cyan-600 text-white" : "bg-slate-200 text-slate-400 pointer-events-none"}`}
                                                        >
                                                            Open in New Tab
                                                        </a>
                                                        <a
                                                            href={`${(publicUrl || url || rawUrl)}${(publicUrl || url || rawUrl).includes('?') ? '&' : '?'}download=true`}
                                                            className={`px-6 py-3 rounded-xl font-bold text-sm hover:bg-slate-200 transition-colors ${publicUrl || url || rawUrl ? "bg-slate-100 text-slate-700" : "bg-slate-200 text-slate-400 pointer-events-none"}`}
                                                        >
                                                            Download
                                                        </a>
                                                    </div>
                                                </div>
                                            );
                                        }
                                    })()}
                                </div>

                                <div className="p-4 md:p-6 border-t border-[#DCE7F5] flex items-center justify-end gap-3 bg-white">
                                    <button
                                        onClick={() => setSelectedMaterial(null)}
                                        className="btn-primary-blue px-6 py-2.5 rounded-xl text-xs font-bold"
                                    >
                                        Close Preview
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

                </div>

                <div className="space-y-8">
                    {/* Classroom Lesson Tracking & Progress */}
                    {!isEZone && (
                        <aside className="glass-panel rounded-3xl border-[#DCE7F5] p-6 md:p-8 space-y-6">
                            <div>
                                <h3 className="text-base font-semibold text-[#0B1F3A] flex items-center gap-2">
                                    <FileSpreadsheet className="w-4 h-4 text-[#1F5A96]" />
                                    Lesson Log & Progress
                                </h3>
                                <p className="text-sm text-[#3B4E66] mt-1">
                                    Track classroom coverage and hours
                                </p>
                            </div>

                            {loadingLessons ? (
                                <div className="text-center py-5 text-sm text-[#3B4E66]">Loading lesson logs...</div>
                            ) : (
                                <div className="space-y-4">
                                    {/* Summary Mini Cards */}
                                    <div className="grid grid-cols-2 gap-3">
                                        <div className="p-3 bg-white/75 rounded-2xl border border-[#DCE7F5] text-center">
                                            <p className="text-lg font-black text-[#0B1F3A]">{classTotalHours} Hrs</p>
                                            <p className="text-[10px] font-bold text-[#3D6898] uppercase tracking-wider">Total Taught</p>
                                        </div>
                                        <div className="p-3 bg-white/75 rounded-2xl border border-[#DCE7F5] text-center">
                                            <p className="text-lg font-black text-[#0B1F3A]">{myLessonReports.length}</p>
                                            <p className="text-[10px] font-bold text-[#3D6898] uppercase tracking-wider">Classes Logged</p>
                                        </div>
                                    </div>

                                    {/* Recent Timeline/Logs */}
                                    <div>
                                        <h4 className="text-[10px] font-bold text-[#3D6898] uppercase tracking-wider mb-3">Recent Lessons</h4>
                                        {myLessonReports.length === 0 ? (
                                            <div className="text-center py-6 glass-subtle rounded-2xl border border-dashed border-[#CBE0F7]">
                                                <p className="text-xs text-[#3B4E66] font-medium">No lessons logged for this class.</p>
                                                <button
                                                    onClick={() => navigate(classroom?.name ? `/teacher/lesson-tracker?classroom=${encodeURIComponent(classroom.name)}` : "/teacher/lesson-tracker")}
                                                    className="text-xs text-[#1F5A96] font-bold hover:underline mt-2 inline-block"
                                                >
                                                    Log first lesson
                                                </button>
                                            </div>
                                        ) : (
                                            <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
                                                {myLessonReports.slice(0, 5).map((rep) => (
                                                    <div
                                                        key={rep._id || rep.id}
                                                        className="p-3 bg-white/75 hover:bg-[#EEF6FF]/70 border border-[#DCE7F5] rounded-xl transition-all"
                                                    >
                                                        <div className="flex justify-between items-start gap-2 mb-1.5">
                                                            <span className="text-[10px] font-bold text-[#3D6898]">
                                                                {new Date(rep.date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })}
                                                            </span>
                                                            <span className="text-[9px] font-extrabold bg-[#EEF6FF] text-[#1F5A96] px-1.5 py-0.5 rounded-md border border-[#CBE0F7]">
                                                                {rep.duration}
                                                            </span>
                                                        </div>
                                                        <p className="text-xs font-bold text-[#0B1F3A] line-clamp-1">{rep.chapter}</p>
                                                        <p className="text-[11px] text-[#3B4E66] line-clamp-1">{rep.topic}</p>
                                                        {rep.remark && (
                                                            <p className="text-[10px] text-[#3D6898] italic mt-1 border-t border-[#DCE7F5] pt-1">
                                                                "{rep.remark}"
                                                            </p>
                                                        )}
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}
                        </aside>
                    )}

                    {/* Students in class */}
                    <aside className="glass-panel rounded-3xl border-[#DCE7F5] p-6 md:p-8 space-y-6">
                        <div>
                            <h3 className="text-base font-semibold text-[#0B1F3A] flex items-center gap-2">
                                <Users className="w-4 h-4 text-[#1F5A96]" />
                                Students in this class
                            </h3>
                            <p className="text-sm text-[#3B4E66] mt-1">
                                {students.length} students enrolled
                            </p>
                        </div>

                        {loadingStudents ? (
                            <div className="text-center py-5 text-sm text-[#3B4E66]">Loading students...</div>
                        ) : students.length === 0 ? (
                            <div className="text-center py-6 glass-subtle rounded-2xl border border-dashed border-[#CBE0F7]">
                                <Users className="w-8 h-8 text-[#3D6898]/50 mx-auto mb-2" />
                                <p className="text-sm text-[#3B4E66] font-medium">No students enrolled</p>
                            </div>
                        ) : (
                            <div className="space-y-2 max-h-80 overflow-y-auto pr-2">
                                {students.map((s) => (
                                    <div
                                        key={s._id || s.id}
                                        className="flex items-center justify-between gap-3 p-3 rounded-xl hover:bg-[#EEF6FF] border border-transparent hover:border-[#CBE0F7] transition-colors group"
                                    >
                                        <div className="w-9 h-9 rounded-full bg-[#EEF6FF] flex items-center justify-center text-sm font-bold text-[#1F5A96] shadow-sm border border-[#CBE0F7] group-hover:scale-105 transition-transform" title={s.email}>
                                            {(s.name || "?")[0].toUpperCase()}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="text-sm font-bold text-[#0B1F3A] truncate">
                                                {s.name}
                                            </p>
                                            <p className="text-[10px] text-[#3D6898] font-medium uppercase tracking-wider">
                                                {s.uniqueId || "Student"}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </aside>
                </div>
            </div>
        </div>
    );
};

export default TeacherClassroom;
