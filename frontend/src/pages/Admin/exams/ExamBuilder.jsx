import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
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
} from "../../../api/services";
import FormattedText from "../../../components/Shared/FormattedText";
import MathToolbar from "../../../components/Shared/MathToolbar";
import { normalizeMathText, handleMathPaste, insertMathSnippet } from "../../../utils/mathText";


const ExamBuilder = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditing = !!id;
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
    showAnswerKey: true,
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
      if (id) { await fetchExamToEdit(id); }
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

      if (isEditing && id) {
        await updateBulkExam(id, draftData);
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

      if (isEditing && id) {
        await updateBulkExam(id, finalData);
        setStatus({ type: "success", message: "Exam published successfully!" });
      } else {
        await createBulkExam(finalData);
        setStatus({
          type: "success",
          message: "Exam created and published successfully!",
        });
      }
      navigate("/admin/exams");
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

  const fetchExamToEdit = async (examId) => {
    try {
      setLoading(true);
      const exam = exams.find(e => e._id === examId) || await getExamDetails(examId);
      const questions = await getQuestions(exam._id);
      const classroomId = exam.classroom?._id || exam.classroom; // Handle both populated and unpopulated

      setFormData({
        title: exam.title,
        subject: exam.subject,
        classLevel: exam.classLevel,
        date: exam.date ? new Date(exam.date).toISOString().slice(0, 16) : "",
        duration: exam.duration,
        isTimed: exam.isTimed !== undefined ? exam.isTimed : true,
        totalMarks: exam.totalMarks,
        totalQuestions:
          exam.totalQuestions ||
          (Array.isArray(questions) ? questions.length : 0),
        marksPerQuestion: exam.marksPerQuestion || 1,
        negativeMarks: exam.negativeMarks || 0,
        hasNegativeMarking: (exam.negativeMarks || 0) > 0,
        classroom: classroomId,
        examCategory: exam.examCategory || "scheduled",
        examType: exam.examType || "subject-wise",
        programType: exam.programType || "PrimeOne",
        officialPattern: exam.officialPattern && exam.officialPattern !== "none" 
            ? exam.officialPattern 
            : (exam.isNetPattern ? "NET" : (exam.isNeetPattern ? "NEET" : "none")),
        sections: exam.sections || [],
        isNeetPattern: exam.isNeetPattern || false,
        isNetPattern: exam.isNetPattern || false,
        showAnswerKey: exam.showAnswerKey !== undefined ? exam.showAnswerKey : true,
        questions:
          Array.isArray(questions) && questions.length > 0
            ? questions.map((q) => ({
                questionText: q.questionText || "",
                options:
                  Array.isArray(q.options) && q.options.length === 4
                    ? q.options
                    : ["", "", "", ""],
                correctAnswer: q.correctAnswer || 0,
                explanation: q.explanation || "",
                imageUrl: q.imageUrl || "",
                sectionName: q.sectionName || "",
              }))
            : [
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
      setCurrentStep(1);
    } catch (error) {
      console.error("Error loading exam for editing:", error);
      setStatus({
        type: "error",
        message: "Failed to load exam questions for editing.",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteExam = async (examId) => {
    try {
      setIsDeletingExam(true);
      await deleteExam(examId);
      setStatus({ type: "success", message: "Exam deleted successfully." });
      fetchData();
      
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
    newQuestions[index][field] =
      field === "questionText" || field === "explanation"
        ? normalizeMathText(value)
        : value;
    setFormData({ ...formData, questions: newQuestions });
  };

  const activeFieldRef = useRef({});

  const handleToolbarInsert = (qIndex, snippet, cursorOffset) => {
    const active = activeFieldRef.current[qIndex];
    if (active && active.el) {
      insertMathSnippet(active.el, active.getValue(), snippet, cursorOffset, active.setValue);
    } else {
      const q = formData.questions[qIndex];
      insertMathSnippet(null, q?.questionText || "", snippet, cursorOffset, (val) =>
        handleQuestionChange(qIndex, "questionText", val)
      );
    }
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

  const handleOptionChange = (qIndex, oIndex, value) => {
    const newQuestions = [...formData.questions];
    newQuestions[qIndex].options[oIndex] = normalizeMathText(value);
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

  return (
    <div className="p-4 md:p-8 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-7xl mx-auto">
      <div className="bg-white rounded-[2rem] w-full shadow-xl shadow-slate-200/40 border border-slate-100 flex flex-col relative p-6 md:p-10">
        <form
              onSubmit={handleCreateExam}
              className="flex flex-col gap-8"
            >
              {/* Sticky Header */}
              <div className="flex justify-between items-center bg-transparent shrink-0">
                <div>
                  <h2 className="text-2xl font-bold text-slate-800">
                    {isEditing
                      ? "Edit Exam"
                      : currentStep === 1
                        ? "Step 1: Exam Details"
                        : "Step 2: Add Questions"}
                  </h2>
                  <p className="text-sm text-slate-500 font-medium">
                    {isEditing
                      ? `Modifying ${formData.title}`
                      : currentStep === 1
                        ? "Configure basic exam settings"
                        : "Create MCQ questions for the exam"}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    navigate("/admin/exams");
                    resetForm();
                  }}
                  className="p-2 hover:bg-slate-100 rounded-xl transition-all"
                >
                  <X className="w-6 h-6 text-slate-400" />
                </button>
              </div>

              {currentStep === 1 ? (
                <>
                  <div className="flex-1 overflow-y-auto p-4 md:p-8 custom-scrollbar">
                    <div className="grid grid-cols-2 gap-6">
                      <div className="col-span-2 grid grid-cols-2 gap-4 bg-indigo-50/50 p-4 rounded-2xl border border-indigo-100 mb-2">
                        <div>
                          <label className="block text-[10px] font-bold text-indigo-400 mb-1 uppercase tracking-widest">
                            Educational Program
                          </label>
                          <select
                            value={formData.programType}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                programType: e.target.value,
                                officialPattern: "none",
                              })
                            }
                            className="w-full px-4 py-2.5 bg-white border border-indigo-100 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-sm font-bold text-slate-700"
                          >
                            <option value="PrimeOne">PrimeOne</option>
                            <option value="Cluster">Cluster</option>
                            <option value="PlanB">PlanB</option>
                            <option value="Deep Roots">Deep Roots</option>
                            <option value="E-Zone">E-Zone (Competitive)</option>
                          </select>
                        </div>
                        {formData.programType === "E-Zone" && (
                          <div className="animate-in fade-in slide-in-from-left-4 duration-300">
                            <label className="block text-[10px] font-bold text-indigo-400 mb-1 uppercase tracking-widest">
                              Official Pattern
                            </label>
                            <select
                              value={formData.officialPattern}
                              onChange={(e) =>
                                setFormData({
                                  ...formData,
                                  officialPattern: e.target.value,
                                })
                              }
                              className="w-full px-4 py-2.5 bg-white border border-indigo-100 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-sm font-bold text-slate-700"
                            >
                              <option value="none">Custom Pattern</option>
                              <option value="NEET">NEET Pattern</option>
                              <option value="JEE">JEE Pattern</option>
                              <option value="NET">NET Pattern</option>
                              <option value="PSC">PSC Pattern</option>
                            </select>
                          </div>
                        )}
                      </div>

                      <div className="col-span-2">
                        <label className="block text-sm font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
                          Exam Title
                        </label>
                        <input
                          name="title"
                          value={formData.title}
                          onChange={(e) =>
                            setFormData({ ...formData, title: e.target.value })
                          }
                          className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                          required
                          placeholder="Unit Test 1"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
                          Subject
                        </label>
                        <input
                          name="subject"
                          value={formData.subject}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              subject: e.target.value,
                            })
                          }
                          className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                          required
                          placeholder="Mathematics"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
                          Classroom
                        </label>
                        <select
                          name="classroom"
                          value={formData.classroom}
                          onChange={(e) =>
                            handleClassroomChange(e.target.value)
                          }
                          className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                        >
                          {classrooms.map((c) => (
                            <option key={c._id} value={c._id}>
                              {c.name} ({c.className} {c.board})
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
                          Exam Category
                        </label>
                        <select
                          name="examCategory"
                          value={formData.examCategory}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              examCategory: e.target.value,
                            })
                          }
                          className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                        >
                          <option value="scheduled">Scheduled Exam</option>
                          <option value="practice">Practice Exam</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
                          Enable Timer
                        </label>
                        <div className="flex items-center justify-between">
                          <div className="text-sm text-slate-500">
                            Require students to finish within a set duration
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              setFormData((prev) => ({
                                ...prev,
                                isTimed: !prev.isTimed,
                              }))
                            }
                            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${formData.isTimed ? "bg-indigo-600" : "bg-slate-300"}`}
                          >
                            <span
                              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${formData.isTimed ? "translate-x-6" : "translate-x-1"}`}
                            />
                          </button>
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
                          Show Answer Key
                        </label>
                        <div className="flex items-center justify-between">
                          <div className="text-sm text-slate-500">
                            Allow students to view detailed solutions after submitting
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              setFormData((prev) => ({
                                ...prev,
                                showAnswerKey: !prev.showAnswerKey,
                              }))
                            }
                            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${formData.showAnswerKey ? "bg-indigo-600" : "bg-slate-300"}`}
                          >
                            <span
                              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${formData.showAnswerKey ? "translate-x-6" : "translate-x-1"}`}
                            />
                          </button>
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
                          Duration (mins)
                        </label>
                        <input
                          type="number"
                          name="duration"
                          min={1}
                          value={formData.duration}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              duration: parseInt(e.target.value) || 0,
                            })
                          }
                          disabled={!formData.isTimed}
                          className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                        />
                      </div>
                      {formData.examCategory === "practice" && (
                        <div>
                          <label className="block text-sm font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
                            Practice Type
                          </label>
                          <select
                            name="examType"
                            value={formData.examType}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                examType: e.target.value,
                              })
                            }
                            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                          >
                            <option value="subject-wise">Subject-wise</option>
                            <option value="mock">Full Mock</option>
                          </select>
                        </div>
                      )}
                      {formData.examCategory === "scheduled" && (
                        <div>
                          <label className="block text-sm font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
                            Date
                          </label>
                          <input
                            type="datetime-local"
                            name="date"
                            value={formData.date}
                            onChange={(e) =>
                              setFormData({ ...formData, date: e.target.value })
                            }
                            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                            required
                          />
                        </div>
                      )}
                      <div>
                        <label className="block text-sm font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
                          Number of Questions
                        </label>
                        <input
                          type="number"
                          name="totalQuestions"
                          value={formData.totalQuestions}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              totalQuestions: parseInt(e.target.value) || 0,
                            })
                          }
                          className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
                          Total Marks
                        </label>
                        <input
                          type="number"
                          name="totalMarks"
                          value={formData.totalMarks}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              totalMarks: parseInt(e.target.value) || 0,
                            })
                          }
                          className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                          required
                        />
                      </div>

                      <div className="col-span-2 bg-slate-50 p-4 md:p-6 rounded-2xl border border-slate-200 space-y-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <div
                              className={`p-2 rounded-lg ${formData.hasNegativeMarking ? "bg-indigo-100 text-indigo-600" : "bg-slate-200 text-slate-400"}`}
                            >
                              <AlertCircle className="w-5 h-5" />
                            </div>
                            <div>
                              <p className="text-sm font-bold text-slate-800">
                                Negative Marking
                              </p>
                              <p className="text-xs text-slate-500 font-medium">
                                Enable for competitive exam patterns
                              </p>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              setFormData((prev) => ({
                                ...prev,
                                hasNegativeMarking: !prev.hasNegativeMarking,
                                negativeMarks: !prev.hasNegativeMarking ? 1 : 0,
                              }))
                            }
                            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${formData.hasNegativeMarking ? "bg-indigo-600" : "bg-slate-300"}`}
                          >
                            <span
                              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${formData.hasNegativeMarking ? "translate-x-6" : "translate-x-1"}`}
                            />
                          </button>
                        </div>

                        {formData.officialPattern === 'NET' ? (
                          <div className="space-y-4 pt-2">
                            {/* Part A & B */}
                            <div>
                              <p className="text-[10px] font-bold text-indigo-500 uppercase tracking-widest mb-2">Part A & B Markings</p>
                              <div className="grid grid-cols-2 gap-4">
                                <div>
                                  <label className="block text-[10px] font-bold text-slate-400 mb-1 uppercase tracking-widest">Correct Answer Mark</label>
                                  <input 
                                    type="number" 
                                    step="0.1"
                                    value={formData.marksPerQuestion} 
                                    onChange={(e) => {
                                      const val = parseFloat(e.target.value) || 0;
                                      setFormData(prev => {
                                        const nextSections = [...prev.sections];
                                        if (nextSections[0]) nextSections[0].marksPerQuestion = val;
                                        if (nextSections[1]) nextSections[1].marksPerQuestion = val;
                                        return { ...prev, marksPerQuestion: val, sections: nextSections };
                                      });
                                    }} 
                                    className="w-full px-4 py-2 bg-white border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-sm font-bold" 
                                  />
                                </div>
                                <div>
                                  <label className="block text-[10px] font-bold text-slate-400 mb-1 uppercase tracking-widest">Wrong Answer Mark</label>
                                  <input 
                                    type="number" 
                                    step="0.1"
                                    disabled={!formData.hasNegativeMarking}
                                    value={formData.negativeMarks} 
                                    onChange={(e) => {
                                      const val = parseFloat(e.target.value) || 0;
                                      setFormData(prev => {
                                        const nextSections = [...prev.sections];
                                        if (nextSections[0]) nextSections[0].negativeMarks = val;
                                        if (nextSections[1]) nextSections[1].negativeMarks = val;
                                        return { ...prev, negativeMarks: val, sections: nextSections };
                                      });
                                    }} 
                                    className={`w-full px-4 py-2 bg-white border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-sm font-bold ${!formData.hasNegativeMarking ? 'opacity-50 cursor-not-allowed' : ''}`} 
                                  />
                                </div>
                              </div>
                            </div>

                            {/* Part C */}
                            <div>
                              <p className="text-[10px] font-bold text-indigo-500 uppercase tracking-widest mb-2">Part C Markings</p>
                              <div className="grid grid-cols-2 gap-4">
                                <div>
                                  <label className="block text-[10px] font-bold text-slate-400 mb-1 uppercase tracking-widest">Correct Answer Mark</label>
                                  <input 
                                    type="number" 
                                    step="0.1"
                                    value={formData.sections?.[2]?.marksPerQuestion ?? 4} 
                                    onChange={(e) => {
                                      const val = parseFloat(e.target.value) || 0;
                                      setFormData(prev => {
                                        const nextSections = [...prev.sections];
                                        if (nextSections[2]) nextSections[2].marksPerQuestion = val;
                                        return { ...prev, sections: nextSections };
                                      });
                                    }} 
                                    className="w-full px-4 py-2 bg-white border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-sm font-bold" 
                                  />
                                </div>
                                <div>
                                  <label className="block text-[10px] font-bold text-slate-400 mb-1 uppercase tracking-widest">Wrong Answer Mark</label>
                                  <input 
                                    type="number" 
                                    step="0.1"
                                    disabled={!formData.hasNegativeMarking}
                                    value={formData.sections?.[2]?.negativeMarks ?? 1} 
                                    onChange={(e) => {
                                      const val = parseFloat(e.target.value) || 0;
                                      setFormData(prev => {
                                        const nextSections = [...prev.sections];
                                        if (nextSections[2]) nextSections[2].negativeMarks = val;
                                        return { ...prev, sections: nextSections };
                                      });
                                    }} 
                                    className={`w-full px-4 py-2 bg-white border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-sm font-bold ${!formData.hasNegativeMarking ? 'opacity-50 cursor-not-allowed' : ''}`} 
                                  />
                                </div>
                              </div>
                            </div>
                          </div>
                        ) : (
                          <div className="grid grid-cols-2 gap-4 pt-2">
                            <div>
                              <label className="block text-[10px] font-bold text-slate-400 mb-1 uppercase tracking-widest">
                                Correct Answer Mark
                              </label>
                              <input
                                type="number"
                                step="0.1"
                                value={formData.marksPerQuestion}
                                onChange={(e) =>
                                  setFormData({
                                    ...formData,
                                    marksPerQuestion:
                                      parseFloat(e.target.value) || 0,
                                  })
                                }
                                className="w-full px-4 py-2 bg-white border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-sm font-bold"
                              />
                            </div>
                            <div>
                              <label className="block text-[10px] font-bold text-slate-400 mb-1 uppercase tracking-widest">
                                Wrong Answer Mark
                              </label>
                              <input
                                type="number"
                                step="0.1"
                                disabled={!formData.hasNegativeMarking}
                                value={formData.negativeMarks}
                                onChange={(e) =>
                                  setFormData({
                                    ...formData,
                                    negativeMarks:
                                      parseFloat(e.target.value) || 0,
                                  })
                                }
                                className={`w-full px-4 py-2 bg-white border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-sm font-bold ${!formData.hasNegativeMarking ? "opacity-50 cursor-not-allowed" : ""}`}
                              />
                            </div>
                          </div>
                        )}

                        {formData.officialPattern === 'NET' && (
                          <div className="p-4 bg-indigo-50/50 border border-indigo-100 rounded-xl space-y-2 text-xs font-bold text-indigo-700">
                              <p className="uppercase tracking-wider text-[10px] text-indigo-400">NET Section-Specific Markings</p>
                              <div className="space-y-1 font-medium">
                                  <p>• Part A: +2.0 Marks for Correct, -0.5 Marks for Wrong (15 to attend)</p>
                                  <p>• Part B: +2.0 Marks for Correct, -0.5 Marks for Wrong (35 to attend)</p>
                                  <p>• Part C: +4.0 Marks for Correct, -1.0 Mark for Wrong (25 to attend)</p>
                              </div>
                          </div>
                        )}

                        {(() => {
                          const totalAttend =
                            formData.sections && formData.sections.length > 0
                              ? formData.sections.reduce(
                                  (acc, s) =>
                                    acc + (parseInt(s.attendQuestions) || 0),
                                  0,
                                )
                              : formData.totalQuestions;

                          const hasSectionSpecificMarks = formData.sections && formData.sections.length > 0 && formData.sections.some(s => s.marksPerQuestion !== undefined && s.marksPerQuestion !== null);
                          
                          let expectedMarks = 0;
                          if (hasSectionSpecificMarks) {
                              expectedMarks = formData.sections.reduce((acc, s) => acc + ((parseInt(s.attendQuestions) || 0) * (parseFloat(s.marksPerQuestion) || 0)), 0);
                          } else {
                              expectedMarks = totalAttend * formData.marksPerQuestion;
                          }

                          const hasMismatch = expectedMarks !== formData.totalMarks;

                          return (
                            hasMismatch && (
                              <div className="p-3 bg-amber-50 border border-amber-100 rounded-xl flex items-center gap-2 text-[11px] font-bold text-amber-700 animate-pulse">
                                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                                <span>
                                  {hasSectionSpecificMarks 
                                    ? `Calculation Mismatch: Section-specific marks sum up to ${expectedMarks} Total Marks (expected ${formData.totalMarks}). Please correct the fields.`
                                    : `Calculation Mismatch: ${totalAttend} Questions to Attend × ${formData.marksPerQuestion} Marks = ${expectedMarks} Total Marks. Please correct the fields.`
                                  }
                                </span>
                              </div>
                            )
                          );
                        })()}
                      </div>
                    </div>
                  </div>

                  {/* Sticky Footer for Step 1 */}
                  <div className="p-4 md:p-8 border-t border-slate-50 bg-slate-50/50 flex gap-4 justify-end shrink-0 mt-4 rounded-b-[2rem]">
                    <button
                      type="button"
                      onClick={handleSaveExamDraft}
                      disabled={isSavingDraft}
                      className="px-4 md:px-6 py-2.5 md:py-4 text-amber-600 font-bold border border-amber-200 rounded-xl hover:bg-amber-50 transition-all flex items-center justify-center gap-2"
                    >
                      {isSavingDraft ? (
                        <Loader2 className="w-5 h-5 animate-spin" />
                      ) : (
                        <Save className="w-5 h-5" />
                      )}
                      Save Draft
                    </button>
                    <div className="w-full max-w-xs">
                      <button
                        type="button"
                        onClick={() => {
                          const totalAttend =
                            formData.sections && formData.sections.length > 0
                              ? formData.sections.reduce(
                                  (acc, s) =>
                                    acc + (parseInt(s.attendQuestions) || 0),
                                  0,
                                )
                              : formData.totalQuestions;

                          const hasSectionSpecificMarks = formData.sections && formData.sections.length > 0 && formData.sections.some(s => s.marksPerQuestion !== undefined && s.marksPerQuestion !== null);
                          let expectedMarks = 0;
                          if (hasSectionSpecificMarks) {
                              expectedMarks = formData.sections.reduce((acc, s) => acc + ((parseInt(s.attendQuestions) || 0) * (parseFloat(s.marksPerQuestion) || 0)), 0);
                          } else {
                              expectedMarks = totalAttend * formData.marksPerQuestion;
                          }

                          if (expectedMarks !== formData.totalMarks) {
                            setStatus({
                              type: "error",
                              message: hasSectionSpecificMarks 
                                ? `Please correct the total marks calculation. Section-specific marks sum up to ${expectedMarks} (expected ${formData.totalMarks}).` 
                                : `Please correct the total marks calculation. Based on sections, students must attend ${totalAttend} questions.`,
                            });
                            return;
                          }
                          setCurrentStep(2);
                        }}
                        className="w-full py-2.5 md:py-4 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100 flex items-center justify-center gap-2"
                      >
                        Next: Add Questions <ChevronRight className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <div className="flex-1 overflow-y-auto p-4 md:p-8 custom-scrollbar">
                    <div className="space-y-6">
                      <div className="flex items-center justify-between">
                        <h4 className="text-sm font-semibold text-slate-700">
                          Exam Questions
                        </h4>
                        <button
                          type="button"
                          onClick={addQuestion}
                          disabled={
                            formData.questions.length >= formData.totalQuestions
                          }
                          className="flex items-center gap-2 text-indigo-600 font-bold text-sm bg-indigo-50 px-3 py-1.5 rounded-lg hover:bg-indigo-100 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          <Plus className="w-4 h-4" /> Add Question
                        </button>
                      </div>

                      {formData.sections && formData.sections.length > 0 && (
                        <div className="flex flex-wrap gap-4 p-4 bg-slate-50 rounded-2xl border border-slate-200">
                          {formData.sections.map((section) => {
                            const sectionCount = formData.questions.filter(
                              (q) => q.sectionName === section.name,
                            ).length;
                            return (
                              <div
                                key={section.name}
                                className="flex flex-col gap-1 min-w-[120px]"
                              >
                                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                                  {section.name}
                                </span>
                                <div className="flex items-center gap-2">
                                  <div className="h-1.5 flex-1 bg-slate-200 rounded-full overflow-hidden">
                                    <div
                                      className={`h-full transition-all duration-500 ${sectionCount > section.totalQuestions ? "bg-rose-500" : "bg-indigo-500"}`}
                                      style={{
                                        width: `${Math.min(100, (sectionCount / section.totalQuestions) * 100)}%`,
                                      }}
                                    ></div>
                                  </div>
                                  <span
                                    className={`text-[10px] font-black ${sectionCount > section.totalQuestions ? "text-rose-600" : "text-slate-600"}`}
                                  >
                                    {sectionCount}/{section.totalQuestions}
                                  </span>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}

                      <div className="flex items-center justify-between gap-3">
                        <h4 className="text-sm font-semibold text-slate-700">
                          Draft Actions
                        </h4>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={fetchDraftQuestions}
                            disabled={isLoadingDrafts}
                            className="px-3 py-2 text-xs font-bold rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200 disabled:opacity-50"
                          >
                            {isLoadingDrafts ? "Loading..." : "Refresh Drafts"}
                          </button>
                        </div>
                      </div>
                      <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 max-h-56 overflow-y-auto">
                        {draftQuestions.length === 0 ? (
                          <p className="text-xs text-slate-500">
                            No drafts available for this classroom.
                          </p>
                        ) : (
                          <ul className="space-y-2">
                            {draftQuestions.map((draft) => (
                              <li
                                key={draft._id}
                                className="flex items-center justify-between gap-2 bg-white p-2 rounded-lg border"
                              >
                                <div className="flex items-center gap-2">
                                  <span className="text-xs text-slate-700 truncate">
                                    {draft.questionText || "Untitled question"}
                                  </span>
                                  <span className="text-[10px] font-bold text-amber-700 bg-amber-100 px-2 py-0.5 rounded">
                                    Draft
                                  </span>
                                </div>
                                <div className="flex gap-1">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleLoadDraftQuestion(draft)
                                    }
                                    className="text-[10px] text-cyan-600 font-bold rounded px-2 py-1 border border-cyan-200 hover:bg-cyan-50"
                                  >
                                    Load
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleDeleteDraftQuestion(draft._id)
                                    }
                                    className="text-[10px] text-rose-600 font-bold rounded px-2 py-1 border border-rose-200 hover:bg-rose-50"
                                  >
                                    Delete
                                  </button>
                                </div>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    </div>
                    <div className="space-y-6">
                      <div className="flex justify-between items-center">
                        <h3 className="font-bold text-slate-800 uppercase tracking-wider text-sm">
                          MCQ Questions ({formData.questions.length})
                        </h3>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setViewMode("list")}
                            className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${viewMode === "list" ? "bg-indigo-600 text-white shadow-md shadow-indigo-200" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}
                          >
                            List View
                          </button>
                          {formData.sections && formData.sections.length > 0 && (
                            <button
                              type="button"
                              onClick={() => setViewMode("kanban")}
                              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${viewMode === "kanban" ? "bg-indigo-600 text-white shadow-md shadow-indigo-200" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}
                            >
                              Kanban Board
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={addQuestion}
                            disabled={
                              formData.questions.length >= formData.totalQuestions
                            }
                            className="flex items-center gap-2 text-indigo-600 font-bold text-sm bg-indigo-50 px-3 py-1.5 rounded-lg hover:bg-indigo-100 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            <Plus className="w-4 h-4" /> Add Question
                          </button>
                        </div>
                      </div>

                      {viewMode === "kanban" ? (
                        <div className="flex gap-4 overflow-x-auto pb-4 custom-scrollbar min-h-[50vh]">
                          {[
                            { name: "Unassigned", totalQuestions: Infinity },
                            ...(formData.sections || [])
                          ].map(section => {
                            const sectionQuestions = formData.questions
                              .map((q, i) => ({ ...q, originalIndex: i }))
                              .filter(q => section.name === "Unassigned" ? !q.sectionName : q.sectionName === section.name);

                            return (
                              <div 
                                key={section.name} 
                                className="flex-shrink-0 w-80 bg-slate-100/50 rounded-2xl border border-slate-200 flex flex-col"
                                onDragOver={handleDragOver}
                                onDrop={(e) => handleDrop(e, section.name === "Unassigned" ? "" : section.name)}
                              >
                                <div className="p-4 border-b border-slate-200/60 sticky top-0 bg-slate-100/90 backdrop-blur z-10 rounded-t-2xl flex items-center justify-between">
                                  <h4 className="font-black text-slate-700 uppercase tracking-widest text-xs">
                                    {section.name}
                                  </h4>
                                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${sectionQuestions.length > section.totalQuestions ? 'bg-rose-100 text-rose-700' : 'bg-slate-200 text-slate-600'}`}>
                                    {sectionQuestions.length} {section.name !== "Unassigned" && `/ ${section.totalQuestions}`}
                                  </span>
                                </div>
                                
                                <div className="p-3 flex-1 overflow-y-auto space-y-3 custom-scrollbar min-h-[150px]">
                                  {sectionQuestions.map((q) => {
                                    const qIndex = q.originalIndex;
                                    const isExpanded = expandedQuestions[qIndex];
                                    return (
                                      <div 
                                        key={qIndex}
                                        draggable
                                        onDragStart={(e) => handleDragStart(e, qIndex)}
                                        className={`bg-white rounded-xl border ${draggedQuestionIndex === qIndex ? 'border-indigo-400 shadow-md shadow-indigo-100 opacity-50' : 'border-slate-200 shadow-sm'} overflow-hidden transition-all hover:border-indigo-300 group cursor-move`}
                                      >
                                        <div className="p-3 flex items-start gap-3" onClick={() => toggleQuestionExpansion(qIndex)}>
                                          <div className="flex-1 space-y-1 min-w-0">
                                            <div className="flex items-center gap-2">
                                              <span className="text-[10px] font-black text-indigo-500 uppercase tracking-wider bg-indigo-50 px-1.5 py-0.5 rounded">Q#{qIndex + 1}</span>
                                              {q.imageUrl && <ImageIcon className="w-3.5 h-3.5 text-blue-400" />}
                                              </div>
                                              <p className={`text-xs font-bold text-slate-700 ${!isExpanded && 'line-clamp-2'} break-words`}>
                                                {q.questionText ? <FormattedText text={q.questionText} /> : <span className="text-slate-400 italic">Empty question text...</span>}
                                              </p>
                                            </div>
                                            {formData.questions.length > 1 && (
                                              <button
                                                type="button"
                                                onClick={(e) => { e.stopPropagation(); removeQuestion(qIndex); }}
                                                className="text-slate-400 hover:text-rose-500 transition-colors p-1"
                                              >
                                                <Trash2 className="w-3.5 h-3.5" />
                                              </button>
                                            )}
                                          </div>
                                          
                                          {isExpanded && (
                                            <div className="p-3 bg-slate-50 border-t border-slate-100 space-y-3 cursor-default" onClick={e => e.stopPropagation()}>
                                              <MathToolbar onInsert={(snippet, offset) => handleToolbarInsert(qIndex, snippet, offset)} />
                                              <textarea
                                                value={q.questionText}
                                                onChange={(e) => handleQuestionChange(qIndex, "questionText", e.target.value)}
                                                onPaste={(e) => handleMathPaste(e, q.questionText, (val) => handleQuestionChange(qIndex, "questionText", val))}
                                                onFocus={(e) => {
                                                  activeFieldRef.current[qIndex] = {
                                                    el: e.target,
                                                    getValue: () => formData.questions[qIndex]?.questionText || "",
                                                    setValue: (val) => handleQuestionChange(qIndex, "questionText", val),
                                                  };
                                                }}
                                                className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none min-h-[60px]"
                                                placeholder="Question text (e.g. H2O + CO2 -> H2CO3 or $x^2$)..."
                                              />
                                              {q.questionText && (
                                                <div className="p-2 bg-indigo-50/50 border border-indigo-100 rounded-lg text-xs font-semibold text-slate-800">
                                                  <span className="text-[9px] font-bold text-indigo-600 uppercase tracking-widest block mb-0.5">Live Formula Preview:</span>
                                                  <FormattedText text={q.questionText} />
                                                </div>
                                              )}
                                              <div className="space-y-2">
                                                {q.options.map((option, oIndex) => (
                                                  <div key={oIndex} className="flex flex-col gap-1">
                                                    <div className="flex items-center gap-2">
                                                      <input
                                                        type="radio"
                                                        name={`kanban-correct-${qIndex}`}
                                                        checked={q.correctAnswer === oIndex}
                                                        onChange={() => handleQuestionChange(qIndex, "correctAnswer", oIndex)}
                                                        className="accent-indigo-600 w-3 h-3"
                                                      />
                                                      <input
                                                        value={option}
                                                        onChange={(e) => handleOptionChange(qIndex, oIndex, e.target.value)}
                                                        onPaste={(e) => handleMathPaste(e, option, (val) => handleOptionChange(qIndex, oIndex, val))}
                                                        onFocus={(e) => {
                                                          activeFieldRef.current[qIndex] = {
                                                            el: e.target,
                                                            getValue: () => formData.questions[qIndex]?.options?.[oIndex] || "",
                                                            setValue: (val) => handleOptionChange(qIndex, oIndex, val),
                                                          };
                                                        }}
                                                        className="flex-1 px-2 py-1.5 text-xs bg-white border border-slate-200 rounded-md focus:ring-1 focus:ring-indigo-500 outline-none"
                                                        placeholder={`Option ${String.fromCharCode(65 + oIndex)}`}
                                                      />
                                                    </div>
                                                    {option && (
                                                      <div className="ml-5 text-[11px] text-slate-600 bg-white p-1 rounded border border-slate-100">
                                                        <FormattedText text={option} />
                                                      </div>
                                                    )}
                                                  </div>
                                                ))}
                                              </div>
                                              <div className="flex gap-2 pt-1 border-t border-slate-200 flex-wrap">
                                                {formData.sections.filter(s => s.name !== section.name).map(s => (
                                                  <button
                                                    key={s.name}
                                                    type="button"
                                                    onClick={() => handleQuestionChange(qIndex, "sectionName", s.name)}
                                                    className="text-[9px] font-bold text-slate-500 bg-slate-200 hover:bg-slate-300 px-2 py-1 rounded transition-colors"
                                                  >
                                                    Move to {s.name}
                                                  </button>
                                                ))}
                                              </div>
                                            </div>
                                          )}
                                      </div>
                                    );
                                  })}
                                </div>
                                
                                {section.name !== "Unassigned" && (
                                  <div className="p-3 border-t border-slate-200/60 bg-slate-50/50 rounded-b-2xl">
                                    <button
                                      type="button"
                                      onClick={() => handleAddQuestionToSection(section.name)}
                                      disabled={formData.questions.length >= formData.totalQuestions}
                                      className="w-full py-2 flex items-center justify-center gap-1 text-xs font-bold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                      <Plus className="w-3.5 h-3.5" /> Add Question Here
                                    </button>
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      ) : (

                      <div className="space-y-6 max-h-[60vh] overflow-y-auto pr-2 custom-scrollbar">
                        {formData.questions.map((q, qIndex) => (
                          <div
                            key={qIndex}
                            className="p-5 bg-slate-50 rounded-2xl border border-slate-200 space-y-4 relative group"
                          >
                            {formData.questions.length > 1 && (
                              <button
                                type="button"
                                onClick={() => removeQuestion(qIndex)}
                                className="absolute top-4 right-4 p-2 text-rose-500 hover:bg-rose-50 rounded-lg transition-all opacity-0 group-hover:opacity-100"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                            <div className="flex gap-4 items-start">
                              <div className="flex-1 space-y-3">
                                <div className="flex items-center gap-4">
                                  <div className="flex-1">
                                    <label className="block text-xs font-bold text-slate-500 mb-1.5 uppercase tracking-wider">
                                      Question {qIndex + 1}
                                    </label>
                                    <MathToolbar
                                      className="mb-2"
                                      onInsert={(snippet, offset) => handleToolbarInsert(qIndex, snippet, offset)}
                                    />
                                    <textarea
                                      value={q.questionText}
                                      onChange={(e) =>
                                        handleQuestionChange(
                                          qIndex,
                                          "questionText",
                                          e.target.value,
                                        )
                                      }
                                      onPaste={(e) =>
                                        handleMathPaste(e, q.questionText, (val) =>
                                          handleQuestionChange(qIndex, "questionText", val)
                                        )
                                      }
                                      onFocus={(e) => {
                                        activeFieldRef.current[qIndex] = {
                                          el: e.target,
                                          getValue: () => formData.questions[qIndex]?.questionText || "",
                                          setValue: (val) => handleQuestionChange(qIndex, "questionText", val),
                                        };
                                      }}
                                      className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none min-h-[80px]"
                                      placeholder="Enter question here (e.g. H2O + CO2 -> H2CO3 or $x^2$)..."
                                      required
                                    />
                                    {q.questionText && (
                                      <div className="mt-2 p-3 bg-indigo-50/50 border border-indigo-100 rounded-xl text-sm font-semibold text-slate-800">
                                        <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest block mb-1">Live Formula Preview:</span>
                                        <FormattedText text={q.questionText} />
                                      </div>
                                    )}
                                  </div>
                                  {formData.sections &&
                                    formData.sections.length > 0 && (() => {
                                      const selectedSec = formData.sections.find(s => s.name === q.sectionName);
                                      return (
                                        <div className="w-44">
                                          <label className="block text-xs font-bold text-slate-500 mb-1.5 uppercase tracking-wider">
                                            Subject/Section
                                          </label>
                                          <select
                                            value={q.sectionName}
                                            onChange={(e) =>
                                              handleQuestionChange(
                                                qIndex,
                                                "sectionName",
                                                e.target.value,
                                              )
                                            }
                                            className="w-full px-3 py-2.5 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-xs font-bold"
                                            required
                                          >
                                            <option value="">
                                              Select Section
                                            </option>
                                            {formData.sections.map((s) => (
                                              <option key={s.name} value={s.name}>
                                                {s.name}
                                              </option>
                                            ))}
                                          </select>
                                          {selectedSec && (selectedSec.marksPerQuestion !== undefined || selectedSec.negativeMarks !== undefined) && (
                                            <div className="mt-1.5 text-[10px] font-black text-indigo-600 uppercase tracking-wider">
                                              +{selectedSec.marksPerQuestion ?? formData.marksPerQuestion} / -{selectedSec.negativeMarks ?? formData.negativeMarks} Marks
                                            </div>
                                          )}
                                        </div>
                                      );
                                    })()}
                                </div>
                              </div>
                              <div className="w-32 flex flex-col items-center gap-2">
                                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">
                                  Image
                                </label>
                                <div className="relative group/img w-full aspect-square bg-white border-2 border-dashed border-slate-200 rounded-xl flex items-center justify-center overflow-hidden">
                                  {q.imageUrl ? (
                                    <>
                                      <img
                                        src={q.imageUrl}
                                        alt="Question"
                                        className="w-full h-full object-cover"
                                      />
                                      <button
                                        type="button"
                                        onClick={() =>
                                          handleQuestionChange(
                                            qIndex,
                                            "imageUrl",
                                            "",
                                          )
                                        }
                                        className="absolute inset-0 bg-slate-900/60 opacity-0 group-hover/img:opacity-100 transition-opacity flex items-center justify-center"
                                      >
                                        <Trash2 className="w-5 h-5 text-white" />
                                      </button>
                                    </>
                                  ) : (
                                    <label className="cursor-pointer flex flex-col items-center gap-1">
                                      {uploadingImage === qIndex ? (
                                        <Loader2 className="w-6 h-6 text-indigo-500 animate-spin" />
                                      ) : (
                                        <>
                                          <ImageIcon className="w-6 h-6 text-slate-400" />
                                          <span className="text-[10px] font-bold text-slate-400">
                                            UPLOAD
                                          </span>
                                        </>
                                      )}
                                      <input
                                        type="file"
                                        accept="image/*"
                                        className="hidden"
                                        onChange={(e) =>
                                          handleImageUpload(
                                            qIndex,
                                            e.target.files[0],
                                          )
                                        }
                                        disabled={uploadingImage === qIndex}
                                      />
                                    </label>
                                  )}
                                </div>
                              </div>
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                              {q.options.map((option, oIndex) => (
                                <div
                                  key={oIndex}
                                  className="flex flex-col gap-1"
                                >
                                  <div className="flex items-center gap-2">
                                    <input
                                      type="radio"
                                      name={`correct-${qIndex}`}
                                      checked={q.correctAnswer === oIndex}
                                      onChange={() =>
                                        handleQuestionChange(
                                          qIndex,
                                          "correctAnswer",
                                          oIndex,
                                        )
                                      }
                                      className="accent-indigo-600 w-4 h-4"
                                    />
                                    <input
                                      value={option}
                                      onChange={(e) =>
                                        handleOptionChange(
                                          qIndex,
                                          oIndex,
                                          e.target.value,
                                        )
                                      }
                                      onPaste={(e) =>
                                        handleMathPaste(e, option, (val) =>
                                          handleOptionChange(qIndex, oIndex, val)
                                        )
                                      }
                                      onFocus={(e) => {
                                        activeFieldRef.current[qIndex] = {
                                          el: e.target,
                                          getValue: () => formData.questions[qIndex]?.options?.[oIndex] || "",
                                          setValue: (val) => handleOptionChange(qIndex, oIndex, val),
                                        };
                                      }}
                                      className="flex-1 px-3 py-2 bg-white border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
                                      placeholder={`Option ${String.fromCharCode(65 + oIndex)}`}
                                      required
                                    />
                                  </div>
                                  {option && (
                                    <div className="ml-6 text-xs text-slate-600 bg-white/70 p-1.5 rounded-lg border border-slate-200">
                                      <FormattedText text={option} />
                                    </div>
                                  )}
                                </div>
                              ))}
                            </div>
                            <div>
                              <label className="block text-xs font-bold text-slate-500 mb-1.5 uppercase tracking-wider">
                                Explanation (Optional)
                              </label>
                              <input
                                value={q.explanation}
                                onChange={(e) =>
                                  handleQuestionChange(
                                    qIndex,
                                    "explanation",
                                    e.target.value,
                                  )
                                }
                                onPaste={(e) =>
                                  handleMathPaste(e, q.explanation, (val) =>
                                    handleQuestionChange(qIndex, "explanation", val)
                                  )
                                }
                                onFocus={(e) => {
                                  activeFieldRef.current[qIndex] = {
                                    el: e.target,
                                    getValue: () => formData.questions[qIndex]?.explanation || "",
                                    setValue: (val) => handleQuestionChange(qIndex, "explanation", val),
                                  };
                                }}
                                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
                                placeholder="Explain why the answer is correct..."
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                      )}
                    </div>
                  </div>

                  {/* Sticky Footer for Step 2 */}
                  <div className="p-4 md:p-8 border-t border-slate-50 bg-slate-50/50 flex gap-4 shrink-0 rounded-b-[2rem]">
                    <button
                      type="button"
                      onClick={() => setCurrentStep(1)}
                      className="flex-1 py-2.5 md:py-3.5 text-slate-600 font-bold border border-slate-200 rounded-xl hover:bg-slate-50 transition-all flex items-center justify-center gap-2"
                    >
                      <ChevronLeft className="w-5 h-5" /> Back
                    </button>
                    <button
                      type="button"
                      onClick={handleSaveExamDraft}
                      disabled={isSavingDraft}
                      className="flex-1 py-2.5 md:py-3.5 text-amber-600 font-bold border border-amber-200 rounded-xl hover:bg-amber-50 transition-all flex items-center justify-center gap-2"
                    >
                      {isSavingDraft ? (
                        <Loader2 className="w-5 h-5 animate-spin" />
                      ) : (
                        <Save className="w-5 h-5" />
                      )}
                      Save Progress
                    </button>
                    <button
                      type="submit"
                      className="flex-[2] py-2.5 md:py-3.5 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100"
                    >
                      {isEditing ? "Update & Publish" : "Create & Publish"}
                    </button>
                  </div>
                </>
              )}
            </form>
      </div>
    </div>
  );
};

export default ExamBuilder;