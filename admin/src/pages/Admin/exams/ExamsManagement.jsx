import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Award,
  PlusCircle,
  User,
  BookOpen,
  Clock,
  CheckCircle2,
  AlertCircle,
  X,
  Search,
  Filter,
  Plus,
  Trash2,
  ChevronRight,
  ChevronLeft,
  Image as ImageIcon,
  Loader2,
  Users,
  BarChart2,
  TrendingUp,
  MoreVertical,
  Edit2,
  Save,
  Copy,
  RotateCcw,
} from "lucide-react";
import {
  createBulkExam,
  deleteExam,
  updateBulkExam,
  transferExam,
  getQuestions,
  getAdminExams,
  getAdminClassrooms,
  getExamDetails,
  submitAdminResult,
  uploadImage,
  saveDraftQuestion,
  getDraftQuestions,
  updateQuestion,
  publishQuestion,
  deleteQuestion,
  resetStudentResult,
} from "../../../api/services";
import FormattedText from "../../../components/Shared/FormattedText";
import Pagination from "../../../components/Shared/Pagination";

const ExamsManagement = () => {
  const navigate = useNavigate();
  const [exams, setExams] = useState([]);
  const [classrooms, setClassrooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const [isResultModalOpen, setIsResultModalOpen] = useState(false);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isAnswersModalOpen, setIsAnswersModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isTransferModalOpen, setIsTransferModalOpen] = useState(false);
  const [selectedExam, setSelectedExam] = useState(null);
  const [selectedClassroom, setSelectedClassroom] = useState(null);
  const [examDetails, setExamDetails] = useState(null);
  const [selectedResult, setSelectedResult] = useState(null);
  const [examToDelete, setExamToDelete] = useState(null);
  const [isDeletingExam, setIsDeletingExam] = useState(false);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [resultSearchQuery, setResultSearchQuery] = useState("");
  const [examsPage, setExamsPage] = useState(1);
  const [examsItemsPerPage, setExamsItemsPerPage] = useState(9);
  const [examSearch, setExamSearch] = useState("");
  const [examStatusFilter, setExamStatusFilter] = useState("all");
  const [resultsPage, setResultsPage] = useState(1);
  const [resultsItemsPerPage, setResultsItemsPerPage] = useState(10);

  useEffect(() => {
    setResultsPage(1);
  }, [resultSearchQuery, examDetails?._id]);

  const [formData, setFormData] = useState({
    title: "",
    subject: "",
    classLevel: "10",
    date: "",
    duration: 90,
    isTimed: true,
    totalMarks: 100,
    totalQuestions: 25,
    marksPerQuestion: 4,
    negativeMarks: 1,
    hasNegativeMarking: true,
    classroom: "",
    examCategory: "scheduled",
    examType: "subject-wise",
    programType: "PrimeOne",
    officialPattern: "none",
    sections: [],
    isNeetPattern: false,
    isNetPattern: false,
    questions: [
      {
        questionText: "",
        options: ["", "", "", ""],
        correctAnswer: 0,
        explanation: "",
        imageUrl: "",
        sectionName: "",
      },
    ],
  });

  // Form for results
  const [resultData, setResultData] = useState({
    studentId: "",
    marksObtained: "",
    remarks: "",
  });

  const [activeMenu, setActiveMenu] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editingExamId, setEditingExamId] = useState(null);
  const [status, setStatus] = useState({ type: "", message: "" });
  const [draftQuestions, setDraftQuestions] = useState([]);
  const [isLoadingDrafts, setIsLoadingDrafts] = useState(false);
  const [isSavingDraft, setIsSavingDraft] = useState(false);
  const [isTransferring, setIsTransferring] = useState(false);
  const [transferFormData, setTransferFormData] = useState({
    classroomId: "",
    title: "",
    date: "",
    setDate: false,
  });

  // Kanban Board States
  const [viewMode, setViewMode] = useState("list");
  const [draggedQuestionIndex, setDraggedQuestionIndex] = useState(null);
  const [expandedQuestions, setExpandedQuestions] = useState({});

  const toggleQuestionExpansion = (index) => {
    setExpandedQuestions(prev => ({
      ...prev,
      [index]: !prev[index]
    }));
  };

  const handleDragStart = (e, index) => {
    setDraggedQuestionIndex(index);
    e.dataTransfer.setData("text/plain", index);
  };

  const handleDragOver = (e) => {
    e.preventDefault(); // Necessary to allow dropping
  };

  const handleDrop = (e, targetSectionName) => {
    e.preventDefault();
    const draggedIdx = Number(e.dataTransfer.getData("text/plain"));
    if (draggedIdx !== null && !isNaN(draggedIdx)) {
      handleQuestionChange(draggedIdx, "sectionName", targetSectionName);
    }
    setDraggedQuestionIndex(null);
  };

  const handleAddQuestionToSection = (sectionName) => {
    if (formData.questions.length >= formData.totalQuestions) {
      setStatus({
        type: "error",
        message: `You have already added the maximum number of questions (${formData.totalQuestions}).`,
      });
      return;
    }
    const newQuestions = [...formData.questions];
    newQuestions.push({
      questionText: "",
      options: ["", "", "", ""],
      correctAnswer: 0,
      explanation: "",
      imageUrl: "",
      sectionName: sectionName,
    });
    setFormData({ ...formData, questions: newQuestions });
    // Expand the new question by default
    setExpandedQuestions(prev => ({ ...prev, [newQuestions.length - 1]: true }));
  };

  const userInfo = JSON.parse(localStorage.getItem("userInfo")) || {};

  const getObtainedMarks = (result) => {
    const value = result?.marksObtained ?? result?.score;
    return Number.isFinite(Number(value)) ? Number(value) : 0;
  };

  const getPercentage = (result) => {
    const total = Number(examDetails?.totalMarks) || 0;
    if (!total) return 0;
    return Math.round((getObtainedMarks(result) / total) * 100);
  };

  const openAnswersModal = (result) => {
    setSelectedResult(result);
    setIsAnswersModalOpen(true);
  };

  const openDeleteModal = (exam) => {
    setExamToDelete(exam);
    setIsDeleteModalOpen(true);
    setActiveMenu(null);
  };

  const openTransferModal = (exam) => {
    const sourceClassroomId = exam.classroom?._id || exam.classroom;
    const firstTarget = classrooms.find(
      (classroom) => classroom._id !== sourceClassroomId,
    );

    setSelectedExam(exam);
    setTransferFormData({
      classroomId: firstTarget?._id || "",
      title: exam.title,
      date: exam.date ? new Date(exam.date).toISOString().slice(0, 16) : "",
    });
    setIsTransferModalOpen(true);
    setActiveMenu(null);
  };

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    if (formData.classroom) {
      fetchDraftQuestions(formData.classroom);
    }
  }, [formData.classroom]);

  useEffect(() => {
    if (
      formData.programType === "E-Zone" &&
      formData.officialPattern !== "none"
    ) {
      const patterns = {
        NEET: {
          duration: 200,
          totalMarks: 720,
          totalQuestions: 200,
          marksPerQuestion: 4,
          negativeMarks: 1,
          hasNegativeMarking: true,
          isNeetPattern: true,
          isNetPattern: false,
          sections: [
            { name: "Physics", totalQuestions: 50, attendQuestions: 45 },
            { name: "Chemistry", totalQuestions: 50, attendQuestions: 45 },
            { name: "Biology", totalQuestions: 100, attendQuestions: 90 },
          ],
        },
        JEE: {
          duration: 180,
          totalMarks: 300,
          totalQuestions: 90,
          marksPerQuestion: 4,
          negativeMarks: 1,
          hasNegativeMarking: true,
          isNeetPattern: false,
          isNetPattern: false,
          sections: [
            { name: "Physics", totalQuestions: 30, attendQuestions: 25 },
            { name: "Chemistry", totalQuestions: 30, attendQuestions: 25 },
            { name: "Mathematics", totalQuestions: 30, attendQuestions: 25 },
          ],
        },
        NET: {
          duration: 180,
          totalMarks: 200,
          totalQuestions: 145,
          marksPerQuestion: 2,
          negativeMarks: 0.5,
          hasNegativeMarking: true,
          isNeetPattern: false,
          isNetPattern: true,
          sections: [
            { name: "Part A", totalQuestions: 20, attendQuestions: 15, marksPerQuestion: 2, negativeMarks: 0.5 },
            { name: "Part B", totalQuestions: 50, attendQuestions: 35, marksPerQuestion: 2, negativeMarks: 0.5 },
            { name: "Part C", totalQuestions: 75, attendQuestions: 25, marksPerQuestion: 4, negativeMarks: 1 }
          ]
        },
        PSC: {
          duration: 75,
          totalMarks: 100,
          totalQuestions: 100,
          marksPerQuestion: 1,
          negativeMarks: 0.33,
          hasNegativeMarking: true,
          isNeetPattern: false,
          isNetPattern: false,
          sections: [],
        },
      };
      const pattern = patterns[formData.officialPattern];
      if (pattern) {
        setFormData((prev) => ({
          ...prev,
          ...pattern,
          examType: "official",
        }));
      }
    }
  }, [formData.officialPattern, formData.programType]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [examData, classData] = await Promise.all([
        getAdminExams().catch(() => []),
        getAdminClassrooms().catch(() => []),
      ]);
      setExams(Array.isArray(examData) ? examData : []);
      setClassrooms(Array.isArray(classData) ? classData : []);
      if (Array.isArray(classData) && classData.length > 0) {
        const defaultClass = classData[0];
        let defaultProgramType = 'PrimeOne';
        let defaultOfficialPattern = 'none';
        if (defaultClass.programType === 'E-Zone') {
            defaultProgramType = 'E-Zone';
            if (['NEET', 'JEE', 'PSC', 'NET'].includes(defaultClass.className)) {
                defaultOfficialPattern = defaultClass.className;
            }
        } else {
            defaultProgramType = defaultClass.programType || 'PrimeOne';
        }

        setFormData(prev => ({ 
            ...prev, 
            classroom: defaultClass._id,
            programType: defaultProgramType,
            officialPattern: defaultOfficialPattern
        }));
        await fetchDraftQuestions(defaultClass._id);
      }
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchDraftQuestions = async (classroomId = formData.classroom) => {
    setIsLoadingDrafts(true);
    try {
      if (!classroomId) {
        setDraftQuestions([]);
        return;
      }
      const params = { classroom: classroomId };
      const { data } = await getDraftQuestions(params);
      setDraftQuestions(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Error fetching draft questions:", error);
    } finally {
      setIsLoadingDrafts(false);
    }
  };

  const handleSaveExamDraft = async () => {
    if (!formData.title) {
      setStatus({
        type: "error",
        message: "Exam title is required to save a draft.",
      });
      return;
    }

    setIsSavingDraft(true);
    try {
      const draftData = {
        ...formData,
        status: "draft",
        // Ensure number conversion
        totalQuestions: parseInt(formData.totalQuestions),
        totalMarks: parseFloat(formData.totalMarks),
        marksPerQuestion: parseFloat(formData.marksPerQuestion),
        negativeMarks: parseFloat(formData.negativeMarks),
      };

      if (isEditing && editingExamId) {
        await updateBulkExam(editingExamId, draftData);
      } else {
        await createBulkExam(draftData);
      }

      setStatus({
        type: "success",
        message: "Exam progress saved as draft successfully!",
      });
      fetchData(); // Refresh the main exam list
    } catch (error) {
      console.error("Error saving exam draft:", error);
      setStatus({
        type: "error",
        message: error.response?.data?.message || "Failed to save exam draft.",
      });
    } finally {
      setIsSavingDraft(false);
    }
  };

  const handleLoadDraftQuestion = (draft) => {
    setCurrentStep(2);
    setFormData((prev) => ({
      ...prev,
      questions: [
        {
          questionText: draft.questionText,
          options: draft.options,
          correctAnswer: draft.correctAnswer,
          explanation: draft.explanation,
          imageUrl: draft.imageUrl || "",
          _id: draft._id,
        },
      ],
    }));
    setStatus({
      type: "success",
      message: "Draft loaded. You can edit and publish.",
    });
  };

  const handleDeleteDraftQuestion = async (draftId) => {
    if (!window.confirm("Delete draft question?")) return;
    try {
      await deleteQuestion(draftId);
      fetchDraftQuestions();
      setStatus({ type: "success", message: "Draft deleted." });
    } catch (error) {
      console.error("Error deleting draft question:", error);
      setStatus({ type: "error", message: "Failed to delete draft." });
    }
  };

  const handleClassroomChange = (classroomId) => {
    const selectedClass = classrooms.find(c => c._id === classroomId);
    if (selectedClass) {
        let updates = { classroom: classroomId };
        if (selectedClass.programType === 'E-Zone') {
            updates.programType = 'E-Zone';
            if (['NEET', 'JEE', 'PSC', 'NET'].includes(selectedClass.className)) {
                updates.officialPattern = selectedClass.className;
            } else {
                updates.officialPattern = 'none';
            }
        } else {
            updates.programType = selectedClass.programType || 'PrimeOne';
            updates.officialPattern = 'none';
        }
        setFormData(prev => ({
            ...prev,
            ...updates
        }));
    } else {
        setFormData(prev => ({ ...prev, classroom: classroomId }));
    }
  };

  const handleCreateExam = async (e) => {
    e.preventDefault();
    try {
      const finalData = { ...formData, status: "published" };

      if (isEditing && editingExamId) {
        await updateBulkExam(editingExamId, finalData);
        setStatus({ type: "success", message: "Exam published successfully!" });
      } else {
        await createBulkExam(finalData);
        setStatus({
          type: "success",
          message: "Exam created and published successfully!",
        });
      }
      setIsModalOpen(false);
      resetForm();
      fetchData();
      fetchDraftQuestions();
    } catch (error) {
      console.error("Error processing exam:", error);
      setStatus({
        type: "error",
        message: error.response?.data?.message || "Failed to process exam.",
      });
    }
  };

  const addQuestion = () => {
    if (formData.questions.length >= formData.totalQuestions) {
      setStatus({
        type: "error",
        message: `You have already added the maximum number of questions (${formData.totalQuestions}).`,
      });
      return;
    }
    setFormData({
      ...formData,
      questions: [
        ...formData.questions,
        {
          questionText: "",
          options: ["", "", "", ""],
          correctAnswer: 0,
          explanation: "",
          imageUrl: "",
          sectionName: "",
        },
      ],
    });
  };

  const resetForm = () => {
    const defaultClassroom = classrooms[0];
    let defaultProgramType = 'PrimeOne';
    let defaultOfficialPattern = 'none';

    if (defaultClassroom) {
        if (defaultClassroom.programType === 'E-Zone') {
            defaultProgramType = 'E-Zone';
            if (['NEET', 'JEE', 'PSC', 'NET'].includes(defaultClassroom.className)) {
                defaultOfficialPattern = defaultClassroom.className;
            }
        } else {
            defaultProgramType = defaultClassroom.programType || 'PrimeOne';
        }
    }

    setFormData({
      title: "",
      subject: "",
      classLevel: "10",
      date: "",
      duration: 90,
      isTimed: true,
      totalMarks: 100,
      totalQuestions: 25,
      marksPerQuestion: 4,
      negativeMarks: 1,
      hasNegativeMarking: true,
      classroom: defaultClassroom?._id || "",
      examCategory: "scheduled",
      examType: "subject-wise",
      programType: defaultProgramType,
      officialPattern: defaultOfficialPattern,
      sections: [],
      isNeetPattern: false,
      isNetPattern: false,
      questions: [
        {
          questionText: "",
          options: ["", "", "", ""],
          correctAnswer: 0,
          explanation: "",
          imageUrl: "",
          sectionName: "",
        },
      ],
    });
    setIsEditing(false);
    setEditingExamId(null);
  };

  const openEditModal = (exam) => {
    navigate(`/admin/exams/edit/${exam._id}`);
  };

  const handleDeleteExam = async (examId) => {
    try {
      setIsDeletingExam(true);
      await deleteExam(examId);
      setStatus({ type: "success", message: "Exam deleted successfully." });
      fetchData();
      setActiveMenu(null);
      setIsDeleteModalOpen(false);
      setExamToDelete(null);
    } catch (error) {
      setStatus({ type: "error", message: "Failed to delete exam." });
    } finally {
      setIsDeletingExam(false);
    }
  };

  const handleTransferExam = async (e) => {
    e.preventDefault();
    if (!selectedExam || !transferFormData.classroomId) {
      setStatus({ type: "error", message: "Please select a target classroom." });
      return;
    }

    setIsTransferring(true);
    try {
      const payload = {
        classroomId: transferFormData.classroomId,
        title: transferFormData.title,
      };
      if (transferFormData.setDate && transferFormData.date) {
        payload.date = transferFormData.date;
      }

      const response = await transferExam(selectedExam._id, payload);
      setStatus({
        type: "success",
        message: response.message || "Exam transferred successfully.",
      });
      setIsTransferModalOpen(false);
      setSelectedExam(null);
      fetchData();
    } catch (error) {
      setStatus({
        type: "error",
        message:
          error.response?.data?.message ||
          error.message ||
          "Failed to transfer exam.",
      });
    } finally {
      setIsTransferring(false);
    }
  };

  const removeQuestion = (index) => {
    const newQuestions = formData.questions.filter((_, i) => i !== index);
    setFormData({ ...formData, questions: newQuestions });
  };

  const handleQuestionChange = (index, field, value) => {
    const newQuestions = [...formData.questions];
    newQuestions[index][field] = value;
    setFormData({ ...formData, questions: newQuestions });
  };

  const [uploadingImage, setUploadingImage] = useState(null);

  const handleImageUpload = async (index, file) => {
    if (!file) return;
    setUploadingImage(index);
    const formDataUpload = new FormData();
    formDataUpload.append("image", file);
    try {
      const data = await uploadImage(formDataUpload);
      handleQuestionChange(index, "imageUrl", data.url);
    } catch (error) {
      console.error("Image upload failed:", error);
      alert("Failed to upload image. Please try again.");
    } finally {
      setUploadingImage(null);
    }
  };

  const fetchExamDetails = async (examId) => {
    try {
      setLoadingDetails(true);
      setIsDetailModalOpen(true);
      const data = await getExamDetails(examId);
      setExamDetails(data);
    } catch (error) {
      console.error("Error fetching exam details:", error);
      setStatus({ type: "error", message: "Failed to load exam details." });
    } finally {
      setLoadingDetails(false);
    }
  };

  const handleResetStudentResult = async (examId, studentId, studentName) => {
    if (
      !window.confirm(
        `Allow ${studentName || "student"} to re-appear for this exam?\n\nThis will clear their previous score and submission, allowing them to take the exam again.`,
      )
    )
      return;

    try {
      await resetStudentResult(examId, studentId);
      setStatus({
        type: "success",
        message: `Exam submission reset for ${studentName || "student"}. They can now re-take the exam.`,
      });
      fetchExamDetails(examId);
    } catch (error) {
      console.error("Error resetting student result:", error);
      setStatus({
        type: "error",
        message:
          error.response?.data?.message || "Failed to reset student result.",
      });
    }
  };

  const handleOptionChange = (qIndex, oIndex, value) => {
    const newQuestions = [...formData.questions];
    newQuestions[qIndex].options[oIndex] = value;
    setFormData({ ...formData, questions: newQuestions });
  };

  const handleResultSubmit = async (e) => {
    e.preventDefault();
    try {
      await submitAdminResult({
        examId: selectedExam._id,
        ...resultData,
      });
      setStatus({ type: "success", message: "Marks submitted successfully!" });
      setResultData({ studentId: "", marksObtained: "", remarks: "" });
    } catch (error) {
      setStatus({ type: "error", message: error || "Failed to submit marks." });
    }
  };

  const openResultModal = (exam) => {
    setSelectedExam(exam);
    const classroom = classrooms.find((c) => c._id === exam.classroom._id);
    setSelectedClassroom(classroom);
    setResultData((prev) => ({
      ...prev,
      studentId: classroom?.students[0]?._id || "",
    }));
    setIsResultModalOpen(true);
  };

  const filteredExams = exams.filter((exam) => {
    const matchesSearch =
      !examSearch.trim() ||
      exam.title?.toLowerCase().includes(examSearch.toLowerCase()) ||
      exam.subject?.toLowerCase().includes(examSearch.toLowerCase()) ||
      exam.classroom?.name?.toLowerCase().includes(examSearch.toLowerCase());
    const matchesStatus =
      examStatusFilter === "all" ||
      (examStatusFilter === "draft" ? exam.status === "draft" : exam.status !== "draft");
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="p-4 md:p-8 space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-[#0B1F3A] tracking-tight">Exams & Results</h1>
          <p className="text-slate-500 mt-1 text-sm">
            Manage academic exams, reports, and manual marks entry.
          </p>
        </div>
        <button
          onClick={() => navigate("/admin/exams/create")}
          className="inline-flex items-center justify-center gap-2 bg-[#1F5A96] text-white px-5 py-2.5 rounded-xl font-semibold text-sm hover:bg-[#164677] transition-all shadow-sm self-start sm:self-auto"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Create Exam</span>
        </button>
      </div>

      {/* Search & Status Filter Bar */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between bg-white p-3.5 rounded-2xl border border-[#CBE0F7]/70 shadow-sm">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={examSearch}
            onChange={(e) => {
              setExamSearch(e.target.value);
              setExamsPage(1);
            }}
            placeholder="Search by exam title, subject, or classroom..."
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1F5A96]"
          />
        </div>
        <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl self-start sm:self-auto">
          {[
            { key: "all", label: "All" },
            { key: "published", label: "Published" },
            { key: "draft", label: "Drafts" },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => {
                setExamStatusFilter(tab.key);
                setExamsPage(1);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                examStatusFilter === tab.key
                  ? "bg-white text-[#1F5A96] shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {status.message && (
        <div
          className={`p-4 rounded-xl flex items-center space-x-3 text-sm font-medium ${status.type === "success" ? "bg-emerald-50 text-emerald-700 border border-emerald-100" : "bg-rose-50 text-rose-700 border border-rose-100"}`}
        >
          {status.type === "success" ? (
            <CheckCircle2 className="w-5 h-5" />
          ) : (
            <AlertCircle className="w-5 h-5" />
          )}
          <span>{status.message}</span>
          <button
            onClick={() => setStatus({ type: "", message: "" })}
            className="ml-auto"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="w-10 h-10 border-4 border-[#CBE0F7] border-t-[#1F5A96] rounded-full animate-spin"></div>
        </div>
      ) : filteredExams.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-[#CBE0F7]">
          <Award className="w-14 h-14 text-slate-300 mx-auto mb-3" />
          <h3 className="text-lg font-bold text-[#0B1F3A]">
            {exams.length === 0 ? "No Exams Scheduled" : "No matching exams"}
          </h3>
          <p className="text-slate-500 text-sm mt-1">
            {exams.length === 0
              ? 'Start by clicking the "Create Exam" button.'
              : "Try clearing your search or status filter."}
          </p>
        </div>
      ) : (
        <>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredExams
            .slice((examsPage - 1) * examsItemsPerPage, examsPage * examsItemsPerPage)
            .map((exam) => (
            <div
              key={exam._id}
              className="bg-white rounded-2xl border border-[#CBE0F7]/80 shadow-sm hover:shadow-md hover:border-[#1F5A96]/40 transition-all flex flex-col overflow-hidden"
            >
              {/* Top Header */}
              <div className="px-5 pt-5 pb-3 flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-11 h-11 rounded-xl bg-[#EEF6FF] border border-[#CBE0F7] text-[#1F5A96] flex items-center justify-center shrink-0">
                    <Award className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {exam.subject && (
                        <span className="text-[11px] font-bold uppercase tracking-wider text-[#1F5A96] truncate">
                          {exam.subject}
                        </span>
                      )}
                      {exam.status === "draft" ? (
                        <span className="px-2 py-0.5 bg-amber-50 text-amber-700 text-[10px] font-bold rounded-full border border-amber-200 uppercase">
                          Draft
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 text-[10px] font-bold rounded-full border border-emerald-200 uppercase">
                          Published
                        </span>
                      )}
                    </div>
                    <p className="text-xs font-semibold text-slate-500 mt-0.5 truncate">
                      {exam.classroom?.className || exam.classLevel
                        ? `Class ${exam.classroom?.className || exam.classLevel}`
                        : exam.programType || "N/A"}
                    </p>
                  </div>
                </div>

                <div className="relative shrink-0">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveMenu(activeMenu === exam._id ? null : exam._id);
                    }}
                    className="p-1.5 hover:bg-slate-100 rounded-lg transition-all text-slate-400"
                  >
                    <MoreVertical className="w-4 h-4" />
                  </button>

                  {activeMenu === exam._id && (
                    <div className="absolute right-0 mt-1.5 w-48 bg-white border border-slate-200 rounded-2xl shadow-xl z-50 py-1.5 animate-in fade-in zoom-in-95 duration-150">
                      <button
                        onClick={() => openEditModal(exam)}
                        className="w-full px-4 py-2 text-left text-xs font-bold text-slate-700 hover:bg-[#EEF6FF] hover:text-[#1F5A96] flex items-center gap-2.5"
                      >
                        <Edit2 className="w-3.5 h-3.5 text-[#1F5A96]" />
                        Edit Exam
                      </button>
                      <button
                        onClick={() => openTransferModal(exam)}
                        className="w-full px-4 py-2 text-left text-xs font-bold text-slate-700 hover:bg-[#EEF6FF] hover:text-[#1F5A96] flex items-center gap-2.5"
                      >
                        <Copy className="w-3.5 h-3.5 text-cyan-600" />
                        Transfer to Class
                      </button>
                      <button
                        onClick={() => openDeleteModal(exam)}
                        className="w-full px-4 py-2 text-left text-xs font-bold text-rose-600 hover:bg-rose-50 flex items-center gap-2.5"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Delete Exam
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Body */}
              <div className="px-5 pb-4 flex-1 flex flex-col">
                <div className="flex items-center justify-between gap-2 mb-3">
                  <h3 className="text-base font-bold text-[#0B1F3A] line-clamp-1" title={exam.title}>
                    {exam.title}
                  </h3>
                  <span className="px-2 py-0.5 text-[10px] font-bold rounded-full border bg-[#EEF6FF] text-[#1F5A96] border-[#CBE0F7] uppercase shrink-0">
                    {exam.programType || "PrimeOne"}
                  </span>
                </div>

                <div className="space-y-2 text-xs text-slate-600">
                  <div className="flex items-center gap-2">
                    <Clock className="w-3.5 h-3.5 text-[#1F5A96] shrink-0" />
                    <span>
                      {new Date(exam.date).toLocaleDateString()} • {exam.duration} Mins
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <BookOpen className="w-3.5 h-3.5 text-[#1F5A96] shrink-0" />
                    <span className="truncate">
                      {exam.classroom?.name || "Global / No Classroom"} • {exam.totalMarks} Marks
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <User className="w-3.5 h-3.5 text-[#1F5A96] shrink-0" />
                    <span className="truncate">
                      By: <span className="font-semibold text-slate-700">{exam.teacher?.name || "Admin"}</span>{" "}
                      <span className="text-slate-400 capitalize">({exam.teacher?.role || "admin"})</span>
                    </span>
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="px-5 py-3 bg-[#F8FBFF] border-t border-slate-100 flex items-center gap-2">
                {exam.status === "draft" ? (
                  <button
                    onClick={() => openEditModal(exam)}
                    className="flex-1 py-2 bg-amber-500 text-white text-xs font-bold rounded-xl hover:bg-amber-600 transition-all flex items-center justify-center gap-1.5"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                    Resume Editing
                  </button>
                ) : (
                  <button
                    onClick={() => fetchExamDetails(exam._id)}
                    className="flex-1 py-2 bg-[#1F5A96] text-white text-xs font-bold rounded-xl hover:bg-[#164677] transition-all flex items-center justify-center gap-1.5"
                  >
                    <BarChart2 className="w-3.5 h-3.5" />
                    View Report
                  </button>
                )}
                <button
                  onClick={() => openResultModal(exam)}
                  className="px-3 py-2 bg-white text-[#1F5A96] text-xs font-bold rounded-xl hover:bg-[#EEF6FF] transition-all border border-[#CBE0F7] inline-flex items-center gap-1"
                  title="Add Manual Result"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Marks</span>
                </button>
              </div>
            </div>
          ))}
        </div>
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          <Pagination
            currentPage={examsPage}
            totalItems={filteredExams.length}
            itemsPerPage={examsItemsPerPage}
            onPageChange={setExamsPage}
            onItemsPerPageChange={setExamsItemsPerPage}
            itemLabel="exams"
            pageSizeOptions={[9, 18, 36]}
          />
        </div>
        </>
      )}

      {/* Exam Detail Modal (Dashboard) */}
      {isDetailModalOpen && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-900/60 backdrop-blur-md p-4 overflow-y-auto">
          <div className="bg-slate-50 rounded-[2.5rem] w-full max-w-5xl shadow-2xl animate-in zoom-in-95 duration-200 my-8 overflow-hidden border border-white/20">
            {loadingDetails ? (
              <div className="flex flex-col items-center justify-center py-40 space-y-4">
                <Loader2 className="w-12 h-12 text-indigo-600 animate-spin" />
                <p className="text-slate-500 font-medium">
                  Generating exam analytics...
                </p>
              </div>
            ) : (
              examDetails && (
                <div className="flex flex-col h-full max-h-[90vh]">
                  {/* Modal Header */}
                  <div className="bg-white p-6 md:p-8 border-b border-slate-100 flex justify-between items-start shrink-0">
                    <div className="flex gap-5 items-center">
                      <div className="p-4 bg-[#1F5A96] text-white rounded-[1.5rem] shadow-xl shadow-blue-100">
                        <Award className="w-8 h-8" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="px-2 py-0.5 bg-indigo-50 text-indigo-600 text-[10px] font-bold rounded-full uppercase tracking-wider">
                            {examDetails.subject}
                          </span>
                          <span className="text-xs text-slate-400 font-bold">
                            • Class {examDetails.classLevel}
                          </span>
                          <span className="text-xs text-slate-400 font-bold">
                            • Created by: {examDetails.teacher?.name || "Admin"}{" "}
                            ({examDetails.teacher?.role || "admin"})
                          </span>
                        </div>
                        <h2 className="text-2xl md:text-3xl font-black text-slate-900">
                          {examDetails.title}
                        </h2>
                      </div>
                    </div>
                    <button
                      onClick={() => setIsDetailModalOpen(false)}
                      className="p-2 hover:bg-slate-100 rounded-2xl transition-all"
                    >
                      <X className="w-6 h-6 text-slate-400" />
                    </button>
                  </div>

                  {/* Modal Content - Scrollable */}
                  <div className="overflow-y-auto p-6 md:p-8 space-y-8 flex-1 custom-scrollbar">
                    {/* Stats Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                      <div className="bg-white p-5 rounded-3xl border border-white shadow-sm flex items-center gap-4">
                        <div className="p-3 bg-blue-50 text-blue-600 rounded-2xl">
                          <Users className="w-6 h-6" />
                        </div>
                        <div>
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                            Attendance
                          </p>
                          <p className="text-xl font-black text-slate-900">
                            {examDetails.stats.attendedCount} /{" "}
                            {examDetails.stats.totalStudents}
                          </p>
                        </div>
                      </div>
                      <div className="bg-white p-5 rounded-3xl border border-white shadow-sm flex items-center gap-4">
                        <div className="p-3 bg-emerald-50 text-emerald-600 rounded-2xl">
                          <CheckCircle2 className="w-6 h-6" />
                        </div>
                        <div>
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                            Pass Rate
                          </p>
                          <p className="text-xl font-black text-slate-900">
                            {Math.round(
                              (examDetails.results.filter(
                                (r) =>
                                  getObtainedMarks(r) /
                                    examDetails.totalMarks >=
                                  0.4,
                              ).length /
                                (examDetails.results.length || 1)) *
                                100,
                            )}
                            %
                          </p>
                        </div>
                      </div>
                      <div className="bg-white p-5 rounded-3xl border border-white shadow-sm flex items-center gap-4">
                        <div className="p-3 bg-amber-50 text-amber-600 rounded-2xl">
                          <Award className="w-6 h-6" />
                        </div>
                        <div>
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                            Avg. Score
                          </p>
                          <p className="text-xl font-black text-slate-900">
                            {Math.round(
                              examDetails.results.reduce(
                                (acc, r) => acc + getObtainedMarks(r),
                                0,
                              ) / (examDetails.results.length || 1),
                            )}
                          </p>
                        </div>
                      </div>
                      <div className="bg-white p-5 rounded-3xl border border-white shadow-sm flex items-center gap-4">
                        <div className="p-3 bg-violet-50 text-violet-600 rounded-2xl">
                          <Clock className="w-6 h-6" />
                        </div>
                        <div>
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                            Duration
                          </p>
                          <p className="text-xl font-black text-slate-900">
                            {examDetails.duration}m
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Detailed Results & Rankings */}
                    <div className="bg-white rounded-[2rem] border border-white shadow-sm overflow-hidden">
                      <div className="p-6 border-b border-slate-50 flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                          <TrendingUp className="w-5 h-5 text-indigo-600" />
                          Student Rankings & Detailed Scores
                        </h3>
                        <div className="flex items-center gap-4">
                          <div className="relative">
                            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                            <input
                              type="text"
                              placeholder="Search student..."
                              value={resultSearchQuery}
                              onChange={(e) =>
                                setResultSearchQuery(e.target.value)
                              }
                              className="pl-9 pr-4 py-2 bg-slate-50 border border-slate-100 rounded-xl text-xs outline-none focus:ring-2 focus:ring-indigo-500 w-full md:w-48"
                            />
                          </div>
                        </div>
                      </div>

                      <div className="overflow-x-auto">
                        <table className="w-full text-left">
                          <thead>
                            <tr className="bg-slate-50/50">
                              <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                                Rank
                              </th>
                              <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                                Student Name
                              </th>
                              <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider text-center">
                                Score
                              </th>
                              <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider text-center">
                                Percentage
                              </th>
                              <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                                Time Taken
                              </th>
                              <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                                Status
                              </th>
                              <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider text-right">
                                Answers
                              </th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-50 text-sm">
                            {(() => {
                              const filteredResults = examDetails.results.filter((r) =>
                                r.student?.name
                                  ?.toLowerCase()
                                  .includes(resultSearchQuery.toLowerCase()),
                              );
                              const paginatedResults = filteredResults.slice(
                                (resultsPage - 1) * resultsItemsPerPage,
                                resultsPage * resultsItemsPerPage,
                              );
                              return paginatedResults.map((result, idx) => {
                                const rankIdx = (resultsPage - 1) * resultsItemsPerPage + idx;
                                const obtained = getObtainedMarks(result);
                                const percentage = getPercentage(result);
                                return (
                                  <tr
                                    key={result._id}
                                    className="hover:bg-slate-50/50 transition-colors"
                                  >
                                    <td className="px-6 py-4 font-black text-slate-900">
                                      {rankIdx === 0 ? (
                                        <span className="flex items-center gap-1.5 text-amber-500">
                                          <Award className="w-4 h-4" /> 1st
                                        </span>
                                      ) : rankIdx === 1 ? (
                                        <span className="flex items-center gap-1.5 text-slate-400">
                                          <Award className="w-4 h-4" /> 2nd
                                        </span>
                                      ) : rankIdx === 2 ? (
                                        <span className="flex items-center gap-1.5 text-orange-400">
                                          <Award className="w-4 h-4" /> 3rd
                                        </span>
                                      ) : (
                                        `#${rankIdx + 1}`
                                      )}
                                    </td>
                                    <td className="px-6 py-4 text-slate-900 font-bold">
                                      {result.student?.name}
                                    </td>
                                    <td className="px-6 py-4 text-center font-black text-indigo-600">
                                      {obtained} / {examDetails.totalMarks}
                                    </td>
                                    <td className="px-6 py-4 text-center font-bold text-slate-600">
                                      {percentage}%
                                    </td>
                                    <td className="px-6 py-4 text-slate-500">
                                      {result.timeTaken
                                        ? `${Math.floor(result.timeTaken / 60)}m ${result.timeTaken % 60}s`
                                        : "N/A"}
                                    </td>
                                    <td className="px-6 py-4">
                          <span
                                        className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${percentage >= 40 ? "bg-emerald-50 text-emerald-600" : "bg-rose-50 text-rose-600"}`}
                                      >
                                        {percentage >= 40 ? "Passed" : "Failed"}
                                      </span>
                                    </td>
                                    <td className="px-6 py-4 text-right flex items-center justify-end gap-2">
                                      <button
                                        type="button"
                                        onClick={() => openAnswersModal(result)}
                                        className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-indigo-50 text-indigo-700 text-xs font-black hover:bg-indigo-100 transition-all"
                                      >
                                        View{" "}
                                        <ChevronRight className="w-4 h-4" />
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() =>
                                          handleResetStudentResult(
                                            examDetails._id,
                                            result.student?._id,
                                            result.student?.name,
                                          )
                                        }
                                        title="Allow Student to Re-take Exam"
                                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 text-amber-700 hover:bg-amber-100 border border-amber-200 text-xs font-black transition-all"
                                      >
                                        <RotateCcw className="w-3.5 h-3.5" />
                                        <span>Allow Re-take</span>
                                      </button>
                                    </td>
                                  </tr>
                                );
                              });
                            })()}
                            {examDetails.results.length === 0 && (
                              <tr>
                                <td
                                  colSpan="7"
                                  className="px-6 py-12 text-center text-slate-400 font-medium"
                                >
                                  No results submitted yet for this exam.
                                </td>
                              </tr>
                            )}
                          </tbody>
                        </table>
                      </div>
                      <Pagination
                        currentPage={resultsPage}
                        totalItems={
                          examDetails.results.filter((r) =>
                            r.student?.name
                              ?.toLowerCase()
                              .includes(resultSearchQuery.toLowerCase()),
                          ).length
                        }
                        itemsPerPage={resultsItemsPerPage}
                        onPageChange={setResultsPage}
                        onItemsPerPageChange={setResultsItemsPerPage}
                        itemLabel="results"
                      />
                    </div>

                    {/* Questions Review Preview */}
                    <div className="space-y-4">
                      <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                        <BookOpen className="w-5 h-5 text-indigo-600" />
                        Exam Questions Review ({examDetails.questions.length})
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {examDetails.questions.map((q, qidx) => (
                          <div
                            key={q._id}
                            className="bg-white p-5 rounded-3xl border border-white shadow-sm space-y-3"
                          >
                            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider leading-none">
                              Question {qidx + 1}
                            </p>
                            <p className="text-sm font-bold text-slate-900 leading-relaxed line-clamp-2">
                              <FormattedText text={q.questionText} />
                            </p>
                            <div className="flex items-center gap-2 mt-2">
                              <span className="text-[10px] font-bold px-2 py-0.5 bg-emerald-50 text-emerald-600 rounded-full">
                                Correct: Option{" "}
                                {String.fromCharCode(65 + q.correctAnswer)}
                              </span>
                              {q.imageUrl && (
                                <span className="text-[10px] font-bold px-2 py-0.5 bg-blue-50 text-blue-600 rounded-full">
                                  Has Image
                                </span>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )
            )}
          </div>
        </div>
      )}

      

      {/* Enter Results Modal */}
      {isResultModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl p-8 w-full max-w-xl shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h2 className="text-2xl font-bold text-slate-800">
                  Enter Results
                </h2>
                <p className="text-sm text-slate-500 font-medium">
                  {selectedExam.title} - {selectedExam.subject}
                </p>
              </div>
              <button
                onClick={() => setIsResultModalOpen(false)}
                className="p-2 hover:bg-slate-100 rounded-xl transition-all"
              >
                <X className="w-6 h-6 text-slate-400" />
              </button>
            </div>
            <form onSubmit={handleResultSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
                  Select Student
                </label>
                <select
                  name="studentId"
                  value={resultData.studentId}
                  onChange={(e) =>
                    setResultData({ ...resultData, studentId: e.target.value })
                  }
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                >
                  {selectedClassroom?.students?.map((s) => (
                    <option key={s._id} value={s._id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
                  Marks Obtained (Max {selectedExam.totalMarks})
                </label>
                <input
                  type="number"
                  max={selectedExam.totalMarks}
                  name="marksObtained"
                  value={resultData.marksObtained}
                  onChange={(e) =>
                    setResultData({
                      ...resultData,
                      marksObtained: e.target.value,
                    })
                  }
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                  required
                  placeholder="85"
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
                  Remarks
                </label>
                <input
                  name="remarks"
                  value={resultData.remarks}
                  onChange={(e) =>
                    setResultData({ ...resultData, remarks: e.target.value })
                  }
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                  placeholder="Excellent performance!"
                />
              </div>
              <div className="flex gap-4 pt-4">
                <button
                  type="button"
                  onClick={() => setIsResultModalOpen(false)}
                  className="flex-1 py-3.5 text-slate-600 font-bold border border-slate-200 rounded-xl hover:bg-slate-50 transition-all"
                >
                  Close
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3.5 bg-[#1F5A96] text-white font-bold rounded-xl hover:bg-[#164677] transition-all shadow-lg shadow-blue-100"
                >
                  Submit Marks
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Student Answers Modal */}
      {isAnswersModalOpen && examDetails && selectedResult && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-slate-900/60 backdrop-blur-md p-4 overflow-y-auto">
          <div className="bg-white rounded-[2.5rem] w-full max-w-4xl shadow-2xl my-8 overflow-hidden border border-white/20">
            <div className="bg-white p-6 md:p-7 border-b border-slate-100 flex justify-between items-start">
              <div className="space-y-1">
                <p className="text-xs font-black text-slate-400 uppercase tracking-wider">
                  Student Answers
                </p>
                <h3 className="text-xl md:text-2xl font-black text-slate-900">
                  {selectedResult.student?.name || "Student"}
                </h3>
                <p className="text-sm text-slate-500 font-bold">
                  Score: {getObtainedMarks(selectedResult)} /{" "}
                  {examDetails.totalMarks} ({getPercentage(selectedResult)}%)
                  {selectedResult.timeTaken
                    ? ` • Time: ${Math.floor(selectedResult.timeTaken / 60)}m ${selectedResult.timeTaken % 60}s`
                    : ""}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsAnswersModalOpen(false)}
                className="p-2 hover:bg-slate-100 rounded-2xl transition-all"
              >
                <X className="w-6 h-6 text-slate-400" />
              </button>
            </div>

            <div className="p-6 md:p-7 overflow-y-auto max-h-[75vh] space-y-5 custom-scrollbar bg-slate-50">
              {examDetails.questions.map((q, qidx) => {
                const ans = (selectedResult.answers || []).find((a) => {
                  const aId = a?.questionId?._id || a?.questionId;
                  return aId?.toString?.() === q._id?.toString?.();
                });
                const selected = ans?.selectedOption;
                const isAttempted = selected !== null && selected !== undefined;
                const isCorrect = ans?.isCorrect === true;
                return (
                  <div
                    key={q._id}
                    className="bg-white rounded-[1.75rem] border border-white shadow-sm p-5 space-y-4"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="space-y-1">
                        <p className="text-xs font-black text-slate-400 uppercase tracking-wider">
                          Question {qidx + 1}
                        </p>
                        <p className="text-sm md:text-base font-black text-slate-900 leading-relaxed">
                          <FormattedText text={q.questionText} />
                        </p>
                      </div>
                      <span
                        className={`shrink-0 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${!isAttempted ? "bg-slate-100 text-slate-600" : isCorrect ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"}`}
                      >
                        {!isAttempted
                          ? "Not Attempted"
                          : isCorrect
                            ? "Correct"
                            : "Wrong"}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {q.options.map((opt, oidx) => {
                        const isSelected = isAttempted && selected === oidx;
                        const isRight = q.correctAnswer === oidx;
                        const base =
                          "rounded-2xl border px-4 py-3 text-sm font-bold flex items-start gap-3";
                        const style = isRight
                          ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                          : isSelected
                            ? "bg-indigo-50 border-indigo-200 text-indigo-900"
                            : "bg-slate-50 border-slate-200 text-slate-700";
                        return (
                          <div key={oidx} className={`${base} ${style}`}>
                            <span className="mt-0.5 inline-flex items-center justify-center w-7 h-7 rounded-xl bg-white/80 border border-white/60 text-xs font-black">
                              {String.fromCharCode(65 + oidx)}
                            </span>
                            <div className="flex-1">
                              <p className="leading-relaxed"><FormattedText text={opt} /></p>
                              <div className="flex flex-wrap gap-2 mt-2">
                                {isRight && (
                                  <span className="text-[10px] font-black px-2 py-0.5 bg-white/70 rounded-full">
                                    Correct
                                  </span>
                                )}
                                {isSelected && (
                                  <span className="text-[10px] font-black px-2 py-0.5 bg-white/70 rounded-full">
                                    Selected
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                      <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 rounded-full">
                        Correct: {String.fromCharCode(65 + q.correctAnswer)}
                      </span>
                      <span className="px-2 py-0.5 bg-indigo-50 text-indigo-700 rounded-full">
                        Student:{" "}
                        {isAttempted ? String.fromCharCode(65 + selected) : "—"}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Transfer Exam Modal */}
      {isTransferModalOpen && selectedExam && (
        <div className="fixed inset-0 z-[130] flex items-center justify-center bg-slate-900/60 backdrop-blur-md p-4">
          <form
            onSubmit={handleTransferExam}
            className="bg-white rounded-3xl p-7 w-full max-w-lg shadow-2xl animate-in zoom-in-95 duration-200 border border-white/20 space-y-5"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-4">
                <div className="p-3 rounded-2xl bg-cyan-50 text-cyan-600">
                  <Copy className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-[10px] font-black text-cyan-600 uppercase tracking-widest">
                    Transfer Exam
                  </p>
                  <h2 className="text-xl font-black text-slate-900 mt-1">
                    {selectedExam.title}
                  </h2>
                  <p className="text-sm text-slate-500 font-medium mt-1">
                    Creates a new copy with the same questions in another
                    classroom.
                  </p>
                </div>
              </div>
              <button
                type="button"
                disabled={isTransferring}
                onClick={() => setIsTransferModalOpen(false)}
                className="p-2 hover:bg-slate-100 rounded-2xl transition-all disabled:opacity-50"
              >
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">
                  Target Classroom
                </label>
                <select
                  value={transferFormData.classroomId}
                  onChange={(e) =>
                    setTransferFormData({
                      ...transferFormData,
                      classroomId: e.target.value,
                    })
                  }
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-cyan-500 outline-none font-bold text-slate-700"
                  required
                >
                  <option value="">Select classroom</option>
                  {classrooms
                    .filter(
                      (classroom) =>
                        classroom._id !==
                        (selectedExam.classroom?._id || selectedExam.classroom),
                    )
                    .map((classroom) => (
                      <option key={classroom._id} value={classroom._id}>
                        {classroom.name} - Class {classroom.className}
                      </option>
                    ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">
                  New Exam Title
                </label>
                <input
                  value={transferFormData.title}
                  onChange={(e) =>
                    setTransferFormData({
                      ...transferFormData,
                      title: e.target.value,
                    })
                  }
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-cyan-500 outline-none font-bold text-slate-700"
                  placeholder="Exam title"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 flex items-center justify-between">
                  <span>Exam Date</span>
                  <label className="inline-flex items-center space-x-3">
                    <span className="text-xs font-medium text-slate-500">Set Date</span>
                    <input
                      type="checkbox"
                      checked={!!transferFormData.setDate}
                      onChange={(e) =>
                        setTransferFormData({
                          ...transferFormData,
                          setDate: e.target.checked,
                          date: e.target.checked ? transferFormData.date : "",
                        })
                      }
                      className="w-4 h-4"
                    />
                  </label>
                </label>
                <input
                  type="datetime-local"
                  value={transferFormData.date}
                  onChange={(e) =>
                    setTransferFormData({
                      ...transferFormData,
                      date: e.target.value,
                    })
                  }
                  disabled={!transferFormData.setDate}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-cyan-500 outline-none font-bold text-slate-700 disabled:opacity-50"
                />
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                disabled={isTransferring}
                onClick={() => setIsTransferModalOpen(false)}
                className="flex-1 py-3.5 bg-slate-100 text-slate-500 font-black rounded-2xl hover:bg-slate-200 transition-all disabled:opacity-60"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isTransferring || !transferFormData.classroomId}
                className="flex-[2] py-3.5 bg-[#1F5A96] text-white font-black rounded-2xl hover:bg-[#164677] transition-all shadow-lg shadow-blue-100 disabled:opacity-60 flex items-center justify-center gap-2"
              >
                {isTransferring && <Loader2 className="w-5 h-5 animate-spin" />}
                Transfer Exam
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Delete Exam Confirmation Modal */}
      {isDeleteModalOpen && examToDelete && (
        <div className="fixed inset-0 z-[130] flex items-center justify-center bg-slate-900/60 backdrop-blur-md p-4">
          <div className="bg-white rounded-3xl p-7 w-full max-w-lg shadow-2xl animate-in zoom-in-95 duration-200 border border-white/20">
            <div className="flex items-start justify-between gap-4 mb-4">
              <div className="flex items-start gap-4">
                <div className="p-3 rounded-2xl bg-rose-50 text-rose-600">
                  <AlertCircle className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="text-xl font-black text-slate-900">
                    Delete this exam?
                  </h2>
                  <p className="text-sm text-slate-500 font-medium mt-1">
                    This will permanently delete{" "}
                    <span className="font-black text-slate-700">
                      {examToDelete.title}
                    </span>
                    {examToDelete.subject ? ` (${examToDelete.subject})` : ""}.
                  </p>
                </div>
              </div>
              <button
                type="button"
                disabled={isDeletingExam}
                onClick={() => {
                  setIsDeleteModalOpen(false);
                  setExamToDelete(null);
                }}
                className="p-2 hover:bg-slate-100 rounded-2xl transition-all disabled:opacity-60"
              >
                <X className="w-6 h-6 text-slate-400" />
              </button>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                disabled={isDeletingExam}
                onClick={() => {
                  setIsDeleteModalOpen(false);
                  setExamToDelete(null);
                }}
                className="flex-1 py-3.5 text-slate-600 font-black border border-slate-200 rounded-2xl hover:bg-slate-50 transition-all disabled:opacity-60"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isDeletingExam}
                onClick={() => handleDeleteExam(examToDelete._id)}
                className="flex-1 py-3.5 bg-rose-600 text-white font-black rounded-2xl hover:bg-rose-700 transition-all shadow-lg shadow-rose-100 disabled:opacity-60 flex items-center justify-center gap-2"
              >
                {isDeletingExam ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <Trash2 className="w-5 h-5" />
                )}
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ExamsManagement;
