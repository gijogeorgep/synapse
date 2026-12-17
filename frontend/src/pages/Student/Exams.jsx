import { useState, useEffect, useMemo } from "react";
import { createPortal } from "react-dom";
import toast from "react-hot-toast";
import { useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { Clock, CheckCircle2, FileText, PlayCircle, Award, X, ChevronRight, ChevronLeft, Shield, AlertCircle, Trophy, Medal, Grid, Eye, Lock, Check, XCircle, HelpCircle } from "lucide-react";
import { getExams, getQuestions, submitExamResult, getMyResults } from "../../api/services";
import apiClient from "../../api/apiClient";
import FormattedText from "../../components/Shared/FormattedText";


const StudentExams = () => {
    const { user } = useAuth();
    const location = useLocation();
    const [upcomingExams, setUpcomingExams] = useState([]);
    const [completedExams, setCompletedExams] = useState([]);
    const [loading, setLoading] = useState(true);
    const [loadingResults, setLoadingResults] = useState(true);
    const [activeTab, setActiveTab] = useState("all");

    // Exam Player State
    const [activeExam, setActiveExam] = useState(null);
    const [questions, setQuestions] = useState([]);
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [selectedAnswers, setSelectedAnswers] = useState({});
    const [questionStatuses, setQuestionStatuses] = useState({});
    const [timeLeft, setTimeLeft] = useState(0);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [examResult, setExamResult] = useState(null);
    const [violationCount, setViolationCount] = useState(0);
    const [isViolationOverlay, setIsViolationOverlay] = useState(false);
    const [isInstructionsOpen, setIsInstructionsOpen] = useState(false);
    const [pendingExam, setPendingExam] = useState(null);
    const [mobileExamView, setMobileExamView] = useState("question"); // 'question' | 'palette'

    // Ranklist State
    const [ranklistModal, setRanklistModal] = useState(null); // { examId, examTitle, totalMarks, totalParticipants, ranklist }
    const [ranklistLoading, setRanklistLoading] = useState(false);

    // Answer Key Review Modal State
    const [reviewModal, setReviewModal] = useState(null); // { result, questions, currentIndex, activeSection }
    const [reviewLoading, setReviewLoading] = useState(false);

    // Patterned Exam Player State
    const [activeSectionName, setActiveSectionName] = useState("");

    const getStudentAnswerForQuestion = (reviewResult, questionId) => {
        if (!reviewResult?.answers || !Array.isArray(reviewResult.answers)) return null;
        return reviewResult.answers.find(a => {
            const qId = typeof a.questionId === 'object' ? a.questionId?._id : a.questionId;
            return qId?.toString() === questionId?.toString();
        });
    };

    const handleOpenAnswerKey = async (result) => {
        if (result.exam?.showAnswerKey === false) {
            toast.error("The answer key for this exam has been disabled by the admin/teacher.");
            return;
        }
        setReviewLoading(true);
        try {
            const examId = result.exam?._id || result.exam;
            if (!examId) {
                toast.error("Exam details not available.");
                return;
            }
            const qData = await getQuestions(examId);
            const loadedQuestions = Array.isArray(qData) ? qData : [];
            setReviewModal({
                result,
                questions: loadedQuestions,
                currentIndex: 0,
                activeSection: loadedQuestions[0]?.sectionName || result.exam?.sections?.[0]?.name || "",
            });
        } catch (error) {
            toast.error("Failed to load answer key: " + (error.message || error));
        } finally {
            setReviewLoading(false);
        }
    };

    useEffect(() => {
        const fetchExams = async () => {
            try {
                // Fetch real student results
                const resultsData = await getMyResults();
                const filteredResults = (Array.isArray(resultsData) ? resultsData : []).filter(r => r.exam);
                setCompletedExams(filteredResults);

                const submittedExamIds = new Set(
                    filteredResults
                        .map((result) => result.exam?._id)
                        .filter(Boolean)
                );

                // Fetch all active exams and hide already submitted ones
                const data = await getExams();
                const availableExams = Array.isArray(data)
                    ? data.filter((exam) => !submittedExamIds.has(exam._id))
                    : [];
                setUpcomingExams(availableExams);

                // If we navigated here with a specific exam to start, 
                // handle it immediately after data is fetched.
                if (location.state?.startExamId) {
                    const exam = availableExams.find(e => e._id === location.state.startExamId);
                    if (exam) handleStartExam(exam);
                }
            } catch (error) {
                console.error("Error fetching exams:", error);
            } finally {
                setLoading(false);
                setLoadingResults(false);
            }
        };
        fetchExams();
    }, [user, location.state]);

    const filteredExams = upcomingExams.filter(e => {
        if (activeTab === "all") return true;

        const isOfficial = !e.teacher || e.teacher.role === 'admin' || e.teacher.role === 'superadmin' || e.examType === 'official';

        if (activeTab === "official") {
            return isOfficial;
        }
        if (activeTab === "subject-wise") {
            return !isOfficial;
        }
        return true;
    });

    const enterFullscreen = () => {
        const docElm = document.documentElement;
        if (docElm.requestFullscreen) {
            docElm.requestFullscreen();
        } else if (docElm.mozRequestFullScreen) {
            docElm.mozRequestFullScreen();
        } else if (docElm.webkitRequestFullScreen) {
            docElm.webkitRequestFullScreen();
        } else if (docElm.msRequestFullscreen) {
            docElm.msRequestFullscreen();
        }
    };

    const handleStartExam = (exam) => {
        setPendingExam(exam);
        setIsInstructionsOpen(true);
    };

    const groupQuestionsBySections = (qs, sections = []) => {
        if (!Array.isArray(qs) || qs.length === 0) return [];
        const buckets = new Map();
        if (Array.isArray(sections)) {
            sections.forEach((sec) => {
                if (sec?.name && !buckets.has(sec.name)) buckets.set(sec.name, []);
            });
        }
        qs.forEach((q) => {
            const key = q?.sectionName || "__default__";
            if (!buckets.has(key)) buckets.set(key, []);
            buckets.get(key).push(q);
        });
        return Array.from(buckets.values()).flat();
    };

    const confirmStartExam = async () => {
        if (!pendingExam) return;
        const exam = pendingExam;
        setIsInstructionsOpen(false);
        setLoading(true);
        try {
            const rawQs = await getQuestions(exam._id);
            const qs = groupQuestionsBySections(rawQs, exam.sections);
            setQuestions(qs);
            setActiveExam(exam);
            setTimeLeft(exam.duration * 60);
            setCurrentQuestionIndex(0);
            setSelectedAnswers({});
            setQuestionStatuses({});
            setExamResult(null);
            setViolationCount(0);

            // Set initial Section focus if applicable
            if (exam.sections && exam.sections.length > 0) {
                setActiveSectionName(exam.sections[0].name);
            } else if (exam.isNeetPattern) {
                setActiveSectionName("Physics"); // Fallback
            } else if (exam.isNetPattern) {
                setActiveSectionName("Part A"); // Fallback
            }

            // Request Fullscreen
            try {
                enterFullscreen();
            } catch (err) {
                console.warn("Fullscreen request failed", err);
            }
            // Infer sections for older exams that were created without sections
            if ((!exam.sections || exam.sections.length === 0) && qs.some(q => q.sectionName)) {
                const names = [...new Set(qs.map(q => q.sectionName).filter(Boolean))];
                const generatedSections = names.map((name) => ({
                    name,
                    totalQuestions: qs.filter(q => q.sectionName === name).length,
                    attendQuestions: qs.filter(q => q.sectionName === name).length,
                }));
                setActiveExam((prev) => ({ ...prev, sections: generatedSections }));
                setActiveSectionName(names[0] || "");
                console.debug("Inferred sections for existing exam:", generatedSections);
            }
        } catch (error) {
            toast.error("Error starting exam: " + error);
        } finally {
            setLoading(false);
            setPendingExam(null);
        }
    };

    const handleReviewExam = async (result) => {
        setLoading(true);
        try {
            const rawQs = await getQuestions(result.exam._id);
            const qs = groupQuestionsBySections(rawQs, result.exam.sections);
            setQuestions(qs);
            setActiveExam(result.exam);
            if ((!result.exam.sections || result.exam.sections.length === 0) && qs.some(q => q.sectionName)) {
                const names = [...new Set(qs.map(q => q.sectionName).filter(Boolean))];
                const generatedSections = names.map((name) => ({
                    name,
                    totalQuestions: qs.filter(q => q.sectionName === name).length,
                    attendQuestions: qs.filter(q => q.sectionName === name).length,
                }));
                setActiveExam((prev) => ({ ...prev, sections: generatedSections }));
                setActiveSectionName(names[0] || "");
                console.debug("Inferred sections for existing exam review:", generatedSections);
            }
            setExamResult(result);
            setQuestionStatuses({});
        } catch (error) {
            toast.error("Error loading review: " + (error.message || error));
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        let timer;
        if (activeExam && timeLeft > 0 && !examResult) {
            timer = setInterval(() => {
                setTimeLeft((prev) => prev - 1);
            }, 1000);
        } else if (timeLeft === 0 && activeExam && !examResult) {
            handleSubmitExam("Time Up");
        }
        return () => clearInterval(timer);
    }, [activeExam, timeLeft, examResult]);

    // Proctoring Logic & Integrity
    useEffect(() => {
        if (!activeExam || examResult) return;

        const handleVisibilityChange = () => {
            if (document.hidden) {
                handleViolation("Tab/Window Switch");
            }
        };

        const handleBlur = () => {
            handleViolation("Lost Focus");
        };

        const handleFullscreenChange = () => {
            if (!document.fullscreenElement && !activeExam?.isManualExit && !examResult) {
                handleViolation("Exited Fullscreen");
            }
        };

        const handleBeforeUnload = (e) => {
            e.preventDefault();
            e.returnValue = ''; // Standard for modern browsers to show a 'Leave site?' dialog
        };

        const handleContextMenu = (e) => e.preventDefault();
        const handleCopyPaste = (e) => {
            toast.error("Copy/Paste is disabled during exams!");
            e.preventDefault();
        };

        document.addEventListener("visibilitychange", handleVisibilityChange);
        window.addEventListener("blur", handleBlur);
        document.addEventListener("fullscreenchange", handleFullscreenChange);
        document.addEventListener("webkitfullscreenchange", handleFullscreenChange);
        document.addEventListener("mozfullscreenchange", handleFullscreenChange);
        document.addEventListener("MSFullscreenChange", handleFullscreenChange);
        window.addEventListener("beforeunload", handleBeforeUnload);
        document.addEventListener("contextmenu", handleContextMenu);
        document.addEventListener("copy", handleCopyPaste);
        document.addEventListener("paste", handleCopyPaste);

        return () => {
            document.removeEventListener("visibilitychange", handleVisibilityChange);
            window.removeEventListener("blur", handleBlur);
            document.removeEventListener("fullscreenchange", handleFullscreenChange);
            document.removeEventListener("webkitfullscreenchange", handleFullscreenChange);
            document.removeEventListener("mozfullscreenchange", handleFullscreenChange);
            document.removeEventListener("MSFullscreenChange", handleFullscreenChange);
            window.removeEventListener("beforeunload", handleBeforeUnload);
            document.removeEventListener("contextmenu", handleContextMenu);
            document.removeEventListener("copy", handleCopyPaste);
            document.removeEventListener("paste", handleCopyPaste);
        };
    }, [activeExam, examResult]);

    const handleViolation = (reason) => {
        if (examResult) return;

        setViolationCount((prev) => {
            const next = prev + 1;
            if (next >= 3) {
                toast.error(`Automated Submission: Multiple proctoring violations (${reason})`, { duration: 6000 });
                handleSubmitExam(`Locked out: ${reason}`);
            } else {
                toast.error(`WARNING: Proctoring Violation (${reason}) Detected! (${next}/3). Switching tabs is forbidden.`, { duration: 5000 });
                setIsViolationOverlay(true);
            }
            return next;
        });
    };

    const handleAnswerSelect = (questionId, optionIndex) => {
        // Section limit enforcement (e.g., NEET 45/50)
        const question = questions.find(q => q._id === questionId);
        if (question && selectedAnswers[questionId] === undefined) {
            const section = activeExam.sections?.find(s => s.name === question.sectionName);

            if (section && section.attendQuestions) {
                const attemptedInSection = Object.keys(selectedAnswers).filter(qId => {
                    const q = questions.find(qu => qu._id === qId);
                    return q && q.sectionName === section.name;
                }).length;

                if (attemptedInSection >= section.attendQuestions) {
                    toast.error(`You can only attempt ${section.attendQuestions} questions in ${section.name}.`);
                    return;
                }
            }
        }

        setSelectedAnswers({
            ...selectedAnswers,
            [questionId]: optionIndex,
        });
        setQuestionStatuses((prev) => ({
            ...prev,
            [questionId]: prev[questionId] === "markedForReview" || prev[questionId] === "answeredMarkedForReview"
                ? "answeredMarkedForReview"
                : "answered",
        }));
        console.debug("handleAnswerSelect:", { questionId, optionIndex, selectedAnswersBefore: selectedAnswers });
    };

    useEffect(() => {
        const questionId = questions[currentQuestionIndex]?._id;
        if (!activeExam || examResult || !questionId) return;

        setQuestionStatuses((prev) => {
            if (prev[questionId]) return prev;
            return { ...prev, [questionId]: "notAnswered" };
        });
    }, [activeExam, examResult, questions, currentQuestionIndex]);

    // Initialize statuses for all questions to avoid missing keys in counts
    useEffect(() => {
        if (!questions || questions.length === 0) return;
        setQuestionStatuses((prev) => {
            const next = { ...prev };
            let changed = false;
            questions.forEach((q) => {
                if (!q || !q._id) return;
                if (next[q._id] === undefined) {
                    next[q._id] = "notVisited";
                    changed = true;
                }
            });
            return changed ? next : prev;
        });
    }, [questions]);

    const getQuestionStatus = (questionId) => {
        const hasAnswer = selectedAnswers[questionId] !== undefined;
        const status = questionStatuses[questionId] || "notVisited";

        if (status === "markedForReview" || status === "answeredMarkedForReview") {
            return hasAnswer ? "answeredMarkedForReview" : "markedForReview";
        }
        if (hasAnswer) return "answered";
        return status;
    };

    const statusCounts = useMemo(() => {
        let visible = Array.isArray(questions) ? questions : [];
        if (activeExam?.sections?.length > 0 && activeSectionName) {
            visible = visible.filter((q) => q.sectionName === activeSectionName);
        }
        return visible.reduce((acc, q) => {
            const s = getQuestionStatus(q._id);
            acc[s] = (acc[s] || 0) + 1;
            return acc;
        }, {});
    }, [questions, selectedAnswers, questionStatuses, activeSectionName, activeExam]);
    console.debug("statusCounts:", statusCounts, { selectedAnswers, questionStatuses });

    // Standard CBT-style status config (JEE/NEET pattern)
    const statusConfig = {
        notVisited: {
            label: "Not Visited",
            // Gray square/circle — untouched questions
            buttonClass: "bg-white text-slate-500 border-2 border-slate-300 hover:border-slate-400",
            dotClass: "bg-slate-300",
            shape: "square",       // rendered as rounded-xl (square-ish)
            description: "You have not visited this question yet.",
        },
        notAnswered: {
            label: "Not Answered",
            // Red circle — visited but no answer given
            buttonClass: "bg-rose-600 text-white border-rose-600 hover:bg-rose-700",
            dotClass: "bg-rose-500",
            shape: "circle",
            description: "You visited this question but did not select any answer.",
        },
        answered: {
            label: "Answered",
            // Green circle — answered questions
            buttonClass: "bg-emerald-500 text-white border-emerald-500 hover:bg-emerald-600",
            dotClass: "bg-emerald-500",
            shape: "circle",
            description: "You have saved an answer for this question.",
        },
        markedForReview: {
            label: "Marked for Review",
            // Purple circle — flagged, no answer
            buttonClass: "bg-violet-600 text-white border-violet-600 hover:bg-violet-700",
            dotClass: "bg-violet-500",
            shape: "circle",
            description: "You marked this question for review but did NOT select any answer. It will be treated as unattempted.",
        },
        answeredMarkedForReview: {
            label: "Answered & Marked for Review",
            // Purple circle with green dot — answered but still flagged
            buttonClass: "bg-violet-600 text-white border-violet-600 hover:bg-violet-700",
            dotClass: "bg-emerald-400",
            shape: "circle-dot",
            description: "You selected an answer AND marked for review. This answer WILL be evaluated.",
        },
    };

    const clearCurrentAnswer = () => {
        const questionId = questions[currentQuestionIndex]?._id;
        if (!questionId) return;

        const newAnswers = { ...selectedAnswers };
        delete newAnswers[questionId];
        setSelectedAnswers(newAnswers);
        setQuestionStatuses((prev) => ({
            ...prev,
            [questionId]: prev[questionId] === "answeredMarkedForReview" ? "markedForReview" : "notAnswered",
        }));
    };

    const goToQuestionIndex = (idx) => {
        const clamped = Math.max(0, Math.min(idx, questions.length - 1));
        setCurrentQuestionIndex(clamped);
        const targetQ = questions[clamped];
        if (targetQ && activeExam?.sections?.length > 0 && targetQ.sectionName && targetQ.sectionName !== activeSectionName) {
            setActiveSectionName(targetQ.sectionName);
        }
    };

    const goToNextQuestion = () => {
        goToQuestionIndex(currentQuestionIndex + 1);
    };

    const goToPreviousQuestion = () => {
        goToQuestionIndex(currentQuestionIndex - 1);
    };

    const skipAndNext = () => {
        const questionId = questions[currentQuestionIndex]?._id;
        if (questionId && selectedAnswers[questionId] === undefined) {
            setQuestionStatuses((prev) => ({
                ...prev,
                [questionId]: prev[questionId] === "markedForReview" ? "markedForReview" : "notAnswered",
            }));
        }
        goToNextQuestion();
    };

    const markForReviewAndNext = () => {
        const questionId = questions[currentQuestionIndex]?._id;
        if (!questionId) return;

        setQuestionStatuses((prev) => ({
            ...prev,
            [questionId]: selectedAnswers[questionId] !== undefined ? "answeredMarkedForReview" : "markedForReview",
        }));
        goToNextQuestion();
    };

    const markCurrentForReview = () => {
        const questionId = questions[currentQuestionIndex]?._id;
        if (!questionId) return;

        setQuestionStatuses((prev) => ({
            ...prev,
            [questionId]: selectedAnswers[questionId] !== undefined ? "answeredMarkedForReview" : "markedForReview",
        }));
    };

    const handleSubmitExam = async (statusReason = "Normal") => {
        setIsSubmitting(true);
        try {
            const formattedAnswers = Object.entries(selectedAnswers).map(([qId, opt]) => ({
                questionId: qId,
                selectedOption: opt,
            }));
            const res = await submitExamResult(activeExam._id, {
                answers: formattedAnswers,
                timeTaken: activeExam.duration * 60 - timeLeft,
                submissionStatus: statusReason
            });
            setExamResult(res);
            setUpcomingExams((prev) => prev.filter((exam) => exam._id !== activeExam._id));
            setCompletedExams((prev) => [{ ...res, exam: activeExam }, ...prev]);

            // Exit fullscreen
            if (document.fullscreenElement) {
                document.exitFullscreen();
            }

            // Re-fetch questions with correct answers & explanations now that result exists
            try {
                const fullQuestions = await getQuestions(activeExam._id);
                setQuestions(fullQuestions);
            } catch (e) {
                console.warn("Could not re-fetch questions for review:", e);
            }
        } catch (error) {
            toast.error("Error submitting exam: " + (error.message || error));
        } finally {
            setIsSubmitting(false);
            setIsViolationOverlay(false);
        }
    };

    const formatTime = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, "0")}`;
    };

    return (
        <div className="space-y-10 animate-in fade-in slide-in-from-bottom-6 duration-700">
            <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                    <p className="text-xs font-semibold text-[#1F5A96] uppercase tracking-[0.16em] mb-1">
                        Exams & assessments
                    </p>
                    <h1 className="text-3xl md:text-4xl font-extrabold text-[#0B1F3A] tracking-tight">
                        Your exams overview
                    </h1>
                    <p className="mt-2 text-[#3B4E66]">
                        See upcoming tests, start available exams, and review your submitted scores.
                    </p>
                </div>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1.2fr)] gap-8">
                {/* Upcoming / Start exams */}
                <section className="glass-panel rounded-[2rem] border-[#DCE7F5] p-6 md:p-8 space-y-5">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <h2 className="text-lg font-semibold text-[#0B1F3A] flex items-center gap-2">
                            <Clock className="w-5 h-5 text-[#1F5A96]" />
                            Upcoming & active exams
                        </h2>

                        {/* Tab Switcher */}
                        <div className="flex items-center p-1 bg-[#EEF6FF] border border-[#DCE7F5] rounded-2xl w-fit">
                            <button
                                onClick={() => setActiveTab("all")}
                                className={`px-4 py-1.5 rounded-xl text-xs font-black transition-all ${activeTab === "all"
                                    ? 'bg-white text-[#1F5A96] shadow-sm'
                                    : 'text-[#3B4E66] hover:text-[#0B1F3A]'
                                    }`}
                            >
                                All
                            </button>
                            <button
                                onClick={() => setActiveTab("subject-wise")}
                                className={`px-4 py-1.5 rounded-xl text-xs font-black transition-all ${activeTab === "subject-wise"
                                    ? 'bg-white text-[#1F5A96] shadow-sm'
                                    : 'text-[#3B4E66] hover:text-[#0B1F3A]'
                                    }`}
                            >
                                Subject-wise
                            </button>
                            <button
                                onClick={() => setActiveTab("official")}
                                className={`px-4 py-1.5 rounded-xl text-xs font-black transition-all ${activeTab === "official"
                                    ? 'bg-white text-[#1F5A96] shadow-sm'
                                    : 'text-[#3B4E66] hover:text-[#0B1F3A]'
                                    }`}
                            >
                                Official
                            </button>
                        </div>
                    </div>

                    <div className="space-y-3">
                        {loading && !activeExam ? (
                            <div className="text-center py-10 text-[#3B4E66]">Loading exams...</div>
                        ) : filteredExams.length === 0 ? (
                            <div className="text-center py-10 text-[#3B4E66]">No {activeTab} exams available.</div>
                        ) : (
                            filteredExams.map((exam) => (
                                <div
                                    key={exam._id}
                                    className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-5 rounded-3xl bg-white/75 hover:bg-[#EEF6FF]/70 border border-[#DCE7F5] hover:border-[#CBE0F7] transition-colors"
                                >
                                    <div className="space-y-1">
                                        <p className="text-base font-bold text-[#0B1F3A]">
                                            {exam.title}
                                        </p>
                                        <p className="text-sm text-[#3B4E66]">
                                            {exam.subject} • {exam.duration} mins • {new Date(exam.date).toLocaleString()}
                                        </p>
                                    </div>
                                    <div className="flex flex-col items-end gap-2">
                                        {exam.examCategory !== 'practice' && new Date(exam.date) > new Date() ? (
                                            <span className="text-[10px] font-black text-rose-500 uppercase tracking-widest bg-rose-50 px-3 py-1 rounded-full border border-rose-100 italic">
                                                Starts at {new Date(exam.date).toLocaleTimeString()}
                                            </span>
                                        ) : (
                                            <button
                                                onClick={() => handleStartExam(exam)}
                                                className="btn-primary-blue inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-full text-sm font-bold"
                                            >
                                                <PlayCircle className="w-4 h-4" />
                                                <span>Start exam</span>
                                            </button>
                                        )}
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </section>

                {/* Submitted exams & marks placeholder */}
                <section className="glass-panel rounded-[2rem] border-[#DCE7F5] p-6 md:p-8 space-y-5">
                    <div className="flex items-center justify-between gap-4">
                        <h2 className="text-lg font-semibold text-[#0B1F3A] flex items-center gap-2">
                            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                            Submitted exams & results
                        </h2>
                    </div>

                    <div className="space-y-3">
                        {loadingResults ? (
                            <div className="text-center py-10 text-[#3B4E66]">Loading results...</div>
                        ) : completedExams.length === 0 ? (
                            <div className="text-center py-10 text-[#3B4E66]">No results found yet.</div>
                        ) : (
                            completedExams.map((result) => {
                                const calculatedTotal = result.exam?.totalMarks || (result.exam?.totalQuestions * (result.exam?.marksPerQuestion || 1));
                                const total = calculatedTotal > 0 ? calculatedTotal : (result.answers?.length || 1);
                                const percentage = (result.score / total) * 100;
                                let grade = 'F';
                                if (percentage >= 90) grade = 'A+';
                                else if (percentage >= 80) grade = 'A';
                                else if (percentage >= 70) grade = 'B';
                                else if (percentage >= 60) grade = 'C';
                                else if (percentage >= 50) grade = 'D';

                                return (
                                    <div
                                        key={result._id}
                                        className="flex items-center justify-between gap-4 p-4 rounded-2xl bg-white/75 hover:bg-[#EEF6FF]/60 border border-[#DCE7F5] hover:border-[#CBE0F7] transition-colors"
                                    >
                                        <div className="space-y-1">
                                            <p className="text-sm font-bold text-[#0B1F3A]">
                                                {result.exam?.title || "Exam"}
                                            </p>
                                            <p className="text-[10px] text-[#3B4E66] font-semibold uppercase tracking-wider flex items-center gap-2">
                                                <span>{result.exam?.subject || 'General'} • {new Date(result.createdAt).toLocaleDateString()}</span>
                                                {result.exam?.showAnswerKey === false && (
                                                    <span className="px-2 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200 text-[9px] font-bold">
                                                        Answer Key Hidden
                                                    </span>
                                                )}
                                            </p>
                                        </div>
                                        <div className="flex items-center gap-2 sm:gap-3 flex-wrap justify-end">
                                            <div className="text-right">
                                                <p className="text-[10px] font-bold text-[#3D6898] uppercase tracking-widest">
                                                    Score
                                                </p>
                                                <p className="text-sm font-black text-[#0B1F3A]">
                                                    {result.score}/{result.exam?.totalMarks || (result.exam?.totalQuestions * (result.exam?.marksPerQuestion || 1)) || 0}
                                                </p>
                                            </div>

                                            {result.exam?.showAnswerKey === false ? (
                                                <span className="px-3 py-1.5 rounded-xl bg-slate-100 text-slate-500 border border-slate-200 text-xs font-bold flex items-center gap-1.5 cursor-not-allowed" title="The admin/teacher has disabled answer key visibility for this exam">
                                                    <Lock className="w-3.5 h-3.5" />
                                                    Key Hidden
                                                </span>
                                            ) : (
                                                <button
                                                    onClick={() => handleOpenAnswerKey(result)}
                                                    className="px-3.5 py-1.5 bg-[#EEF6FF] text-[#1F5A96] text-xs font-bold rounded-xl hover:bg-[#E1EEFD] border border-[#CBE0F7] transition-all flex items-center gap-1.5 shadow-sm hover:scale-105"
                                                >
                                                    <Eye className="w-3.5 h-3.5 text-[#1F5A96]" />
                                                    Answer Key
                                                </button>
                                            )}

                                            <button
                                                onClick={async () => {
                                                    setRanklistLoading(true);
                                                    try {
                                                        const examId = result.exam?._id || result.exam;
                                                        if (!examId) {
                                                            toast.error("Exam details not available.");
                                                            return;
                                                        }
                                                        const data = await apiClient(`/exams/${examId}/results`);
                                                        setRanklistModal({ ...data, examId });
                                                    } catch (e) {
                                                        toast.error(e?.message || 'Failed to load ranklist');
                                                    } finally {
                                                        setRanklistLoading(false);
                                                    }
                                                }}
                                                className="px-3.5 py-1.5 bg-[#E1EEFD] text-[#0D356E] text-xs font-bold rounded-xl hover:bg-[#CBE2FF] border border-[#CBE0F7] transition-all flex items-center gap-1 hover:scale-105"
                                            >
                                                <Trophy className="w-3.5 h-3.5" />
                                                Ranklist
                                            </button>

                                            <span className={`w-8 h-8 rounded-full text-[10px] font-black flex items-center justify-center ${percentage >= 50 ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                                                {grade}
                                            </span>
                                        </div>
                                    </div>
                                    );
                                })
                            )}
                        </div>
                    </section>
                </div>

            {/* Answer Key Review Modal */}
            {reviewModal && reviewModal.result && (
                <div className="fixed inset-0 z-[80] flex items-center justify-center p-0 sm:p-4 bg-slate-900/80 backdrop-blur-md animate-in fade-in duration-300">
                    <div className="bg-white w-full max-w-full sm:max-w-5xl h-[100dvh] sm:h-auto sm:max-h-[92vh] sm:rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col animate-in zoom-in-95 duration-300">
                        {/* Header */}
                        <div className="px-4 sm:px-8 py-4 border-b border-slate-100 flex items-center justify-between bg-gradient-to-r from-slate-900 via-cyan-950 to-slate-900 text-white shrink-0">
                            <div className="flex items-center gap-3 sm:gap-4 min-w-0">
                                <div className="p-2.5 sm:p-3 bg-cyan-500/20 border border-cyan-400/30 text-cyan-300 rounded-xl sm:rounded-2xl shrink-0">
                                    <FileText className="w-5 h-5 sm:w-6 sm:h-6" />
                                </div>
                                <div className="min-w-0">
                                    <div className="flex items-center gap-2">
                                        <h2 className="text-base sm:text-xl font-extrabold truncate text-white">{reviewModal.result.exam?.title}</h2>
                                        <span className="px-2.5 py-0.5 rounded-full bg-cyan-500/20 border border-cyan-400/30 text-cyan-300 text-[10px] font-black uppercase tracking-wider hidden sm:inline-block">
                                            Answer Key & Solutions
                                        </span>
                                    </div>
                                    <p className="text-slate-400 text-[10px] sm:text-xs font-semibold uppercase tracking-widest truncate">
                                        {reviewModal.result.exam?.subject} • Score: {reviewModal.result.score} / {reviewModal.result.exam?.totalMarks || reviewModal.result.answers?.length}
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-center gap-3">
                                <button
                                    onClick={() => setReviewModal(null)}
                                    className="p-2 hover:bg-white/10 rounded-full transition-colors"
                                >
                                    <X className="w-6 h-6 text-white" />
                                </button>
                            </div>
                        </div>

                        {/* Section Tabs (if any) */}
                        {reviewModal.result.exam?.sections?.length > 0 && (
                            <div className="px-4 sm:px-8 py-3 bg-slate-50 border-b border-slate-100 flex overflow-x-auto items-center gap-2 custom-scrollbar shrink-0">
                                {reviewModal.result.exam.sections.map((sec) => (
                                    <button
                                        key={sec.name}
                                        onClick={() => {
                                            const firstIdx = reviewModal.questions.findIndex(q => q.sectionName === sec.name);
                                            setReviewModal(prev => ({
                                                ...prev,
                                                activeSection: sec.name,
                                                currentIndex: firstIdx !== -1 ? firstIdx : prev.currentIndex
                                            }));
                                        }}
                                        className={`px-4 py-2 rounded-xl text-xs font-bold transition-all shrink-0 ${
                                            (reviewModal.activeSection || reviewModal.result.exam.sections[0]?.name) === sec.name
                                                ? 'bg-cyan-600 text-white shadow-md'
                                                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                                        }`}
                                    >
                                        {sec.name}
                                    </button>
                                ))}
                            </div>
                        )}

                        {/* Main Content Area */}
                        <div className="flex-1 overflow-y-auto p-4 sm:p-6 md:p-8">
                            {reviewModal.questions.length === 0 ? (
                                <div className="text-center py-16 text-slate-400 font-medium">No question details available for this exam.</div>
                            ) : (() => {
                                const currentQ = reviewModal.questions[reviewModal.currentIndex] || reviewModal.questions[0];
                                const studentAnsObj = getStudentAnswerForQuestion(reviewModal.result, currentQ._id);
                                const selectedOption = studentAnsObj?.selectedOption;
                                const isCorrect = studentAnsObj?.isCorrect;
                                const isAttempted = selectedOption !== undefined && selectedOption !== null;

                                return (
                                    <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_280px] gap-6 lg:gap-8">
                                        {/* Question & Options View */}
                                        <div className="space-y-6">
                                            {/* Top info bar */}
                                            <div className="flex items-center justify-between flex-wrap gap-2 pb-3 border-b border-slate-100">
                                                <div className="flex items-center gap-2">
                                                    {currentQ.sectionName && (
                                                        <span className="px-2.5 py-0.5 bg-indigo-50 text-indigo-700 text-[10px] font-black rounded-full uppercase tracking-widest border border-indigo-100">
                                                            {currentQ.sectionName}
                                                        </span>
                                                    )}
                                                    <span className="text-xs font-black text-slate-400 uppercase tracking-widest">
                                                        Question {reviewModal.currentIndex + 1} of {reviewModal.questions.length}
                                                    </span>
                                                </div>

                                                {/* Outcome Badge */}
                                                <div>
                                                    {!isAttempted ? (
                                                        <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-600 text-xs font-bold border border-slate-200 inline-flex items-center gap-1.5">
                                                            <HelpCircle className="w-3.5 h-3.5 text-slate-400" /> Unattempted (0 Marks)
                                                        </span>
                                                    ) : isCorrect ? (
                                                        <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-200 inline-flex items-center gap-1.5">
                                                            <Check className="w-3.5 h-3.5 text-emerald-600" /> Correct (+{reviewModal.result.exam?.marksPerQuestion || 1})
                                                        </span>
                                                    ) : (
                                                        <span className="px-3 py-1 rounded-full bg-rose-50 text-rose-700 text-xs font-bold border border-rose-200 inline-flex items-center gap-1.5">
                                                            <XCircle className="w-3.5 h-3.5 text-rose-600" /> Incorrect (-{reviewModal.result.exam?.negativeMarks || 0})
                                                        </span>
                                                    )}
                                                </div>
                                            </div>

                                            {/* Question Text */}
                                            <h3 className="text-base sm:text-xl font-bold text-slate-900 leading-snug">
                                                <FormattedText text={currentQ.questionText} />
                                            </h3>

                                            {/* Question Image */}
                                            {currentQ.imageUrl && (
                                                <div className="my-4 rounded-2xl overflow-hidden border border-slate-200 max-w-2xl mx-auto bg-slate-50">
                                                    <img
                                                        src={currentQ.imageUrl}
                                                        alt="Question Illustration"
                                                        className="max-h-[260px] sm:max-h-[360px] w-auto mx-auto object-contain p-3"
                                                    />
                                                </div>
                                            )}

                                            {/* Options Grid */}
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4 pt-2">
                                                {currentQ.options.map((optionText, oIdx) => {
                                                    const isStudentChoice = selectedOption === oIdx;
                                                    const isCorrectChoice = currentQ.correctAnswer === oIdx;

                                                    let optionCardStyle = "bg-white border-slate-200 text-slate-700";
                                                    let optionBadge = null;

                                                    if (isCorrectChoice) {
                                                        optionCardStyle = "bg-emerald-50/80 border-emerald-500 ring-2 ring-emerald-500/20 text-emerald-950 font-bold shadow-sm";
                                                        optionBadge = (
                                                            <span className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-[10px] font-black uppercase tracking-wider flex items-center gap-1 shrink-0">
                                                                <Check className="w-3 h-3" />
                                                                {isStudentChoice ? "Your Answer (Correct)" : "Correct Answer"}
                                                            </span>
                                                        );
                                                    } else if (isStudentChoice && !isCorrectChoice) {
                                                        optionCardStyle = "bg-rose-50/80 border-rose-400 ring-2 ring-rose-500/20 text-rose-950 font-bold shadow-sm";
                                                        optionBadge = (
                                                            <span className="px-2.5 py-1 rounded-lg bg-rose-600 text-white text-[10px] font-black uppercase tracking-wider flex items-center gap-1 shrink-0">
                                                                <XCircle className="w-3 h-3" />
                                                                Your Answer
                                                            </span>
                                                        );
                                                    }

                                                    return (
                                                        <div
                                                            key={oIdx}
                                                            className={`p-4 sm:p-5 rounded-2xl border-2 transition-all flex flex-col justify-between gap-3 ${optionCardStyle}`}
                                                        >
                                                            <div className="flex items-start gap-3">
                                                                <span className={`w-8 h-8 rounded-xl flex items-center justify-center font-black text-xs shrink-0 ${
                                                                    isCorrectChoice
                                                                        ? 'bg-emerald-600 text-white'
                                                                        : isStudentChoice
                                                                            ? 'bg-rose-600 text-white'
                                                                            : 'bg-slate-100 text-slate-500'
                                                                }`}>
                                                                    {String.fromCharCode(65 + oIdx)}
                                                                </span>
                                                                <span className="text-xs sm:text-sm font-semibold break-words flex-1 pt-1">
                                                                    <FormattedText text={optionText} />
                                                                </span>
                                                            </div>

                                                            {optionBadge && (
                                                                <div className="self-end pt-1">
                                                                    {optionBadge}
                                                                </div>
                                                            )}
                                                        </div>
                                                    );
                                                })}
                                            </div>

                                            {/* Explanation / Solution Callout */}
                                            {currentQ.explanation ? (
                                                <div className="mt-6 p-5 sm:p-6 rounded-2xl bg-amber-50/90 border border-amber-200 space-y-2">
                                                    <div className="flex items-center gap-2 text-amber-900 font-black text-xs uppercase tracking-wider">
                                                        <HelpCircle className="w-4.5 h-4.5 text-amber-600" />
                                                        <span>Step-by-Step Solution & Explanation</span>
                                                    </div>
                                                    <div className="text-xs sm:text-sm font-medium text-amber-950 leading-relaxed pt-1">
                                                        <FormattedText text={currentQ.explanation} />
                                                    </div>
                                                </div>
                                            ) : (
                                                <div className="mt-4 p-4 rounded-2xl bg-slate-50 border border-slate-100 text-slate-400 text-xs italic">
                                                    No explanation added for this question.
                                                </div>
                                            )}
                                        </div>

                                        {/* Question Navigation Palette Sidebar */}
                                        <aside className="bg-white border border-slate-200 rounded-2xl p-4 space-y-4 h-fit sticky top-0 shadow-sm">
                                            <div>
                                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Question Palette</p>
                                                <h4 className="text-xs sm:text-sm font-black text-slate-900 mt-0.5">Filter & Jump</h4>
                                            </div>

                                            {/* Question Grid */}
                                            <div className="grid grid-cols-5 gap-2 max-h-[260px] overflow-y-auto pr-1 custom-scrollbar">
                                                {reviewModal.questions.map((q, idx) => {
                                                    const sAns = getStudentAnswerForQuestion(reviewModal.result, q._id);
                                                    const sSel = sAns?.selectedOption;
                                                    const sCorr = sAns?.isCorrect;
                                                    const isAtt = sSel !== undefined && sSel !== null;
                                                    const isCurrent = reviewModal.currentIndex === idx;

                                                    let btnBg = "bg-white text-slate-500 border-slate-300";
                                                    if (isAtt) {
                                                        btnBg = sCorr
                                                            ? "bg-emerald-500 text-white border-emerald-500"
                                                            : "bg-rose-500 text-white border-rose-500";
                                                    }

                                                    return (
                                                        <button
                                                            key={q._id || idx}
                                                            onClick={() => setReviewModal(prev => ({ ...prev, currentIndex: idx }))}
                                                            className={`w-9 h-9 rounded-xl border-2 font-black text-xs flex items-center justify-center transition-all ${btnBg} ${
                                                                isCurrent ? 'ring-2 ring-cyan-500 ring-offset-2 scale-105' : 'hover:opacity-90'
                                                            }`}
                                                        >
                                                            {idx + 1}
                                                        </button>
                                                    );
                                                })}
                                            </div>

                                            {/* Legend */}
                                            <div className="space-y-2 border-t border-slate-100 pt-3 text-[11px] font-bold text-slate-600">
                                                <div className="flex items-center gap-2">
                                                    <span className="w-3.5 h-3.5 rounded-md bg-emerald-500" />
                                                    <span>Correct</span>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <span className="w-3.5 h-3.5 rounded-md bg-rose-500" />
                                                    <span>Incorrect</span>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <span className="w-3.5 h-3.5 rounded-md bg-white border border-slate-300" />
                                                    <span>Unattempted</span>
                                                </div>
                                            </div>
                                        </aside>
                                    </div>
                                );
                            })()}
                        </div>

                        {/* Footer */}
                        <div className="px-4 sm:px-8 py-3 sm:py-4 border-t border-slate-100 flex items-center justify-between bg-slate-50/90 backdrop-blur-md shrink-0">
                            <button
                                disabled={reviewModal.currentIndex === 0}
                                onClick={() => setReviewModal(prev => ({ ...prev, currentIndex: Math.max(0, prev.currentIndex - 1) }))}
                                className="h-10 sm:h-11 flex items-center justify-center gap-1 px-4 sm:px-6 rounded-full font-bold text-slate-700 hover:bg-slate-200 disabled:opacity-30 transition-all text-xs sm:text-sm border border-slate-200"
                            >
                                <ChevronLeft className="w-4 h-4" />
                                <span>Previous</span>
                            </button>

                            <span className="text-xs font-black text-slate-400 uppercase tracking-widest hidden sm:inline-block">
                                Answer Key Review
                            </span>

                            <button
                                disabled={reviewModal.currentIndex === reviewModal.questions.length - 1}
                                onClick={() => setReviewModal(prev => ({ ...prev, currentIndex: Math.min(prev.questions.length - 1, prev.currentIndex + 1) }))}
                                className="h-10 sm:h-11 flex items-center justify-center gap-1 px-4 sm:px-6 rounded-full bg-slate-900 text-white font-bold hover:bg-cyan-600 disabled:opacity-30 transition-all text-xs sm:text-sm shadow-md"
                            >
                                <span>Next</span>
                                <ChevronRight className="w-4 h-4" />
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Loading overlay for Answer Key */}
            {reviewLoading && (
                <div className="fixed inset-0 z-[90] flex items-center justify-center bg-slate-900/40 backdrop-blur-sm">
                    <div className="bg-white p-6 rounded-2xl shadow-xl flex items-center gap-3">
                        <div className="w-5 h-5 border-2 border-cyan-600 border-t-transparent rounded-full animate-spin" />
                        <span className="text-sm font-bold text-slate-700">Loading Answer Key...</span>
                    </div>
                </div>
            )}

            {/* Ranklist Modal */}
            {ranklistModal && (
                <div className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-md animate-in fade-in duration-200">
                    <div className="bg-white w-full max-w-lg max-h-[85vh] rounded-[2rem] shadow-2xl overflow-hidden flex flex-col animate-in zoom-in-95 duration-200">
                        {/* Modal Header */}
                        <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between bg-gradient-to-r from-indigo-600 to-cyan-600">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-white/20 rounded-xl">
                                    <Trophy className="w-5 h-5 text-white" />
                                </div>
                                <div>
                                    <h3 className="text-white font-black text-base truncate max-w-[220px]">{ranklistModal.examTitle}</h3>
                                    <p className="text-white/70 text-[10px] font-bold uppercase tracking-widest">{ranklistModal.totalParticipants} Students • Out of {ranklistModal.totalMarks}</p>
                                </div>
                            </div>
                            <button onClick={() => setRanklistModal(null)} className="p-2 hover:bg-white/10 rounded-full transition-colors">
                                <X className="w-5 h-5 text-white" />
                            </button>
                        </div>

                        {/* Rank List */}
                        <div className="overflow-y-auto flex-1 p-4 space-y-2">
                            {ranklistModal.ranklist.length === 0 ? (
                                <div className="text-center py-10 text-slate-400">No results yet.</div>
                            ) : ranklistModal.ranklist.map((entry) => {
                                const isMe = entry.studentName === user?.name;
                                const isTop3 = entry.rank <= 3;
                                const medalColors = ['text-yellow-500', 'text-slate-400', 'text-amber-600'];
                                const bgColors = ['bg-yellow-50 border-yellow-200', 'bg-slate-50 border-slate-200', 'bg-amber-50 border-amber-200'];
                                return (
                                    <div
                                        key={entry.rank}
                                        className={`flex items-center gap-4 px-4 py-3 rounded-2xl border-2 transition-all ${isMe
                                                ? 'bg-cyan-50 border-cyan-300 shadow-md shadow-cyan-100'
                                                : isTop3
                                                    ? `${bgColors[entry.rank - 1]}`
                                                    : 'bg-slate-50 border-slate-100'
                                            }`}
                                    >
                                        <div className="w-8 flex items-center justify-center shrink-0">
                                            {isTop3 ? (
                                                <Medal className={`w-6 h-6 ${medalColors[entry.rank - 1]}`} />
                                            ) : (
                                                <span className="text-sm font-black text-slate-400">#{entry.rank}</span>
                                            )}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className={`text-sm font-bold truncate ${isMe ? 'text-cyan-700' : 'text-slate-800'}`}>
                                                {entry.studentName} {isMe && <span className="text-[10px] font-black text-cyan-500 ml-1 bg-cyan-100 px-1.5 py-0.5 rounded-full">YOU</span>}
                                            </p>
                                            <p className="text-[10px] text-slate-400 font-medium">
                                                {Math.floor(entry.timeTaken / 60)}m {entry.timeTaken % 60}s
                                            </p>
                                        </div>
                                        <div className="text-right shrink-0">
                                            <p className={`text-base font-black ${isMe ? 'text-cyan-700' : isTop3 ? medalColors[entry.rank - 1] : 'text-slate-700'}`}>
                                                {entry.score}
                                            </p>
                                            <p className="text-[9px] font-bold text-slate-400 uppercase">marks</p>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>
            )}

            {/* Loading overlay for ranklist */}
            {ranklistLoading && (
                <div className="fixed inset-0 z-[90] flex items-center justify-center bg-slate-900/40 backdrop-blur-sm">
                    <div className="bg-white p-6 rounded-2xl shadow-xl flex items-center gap-3">
                        <div className="w-5 h-5 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
                        <span className="text-sm font-bold text-slate-700">Loading ranklist...</span>
                    </div>
                </div>
            )}

            {activeExam && questions.length > 0 && createPortal(
                <div className="fixed inset-0 z-[60] flex items-center justify-center p-0 sm:p-4 bg-slate-900/80 backdrop-blur-md animate-in fade-in duration-300">
                    <div className="bg-white w-full max-w-full sm:max-w-5xl h-[100dvh] sm:h-auto sm:max-h-[90vh] sm:rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col animate-in zoom-in-95 duration-300">
                        {/* Player Header */}
                        <div className="px-3 sm:px-8 py-3 border-b border-slate-100 flex flex-wrap sm:flex-nowrap items-center justify-between bg-slate-50/80 backdrop-blur-sm gap-2 sm:gap-4 shrink-0">
                            <div className="flex items-center gap-2.5 sm:gap-4 min-w-0 flex-1">
                                <div className="p-2 sm:p-3 bg-cyan-600 text-white rounded-xl sm:rounded-2xl shadow-md shadow-cyan-600/20 shrink-0">
                                    <FileText className="w-4 h-4 sm:w-6 sm:h-6" />
                                </div>
                                <div className="min-w-0 flex-1">
                                    <h2 className="text-sm sm:text-lg font-black text-slate-900 truncate">{activeExam.title}</h2>
                                    <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest truncate">{activeExam.subject}</p>
                                </div>
                            </div>

                            <div className="flex items-center gap-2 sm:gap-6 shrink-0">
                                <div className={`flex items-center gap-1.5 px-3 py-1.5 sm:px-4 sm:py-2 rounded-xl sm:rounded-2xl font-black text-xs sm:text-base ${timeLeft < 300 ? 'bg-rose-50 text-rose-600 animate-pulse' : 'bg-cyan-50 text-cyan-600'}`}>
                                    <Clock className="w-4 h-4 sm:w-5 sm:h-5" />
                                    <span>{formatTime(timeLeft)}</span>
                                </div>
                            </div>
                        </div>

                        {activeExam.sections && activeExam.sections.length > 0 && !examResult && (
                            <div className="px-3 sm:px-8 py-2.5 sm:py-4 bg-slate-50 border-b border-slate-100 flex overflow-x-auto items-center gap-2 sm:gap-4 custom-scrollbar shrink-0">
                                {activeExam.sections.map((section) => {
                                    const attemptedCount = Object.keys(selectedAnswers).filter(qId => {
                                        const q = questions.find(qu => qu._id === qId);
                                        return q && q.sectionName === section.name;
                                    }).length;

                                    return (
                                        <button
                                            key={section.name}
                                            onClick={() => {
                                                setActiveSectionName(section.name);
                                                const firstQIndex = questions.findIndex(q => q.sectionName === section.name);
                                                if (firstQIndex !== -1) setCurrentQuestionIndex(firstQIndex);
                                            }}
                                            className={`flex items-center gap-2 sm:gap-3 px-3.5 sm:px-6 py-2 sm:py-3 rounded-xl sm:rounded-2xl text-xs font-black transition-all shrink-0 ${activeSectionName === section.name ? 'bg-cyan-600 text-white shadow-md shadow-cyan-100 scale-102' : 'bg-white text-slate-500 hover:bg-slate-50 border border-slate-200'}`}
                                        >
                                            <span>{section.name}</span>
                                            <span className={`px-1.5 py-0.5 rounded-md text-[10px] ${activeSectionName === section.name ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-400'}`}>
                                                {attemptedCount}/{section.attendQuestions || section.totalQuestions}
                                            </span>
                                        </button>
                                    );
                                })}
                            </div>
                        )}

                        {/* Player Body */}
                        <div className="flex-1 overflow-y-auto p-3 sm:p-6 md:p-8">
                            {examResult ? (
                                <div className="max-w-md mx-auto py-8 sm:py-10 text-center space-y-6 sm:space-y-8 animate-in zoom-in-95 duration-500">
                                    <div className="w-20 h-20 sm:w-24 sm:h-24 bg-emerald-50 rounded-full flex items-center justify-center mx-auto shadow-inner">
                                        <Award className="w-10 h-10 sm:w-12 sm:h-12 text-emerald-600" />
                                    </div>
                                    <h3 className="text-2xl sm:text-3xl font-black text-slate-900">Exam Submitted!</h3>
                                    <p className="text-slate-500 text-sm sm:text-base font-medium">Your exam has been successfully recorded. You can view your final score below.</p>
                                    <div className="p-6 sm:p-8 rounded-[2rem] bg-[#EEF6FF] border-2 border-[#CBE0F7] flex flex-col items-center gap-2">
                                        <span className="text-xs font-black text-[#3D6898] underline decoration-[#1F5A96] underline-offset-4 decoration-2">YOUR SCORE</span>
                                        <span className="text-5xl sm:text-6xl font-black text-logo-gradient">{examResult.score} / {activeExam.totalMarks || (activeExam.totalQuestions * (activeExam.marksPerQuestion || 1)) || (questions.length * (activeExam.marksPerQuestion || 1))}</span>
                                    </div>

                                    <button
                                        onClick={() => { setActiveExam(null); setExamResult(null); }}
                                        className="btn-primary-blue w-full py-3.5 sm:py-4 rounded-full font-black mt-6 sm:mt-8 text-sm sm:text-base"
                                    >
                                        Close Portal
                                    </button>
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_280px] gap-6 lg:gap-8">
                                    {/* Current Question */}
                                    <div className="space-y-4 sm:space-y-6">
                                        {questions[currentQuestionIndex] && (
                                            <>
                                                <div className="flex items-center justify-between flex-wrap gap-2">
                                                    <div className="flex items-center gap-2">
                                                        {activeExam.sections?.length > 0 && (
                                                            <span className="px-2.5 py-0.5 bg-indigo-50 text-indigo-600 text-[10px] font-black rounded-full uppercase tracking-widest">
                                                                {questions[currentQuestionIndex].sectionName}
                                                            </span>
                                                        )}
                                                        <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                                                            Question {currentQuestionIndex + 1} of {questions.length}
                                                        </span>
                                                    </div>

                                                    <button
                                                        onClick={() => document.getElementById("question-palette-section")?.scrollIntoView({ behavior: 'smooth' })}
                                                        className="lg:hidden text-xs font-bold text-[#1F5A96] hover:underline flex items-center gap-1 bg-[#EEF6FF] border border-[#CBE0F7] px-2.5 py-1 rounded-lg"
                                                    >
                                                        <Grid className="w-3.5 h-3.5" />
                                                        <span>Palette Below ↓</span>
                                                    </button>
                                                </div>

                                                <h3 className="text-base sm:text-xl md:text-2xl font-bold text-slate-900 leading-snug">
                                                    <FormattedText text={questions[currentQuestionIndex].questionText} />
                                                </h3>

                                                {questions[currentQuestionIndex]?.imageUrl && (
                                                    <div className="my-4 rounded-xl sm:rounded-2xl overflow-hidden border border-slate-200 max-w-2xl mx-auto bg-slate-50">
                                                        <img
                                                            src={questions[currentQuestionIndex].imageUrl}
                                                            alt="Question Illustration"
                                                            className="max-h-[220px] sm:max-h-[380px] w-auto mx-auto object-contain p-2 sm:p-4"
                                                        />
                                                    </div>
                                                )}

                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
                                                    {questions[currentQuestionIndex].options.map((option, oIdx) => (
                                                        <button
                                                            key={oIdx}
                                                            onClick={() => handleAnswerSelect(questions[currentQuestionIndex]._id, oIdx)}
                                                            className={`p-3.5 sm:p-5 rounded-2xl sm:rounded-3xl border-2 text-left transition-all group ${selectedAnswers[questions[currentQuestionIndex]._id] === oIdx
                                                                ? 'bg-[#EEF6FF] border-[#1F5A96] shadow-sm'
                                                                : 'bg-white border-[#DCE7F5] hover:border-[#3495E6]/60 shadow-sm'
                                                                }`}
                                                        >
                                                            <div className="flex items-center gap-3 sm:gap-4">
                                                                <span className={`w-8 h-8 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl flex items-center justify-center font-black text-xs sm:text-base shrink-0 transition-all ${selectedAnswers[questions[currentQuestionIndex]._id] === oIdx
                                                                    ? 'bg-[#1F5A96] text-white shadow-md'
                                                                    : 'bg-[#F5F9FF] text-[#3D6898] group-hover:bg-[#EEF6FF] group-hover:text-[#1F5A96]'
                                                                    }`}>
                                                                    {String.fromCharCode(65 + oIdx)}
                                                                </span>
                                                                <span className={`font-semibold text-xs sm:text-base break-words flex-1 ${selectedAnswers[questions[currentQuestionIndex]._id] === oIdx
                                                                    ? 'text-[#0B1F3A] font-bold'
                                                                    : 'text-[#3B4E66]'
                                                                    }`}>
                                                                    <FormattedText text={option} />
                                                                </span>
                                                            </div>
                                                        </button>
                                                    ))}
                                                </div>

                                                {selectedAnswers[questions[currentQuestionIndex]._id] !== undefined && (
                                                    <button
                                                        onClick={clearCurrentAnswer}
                                                        className="text-[11px] font-black text-rose-500 uppercase tracking-widest hover:underline pt-1 inline-block"
                                                    >
                                                        Clear selection
                                                    </button>
                                                )}
                                            </>
                                        )}
                                    </div>

                                    {/* Question Palette Sidebar / Below Section */}
                                    <aside id="question-palette-section" className="bg-white border border-slate-200 rounded-2xl sm:rounded-3xl p-4 sm:p-5 space-y-4 sm:space-y-5 h-fit lg:sticky lg:top-0 shadow-sm mt-4 lg:mt-0">
                                        <div className="flex items-center justify-between">
                                            <div>
                                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Question Palette</p>
                                                <h4 className="text-xs sm:text-sm font-black text-slate-900 mt-0.5">Answer Status</h4>
                                            </div>
                                            <span className="text-[10px] font-bold text-slate-400">
                                                {questions.filter(q => activeExam.sections?.length > 0 ? q.sectionName === activeSectionName : true).length} Qns
                                            </span>
                                        </div>

                                        {/* Standard CBT Question Number Grid */}
                                        <div className="grid grid-cols-5 sm:grid-cols-5 gap-2 max-h-[300px] lg:max-h-none overflow-y-auto pr-1">
                                            {questions.map((q, idx) => {
                                                if (activeExam.sections?.length > 0 && q.sectionName !== activeSectionName) return null;

                                                const status = getQuestionStatus(q._id);
                                                const cfg = statusConfig[status];
                                                const isCurrent = currentQuestionIndex === idx;
                                                const shapeClass = cfg.shape === "square" ? "rounded-lg" : "rounded-full";

                                                return (
                                                    <button
                                                        key={q._id || idx}
                                                        onClick={() => {
                                                            setCurrentQuestionIndex(idx);
                                                        }}
                                                        title={cfg.label}
                                                        className={`relative w-9 h-9 sm:w-10 sm:h-10 ${shapeClass} border-2 font-black text-xs flex items-center justify-center transition-all ${cfg.buttonClass} ${isCurrent ? 'ring-2 ring-[#1F5A96] ring-offset-2 scale-105' : ''}`}
                                                    >
                                                        {idx + 1}
                                                        {status === "answeredMarkedForReview" && (
                                                            <span className="absolute -right-1 -top-1 w-3 h-3 sm:w-3.5 sm:h-3.5 rounded-full bg-emerald-400 border-2 border-white shadow" />
                                                        )}
                                                        {status === "markedForReview" && (
                                                            <span className="absolute -right-1 -top-1 w-3 h-3 sm:w-3.5 sm:h-3.5 rounded-full bg-orange-400 border-2 border-white shadow" />
                                                        )}
                                                    </button>
                                                );
                                            })}
                                        </div>

                                        {/* Status Legend */}
                                        <div className="space-y-2 border-t border-slate-100 pt-3 sm:pt-4">
                                            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2">Legend</p>
                                            {Object.entries(statusConfig).map(([key, item]) => {
                                                const shapeClass = item.shape === "square" ? "rounded-md" : "rounded-full";
                                                return (
                                                    <div key={key} className="flex items-center gap-2 text-[10px] sm:text-[11px] font-semibold text-slate-600">
                                                        <span className={`relative w-4 h-4 sm:w-5 sm:h-5 ${shapeClass} flex items-center justify-center flex-shrink-0 border-2 ${item.buttonClass}`}>
                                                            {key === "answeredMarkedForReview" && (
                                                                <span className="absolute -right-0.5 -top-0.5 w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-emerald-400 border border-white" />
                                                            )}
                                                            {key === "markedForReview" && (
                                                                <span className="absolute -right-0.5 -top-0.5 w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-orange-400 border border-white" />
                                                            )}
                                                        </span>
                                                        <span className="flex-1 leading-tight truncate">{item.label}</span>
                                                        <span className="font-black text-xs sm:text-sm text-slate-800">{statusCounts[key] || 0}</span>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </aside>
                                </div>
                            )}
                        </div>

                        {/* Player Footer */}
                        {!examResult && (
                            <div className="px-2.5 sm:px-8 py-2.5 sm:py-5 border-t border-slate-100 flex items-center justify-between bg-slate-50/90 backdrop-blur-md gap-1.5 sm:gap-4 shrink-0">
                                <div className="flex gap-1.5 sm:gap-2">
                                    <button
                                        disabled={currentQuestionIndex === 0}
                                        onClick={goToPreviousQuestion}
                                        className="h-9 sm:h-12 flex items-center justify-center gap-1 px-2.5 sm:px-6 rounded-full font-black text-slate-600 hover:text-cyan-600 hover:bg-slate-200/50 disabled:opacity-30 transition-all text-xs sm:text-sm border border-slate-200 sm:border-none"
                                    >
                                        <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
                                        <span className="hidden sm:inline">Previous</span>
                                        <span className="sm:hidden">Prev</span>
                                    </button>

                                    <button
                                        onClick={clearCurrentAnswer}
                                        disabled={selectedAnswers[questions[currentQuestionIndex]?._id] === undefined}
                                        className="h-9 sm:h-12 px-2 sm:px-6 rounded-full font-black text-xs sm:text-sm text-rose-500 hover:bg-rose-50 disabled:opacity-0 transition-all"
                                    >
                                        <span className="hidden sm:inline">Clear Choice</span>
                                        <span className="sm:hidden">Clear</span>
                                    </button>
                                </div>

                                <div className="flex gap-1.5 sm:gap-2">
                                    {currentQuestionIndex < questions.length - 1 && (
                                        <button
                                            onClick={skipAndNext}
                                            className="h-9 sm:h-12 px-2.5 sm:px-8 rounded-full border border-slate-300 text-slate-600 font-black hover:bg-slate-100 transition-all text-xs sm:text-sm"
                                        >
                                            <span>Skip</span>
                                            <span className="hidden sm:inline"> & Next</span>
                                        </button>
                                    )}

                                    {currentQuestionIndex === questions.length - 1 ? (
                                        <>
                                            <button
                                                onClick={markCurrentForReview}
                                                className="flex items-center justify-center gap-1 h-9 sm:h-12 px-2.5 sm:px-8 rounded-full bg-violet-600 text-white font-black hover:bg-violet-700 transition-all shadow-md shadow-violet-600/20 text-xs sm:text-sm"
                                            >
                                                <span>Review</span>
                                                <span className="hidden sm:inline"> Question</span>
                                            </button>
                                            <button
                                                onClick={() => handleSubmitExam("Normal")}
                                                disabled={isSubmitting}
                                                className="flex items-center justify-center h-9 sm:h-12 px-3 sm:px-10 rounded-full bg-emerald-600 text-white font-black shadow-md shadow-emerald-600/20 hover:bg-emerald-700 transition-all disabled:opacity-50 text-xs sm:text-sm"
                                            >
                                                {isSubmitting ? 'Submitting...' : (
                                                    <>
                                                        <span className="hidden sm:inline">Finish & Submit Exam</span>
                                                        <span className="sm:hidden">Submit</span>
                                                    </>
                                                )}
                                            </button>
                                        </>
                                    ) : (
                                        <>
                                            <button
                                                onClick={markForReviewAndNext}
                                                className="flex items-center justify-center gap-1 h-9 sm:h-12 px-2.5 sm:px-8 rounded-full bg-violet-600 text-white font-black hover:bg-violet-700 transition-all shadow-md shadow-violet-600/20 text-xs sm:text-sm"
                                            >
                                                <span>Review</span>
                                                <span className="hidden sm:inline"> & Next</span>
                                            </button>

                                            <button
                                                onClick={goToNextQuestion}
                                                className="btn-primary-blue flex items-center justify-center gap-1 h-9 sm:h-12 px-3 sm:px-8 rounded-full font-black text-xs sm:text-sm"
                                            >
                                                <span>Next</span>
                                                <span className="hidden sm:inline"> Question</span>
                                                <ChevronRight className="w-3.5 h-3.5 sm:w-5 sm:h-5" />
                                            </button>
                                        </>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                </div>,
                document.body
            )}

            {/* Violation Overlay */}
            {isViolationOverlay && !examResult && createPortal(
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/90 backdrop-blur-xl animate-in fade-in duration-300">
                    <div className="max-w-md w-full p-10 bg-white rounded-[3rem] text-center space-y-6 shadow-2xl">
                        <div className="w-20 h-20 bg-rose-50 text-rose-500 rounded-full flex items-center justify-center mx-auto">
                            <AlertCircle className="w-10 h-10" />
                        </div>
                        <h2 className="text-2xl font-black text-slate-900">Proctoring Warning!</h2>
                        <p className="text-slate-500 font-medium">
                            You switched tabs or lost focus. This is strictly prohibited.
                            <span className="block mt-2 font-bold text-rose-600">Violation {violationCount}/3</span>
                        </p>
                        <p className="text-sm text-slate-400">If you reach 3 violations, your exam will be submitted automatically.</p>
                        <button
                            onClick={() => {
                                setIsViolationOverlay(false);
                                enterFullscreen();
                            }}
                            className="w-full py-4 bg-slate-900 text-white font-black rounded-full hover:scale-105 transition-all"
                        >
                            I Understand, Resume Exam
                        </button>
                    </div>
                </div>,
                document.body
            )}

            {/* Exam Instructions Modal */}
            {isInstructionsOpen && pendingExam && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-2 sm:p-4 bg-slate-900/60 backdrop-blur-md animate-in fade-in duration-300">
                    <div className="bg-white w-full max-w-2xl h-[95dvh] sm:h-auto sm:max-h-[90vh] rounded-2xl sm:rounded-[2.5rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300 flex flex-col">
                        <div className="p-4 sm:p-8 space-y-4 sm:space-y-8 flex-1 flex flex-col overflow-hidden">
                            <div className="flex items-center gap-3 sm:gap-6 shrink-0">
                                <div className="p-2.5 sm:p-4 bg-gradient-to-br from-[#0D356E] via-[#1F5A96] to-[#3495E6] text-white rounded-xl sm:rounded-[1.5rem] shadow-xl shadow-[#1F5A96]/25 shrink-0">
                                    <Shield className="w-6 h-6 sm:w-8 sm:h-8" />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <h2 className="text-lg sm:text-2xl font-black text-[#0B1F3A] truncate">Exam Guidelines</h2>
                                    <p className="text-[#3B4E66] text-xs sm:text-base font-medium truncate">Please read carefully.</p>
                                </div>
                            </div>

                            <div className="flex-1 overflow-y-auto space-y-4 sm:space-y-5 pr-1 sm:pr-2 custom-scrollbar">

                                {/* Exam Info */}
                                <div className="grid grid-cols-3 gap-2 sm:gap-3 text-center">
                                    <div className="p-2.5 sm:p-3 bg-slate-50 rounded-xl sm:rounded-2xl border border-slate-100">
                                        <p className="text-[9px] sm:text-[10px] font-bold text-slate-400 uppercase tracking-widest">Duration</p>
                                        <p className="text-sm sm:text-base font-black text-slate-900">{pendingExam.duration}m</p>
                                    </div>
                                    <div className="p-2.5 sm:p-3 bg-slate-50 rounded-xl sm:rounded-2xl border border-slate-100">
                                        <p className="text-[9px] sm:text-[10px] font-bold text-slate-400 uppercase tracking-widest">Subject</p>
                                        <p className="text-sm sm:text-base font-black text-slate-900 truncate px-1">{pendingExam.subject}</p>
                                    </div>
                                    <div className="p-2.5 sm:p-3 bg-slate-50 rounded-xl sm:rounded-2xl border border-slate-100">
                                        <p className="text-[9px] sm:text-[10px] font-bold text-slate-400 uppercase tracking-widest">Total Qns</p>
                                        <p className="text-sm sm:text-base font-black text-slate-900">{pendingExam.totalMarks}</p>
                                    </div>
                                </div>

                                {/* ── Section Guidelines ── */}
                                {pendingExam.sections && pendingExam.sections.length > 0 && (
                                    <div className="bg-slate-50 border border-slate-200 rounded-2xl sm:rounded-3xl p-3.5 sm:p-5 space-y-2 sm:space-y-3">
                                        <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest">Section Guidelines</h3>
                                        <div className="space-y-2">
                                            {pendingExam.sections.map((sec) => (
                                                <div key={sec.name} className="flex flex-col sm:flex-row sm:justify-between sm:items-center text-xs font-bold text-slate-600 bg-white p-2.5 sm:p-3 rounded-xl border border-slate-100 gap-1">
                                                    <span>{sec.name}</span>
                                                    <span className="text-slate-500 font-semibold text-[11px] sm:text-xs">
                                                        Attempt {sec.attendQuestions}/{sec.totalQuestions} qns
                                                        {sec.marksPerQuestion !== undefined && sec.marksPerQuestion !== null && ` • +${sec.marksPerQuestion}/-${sec.negativeMarks} Marks`}
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* ── Question Status Guide ── */}
                                <div className="bg-indigo-50 border border-indigo-100 rounded-2xl sm:rounded-3xl p-3.5 sm:p-5 space-y-3 sm:space-y-4">
                                    <h3 className="text-xs font-black text-indigo-700 uppercase tracking-widest flex items-center gap-2">
                                        <span className="w-5 h-5 rounded-full bg-indigo-600 text-white flex items-center justify-center text-[9px]">?</span>
                                        Question Status Guide
                                    </h3>
                                    <p className="text-[11px] text-indigo-600 font-medium">Each question in the palette is colour-coded. Here is what each colour means:</p>
                                    <div className="space-y-2 sm:space-y-3">
                                        {/* Not Visited */}
                                        <div className="flex items-center gap-2.5 sm:gap-3 bg-white rounded-xl sm:rounded-2xl px-3 sm:px-4 py-2.5 sm:py-3 border border-slate-100">
                                            <span className="w-7 h-7 sm:w-9 sm:h-9 rounded-lg border-2 border-slate-300 bg-white text-slate-500 font-black text-xs flex items-center justify-center shrink-0">1</span>
                                            <div>
                                                <p className="text-xs font-black text-slate-800">Not Visited</p>
                                                <p className="text-[10px] text-slate-500 font-medium">You have not opened this question yet.</p>
                                            </div>
                                        </div>
                                        {/* Not Answered */}
                                        <div className="flex items-center gap-2.5 sm:gap-3 bg-white rounded-xl sm:rounded-2xl px-3 sm:px-4 py-2.5 sm:py-3 border border-slate-100">
                                            <span className="w-7 h-7 sm:w-9 sm:h-9 rounded-full bg-rose-600 text-white font-black text-xs flex items-center justify-center shrink-0">2</span>
                                            <div>
                                                <p className="text-xs font-black text-slate-800">Not Answered</p>
                                                <p className="text-[10px] text-slate-500 font-medium">You visited this question but skipped it without selecting any answer.</p>
                                            </div>
                                        </div>
                                        {/* Answered */}
                                        <div className="flex items-center gap-2.5 sm:gap-3 bg-white rounded-xl sm:rounded-2xl px-3 sm:px-4 py-2.5 sm:py-3 border border-slate-100">
                                            <span className="w-7 h-7 sm:w-9 sm:h-9 rounded-full bg-emerald-500 text-white font-black text-xs flex items-center justify-center shrink-0">3</span>
                                            <div>
                                                <p className="text-xs font-black text-slate-800">Answered</p>
                                                <p className="text-[10px] text-slate-500 font-medium">You have selected and saved an answer. This question will be evaluated.</p>
                                            </div>
                                        </div>
                                        {/* Marked for Review */}
                                        <div className="flex items-center gap-2.5 sm:gap-3 bg-white rounded-xl sm:rounded-2xl px-3 sm:px-4 py-2.5 sm:py-3 border border-slate-100">
                                            <div className="relative shrink-0">
                                                <span className="w-7 h-7 sm:w-9 sm:h-9 rounded-full bg-violet-600 text-white font-black text-xs flex items-center justify-center">4</span>
                                                <span className="absolute -right-0.5 -top-0.5 w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-orange-400 border-2 border-white" />
                                            </div>
                                            <div>
                                                <p className="text-xs font-black text-slate-800">Marked for Review <span className="text-orange-500">(No Answer)</span></p>
                                                <p className="text-[10px] text-slate-500 font-medium">Flagged to revisit later, but no answer selected. Treated as <span className="font-black text-rose-600">unattempted</span> on submission.</p>
                                            </div>
                                        </div>
                                        {/* Answered + Marked for Review */}
                                        <div className="flex items-center gap-2.5 sm:gap-3 bg-white rounded-xl sm:rounded-2xl px-3 sm:px-4 py-2.5 sm:py-3 border border-slate-100">
                                            <div className="relative shrink-0">
                                                <span className="w-7 h-7 sm:w-9 sm:h-9 rounded-full bg-violet-600 text-white font-black text-xs flex items-center justify-center">5</span>
                                                <span className="absolute -right-0.5 -top-0.5 w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-emerald-400 border-2 border-white" />
                                            </div>
                                            <div>
                                                <p className="text-xs font-black text-slate-800">Answered & Marked for Review <span className="text-emerald-600">(Green dot)</span></p>
                                                <p className="text-[10px] text-slate-500 font-medium">You selected an answer but want to revisit. This answer <span className="font-black text-emerald-700">WILL be evaluated</span>.</p>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="bg-amber-50 border border-amber-200 rounded-xl sm:rounded-2xl px-3.5 sm:px-4 py-2.5 sm:py-3">
                                        <p className="text-[10px] font-black text-amber-700 uppercase tracking-widest mb-1">⚠ Important Rule</p>
                                        <p className="text-[11px] text-amber-700 font-semibold">The "Mark for Review" button is only a bookmark — it does NOT change how your answer is graded. Any question with a selected answer will always be evaluated, even if marked for review.</p>
                                    </div>
                                </div>

                                {/* Proctoring Rules */}
                                <div className="bg-slate-50 p-3.5 sm:p-5 rounded-2xl sm:rounded-3xl space-y-3 sm:space-y-4 border border-slate-100">
                                    <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest border-b border-slate-200 pb-2">Proctoring Rules</h3>
                                    <ul className="space-y-2 sm:space-y-3">
                                        <li className="flex items-start gap-2.5 sm:gap-3 text-xs sm:text-sm font-bold text-slate-600">
                                            <div className="w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-cyan-100 text-cyan-600 flex items-center justify-center shrink-0 mt-0.5 text-[10px] font-black">1</div>
                                            <span>The exam will open in <span className="text-slate-900 font-black">Fullscreen Mode</span>. Do not exit until finished.</span>
                                        </li>
                                        <li className="flex items-start gap-2.5 sm:gap-3 text-xs sm:text-sm font-bold text-slate-600">
                                            <div className="w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-cyan-100 text-cyan-600 flex items-center justify-center shrink-0 mt-0.5 text-[10px] font-black">2</div>
                                            <span>Switching tabs, minimizing the browser, or opening other apps is strictly detected.</span>
                                        </li>
                                        <li className="flex items-start gap-2.5 sm:gap-3 text-xs sm:text-sm font-bold text-rose-600">
                                            <div className="w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-rose-100 text-rose-500 flex items-center justify-center shrink-0 mt-0.5 text-[10px] font-black">3</div>
                                            <span>You have a <span className="text-rose-700 font-black">3-Strike Limit</span>. Reaching 3 violations will result in Automatic Submission.</span>
                                        </li>
                                        <li className="flex items-start gap-2.5 sm:gap-3 text-xs sm:text-sm font-bold text-slate-600">
                                            <div className="w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-cyan-100 text-cyan-600 flex items-center justify-center shrink-0 mt-0.5 text-[10px] font-black">4</div>
                                            <span><span className="text-slate-900 font-black">Total Lockdown</span>: The only way to exit is by finishing. You cannot cancel or go back.</span>
                                        </li>
                                        <li className="flex items-start gap-2.5 sm:gap-3 text-xs sm:text-sm font-bold text-slate-600">
                                            <div className="w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-cyan-100 text-cyan-600 flex items-center justify-center shrink-0 mt-0.5 text-[10px] font-black">5</div>
                                            <span>Right-click, Copy, and Paste are disabled during the session.</span>
                                        </li>
                                    </ul>
                                </div>
                            </div>

                            <div className="flex gap-2 sm:gap-4 shrink-0 pt-2">
                                <button
                                    onClick={() => {
                                        setIsInstructionsOpen(false);
                                        setPendingExam(null);
                                    }}
                                    className="flex-1 py-3 sm:py-4 px-4 sm:px-6 rounded-full bg-[#EEF6FF] text-[#1F5A96] font-bold hover:bg-[#E1EEFD] transition-all text-xs sm:text-base"
                                >
                                    Go Back
                                </button>
                                <button
                                    onClick={confirmStartExam}
                                    className="btn-primary-blue flex-[2] py-3 sm:py-4 px-4 sm:px-6 rounded-full font-black text-xs sm:text-base"
                                >
                                    I Agree & Start Exam
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default StudentExams;
