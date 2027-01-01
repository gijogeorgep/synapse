import { useEffect, useState, useMemo } from "react";
import { useAuth } from "../../context/AuthContext";
import {
    getMaterials,
    deleteMaterial,
    getMyClassrooms,
    deleteClassroomResource,
    uploadFile,
    updateClassroomResources
} from "../../api/services";
import {
    BookOpen,
    FileText,
    Plus,
    Search,
    Trash2,
    Eye,
    Filter,
    Loader2,
    GraduationCap,
    Clock,
    X,
    AlertCircle,
    FileSpreadsheet,
    Presentation,
    Download,
    Upload
} from "lucide-react";
import { getApiUrl } from "../../api/apiClient";
import CustomSelect from "../../components/Shared/CustomSelect";
import Pagination from "../../components/Shared/Pagination";
import toast from "react-hot-toast";

const TeacherMaterials = () => {
    const { user } = useAuth();
    const [materials, setMaterials] = useState([]);
    const [classrooms, setClassrooms] = useState([]);
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState(false);
    const [query, setQuery] = useState("");
    const [classroomFilter, setClassroomFilter] = useState("All");
    const [typeFilter, setTypeFilter] = useState("All"); // All | study_material | question_paper | lecture_note
    const [selectedMaterial, setSelectedMaterial] = useState(null);
    const [previewLoading, setPreviewLoading] = useState(false);
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [showUploadModal, setShowUploadModal] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [uploadForm, setUploadForm] = useState({ classroomId: "", title: "", file: null });
    const [currentPage, setCurrentPage] = useState(1);
    const ITEMS_PER_PAGE = 9;

    const getFileExtensionLabel = (item) => {
        const mimeMap = {
            "application/pdf": "PDF",
            "application/vnd.ms-powerpoint": "PPT",
            "application/vnd.openxmlformats-officedocument.presentationml.presentation": "PPTX",
            "application/msword": "DOC",
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "DOCX",
            "application/vnd.ms-excel": "XLS",
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": "XLSX",
            "text/csv": "CSV",
            "image/jpeg": "JPG",
            "image/jpg": "JPG",
            "image/png": "PNG",
            "image/webp": "WEBP",
        };
        const knownExts = new Set(["pdf", "ppt", "pptx", "doc", "docx", "xls", "xlsx", "csv", "txt", "jpg", "jpeg", "png", "gif", "webp"]);

        const ft = (item?.fileType || "").toLowerCase().trim();
        if (mimeMap[ft]) return mimeMap[ft];
        if (knownExts.has(ft)) return ft.toUpperCase();

        // Check title or URL filename segment for a real extension
        const titleSegment = (item?.title || "").split("?")[0].split("/").pop() || "";
        const titleExt = titleSegment.includes(".") ? titleSegment.split(".").pop().toLowerCase() : "";
        if (knownExts.has(titleExt)) return titleExt.toUpperCase();

        const url = item?.fileUrl || item?.url || "";
        const urlSegment = url.split("?")[0].split("/").pop() || "";
        const urlExt = urlSegment.includes(".") ? urlSegment.split(".").pop().toLowerCase() : "";
        if (knownExts.has(urlExt)) return urlExt.toUpperCase();

        if (url.includes("/image/")) return "IMG";
        return "FILE";
    };

    const loadData = async () => {
        setLoading(true);
        setLoadError(false);
        try {
            const [materialsData, classroomsData] = await Promise.all([
                getMaterials(),
                getMyClassrooms()
            ]);

            // 1. Process StudyMaterial model uploads
            const studyMaterials = (Array.isArray(materialsData) ? materialsData : [])
                .filter(m => m.uploadedBy === user._id || m.uploadedBy?._id === user._id)
                .map(m => ({
                    ...m,
                    type: 'study_material_model',
                    displayCategory: m.category === 'question_paper' ? 'Question Paper' : 'Study Material',
                    classroomId: m.classroom
                }));

            // 2. Process Classroom model lectureNotes
            const classroomNotes = [];
            (Array.isArray(classroomsData) ? classroomsData : []).forEach(cls => {
                if (cls.lectureNotes && cls.lectureNotes.length > 0) {
                    cls.lectureNotes.forEach(note => {
                        classroomNotes.push({
                            ...note,
                            type: 'lecture_note',
                            displayCategory: 'Lecture Note',
                            subject: cls.subjects?.[0] || 'General',
                            classroomId: cls._id,
                            classroomName: cls.name,
                            fileUrl: note.url, // Map url to fileUrl for consistency
                            fileType: getFileExtensionLabel({ title: note.title, url: note.url })
                        });
                    });
                }
            });

            setMaterials([...studyMaterials, ...classroomNotes]);
            setClassrooms(Array.isArray(classroomsData) ? classroomsData : []);
        } catch (error) {
            console.error("Error loading teacher materials:", error);
            setLoadError(true);
            toast.error("Failed to load materials");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    useEffect(() => {
        const onKeyDown = (e) => {
            if (e.key !== "Escape") return;
            if (deleteTarget) setDeleteTarget(null);
            else if (showUploadModal) setShowUploadModal(false);
            else if (selectedMaterial) setSelectedMaterial(null);
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [deleteTarget, showUploadModal, selectedMaterial]);

    const openPreview = (material) => {
        setPreviewLoading(true);
        setSelectedMaterial(material);
    };

    const getDownloadUrl = (item) => {
        const url = item?.fileUrl || item?.url || "";
        if (!url) return "";
        return item.type === "lecture_note"
            ? `${getApiUrl()}/materials/proxy?url=${encodeURIComponent(url)}&token=${user?.token}&download=true`
            : `${getApiUrl()}/materials/view/${item._id}/download.${(item.fileType || "pdf").toLowerCase()}?token=${user?.token}&download=true`;
    };

    const handleUploadSubmit = async (e) => {
        e.preventDefault();
        if (!uploadForm.classroomId || !uploadForm.file) {
            toast.error("Please select a classroom and a file.");
            return;
        }
        try {
            setUploading(true);
            const fd = new FormData();
            fd.append("file", uploadForm.file);
            const uploaded = await uploadFile(fd);
            await updateClassroomResources(uploadForm.classroomId, {
                lectureNote: {
                    title: uploadForm.title.trim() || uploadForm.file.name,
                    url: uploaded.url,
                },
            });
            toast.success("Resource uploaded successfully!");
            setShowUploadModal(false);
            setUploadForm({ classroomId: "", title: "", file: null });
            await loadData();
        } catch (error) {
            console.error("Upload error:", error);
            toast.error("Failed to upload resource");
        } finally {
            setUploading(false);
        }
    };

    const executeDelete = async () => {
        if (!deleteTarget) return;
        const item = deleteTarget;
        setDeleteTarget(null);
        try {
            if (item.type === 'lecture_note') {
                await deleteClassroomResource(item.classroomId, item._id);
            } else {
                await deleteMaterial(item._id);
            }
            toast.success("Material deleted successfully");
            setMaterials(prev => prev.filter(m => m._id !== item._id));
        } catch (error) {
            console.error("Delete error:", error);
            toast.error("Failed to delete material");
        }
    };

    const filteredMaterials = useMemo(() => {
        const q = query.trim().toLowerCase();
        return materials.filter(m => {
            const matchesQuery = !q || 
                (m.title || "").toLowerCase().includes(q) || 
                (m.subject || "").toLowerCase().includes(q);

            const matchesClassroom = classroomFilter === "All" || m.classroomId === classroomFilter;

            let matchesType = true;
            if (typeFilter !== "All") {
                if (typeFilter === "lecture_note") {
                    matchesType = m.type === "lecture_note";
                } else if (typeFilter === "question_paper") {
                    matchesType = m.category === "question_paper";
                } else {
                    matchesType = m.category === "study_material";
                }
            }

            return matchesQuery && matchesClassroom && matchesType;
        });
    }, [materials, query, classroomFilter, typeFilter]);

    const hasActiveFilters = query.trim() !== "" || classroomFilter !== "All" || typeFilter !== "All";
    const clearFilters = () => {
        setQuery("");
        setClassroomFilter("All");
        setTypeFilter("All");
    };

    useEffect(() => {
        setCurrentPage(1);
    }, [query, classroomFilter, typeFilter]);

    const paginatedMaterials = useMemo(() => {
        const start = (currentPage - 1) * ITEMS_PER_PAGE;
        return filteredMaterials.slice(start, start + ITEMS_PER_PAGE);
    }, [filteredMaterials, currentPage]);

    const getIcon = (item) => {
        const ext = (item.fileType || item.fileUrl?.split('.').pop() || '').toLowerCase();
        if (ext === 'ppt' || ext === 'pptx') return <Presentation className="w-6 h-6" />;
        if (ext === 'xls' || ext === 'xlsx' || ext === 'csv') return <FileSpreadsheet className="w-6 h-6" />;
        if (item.category === 'question_paper') return <FileText className="w-6 h-6" />;
        return <BookOpen className="w-6 h-6" />;
    };

    if (loading && materials.length === 0) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <Loader2 className="w-10 h-10 animate-spin text-[#1F5A96]" />
            </div>
        );
    }

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-6 duration-700 pb-20">
            {/* Header */}
            <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h1 className="text-3xl font-black text-[#0B1F3A] tracking-tight">My Uploaded Resources</h1>
                    <p className="text-[#3B4E66] mt-1">Aggregated view of lecture notes, PPTs, and study materials from all your classrooms.</p>
                </div>
                <button
                    type="button"
                    onClick={() => {
                        setUploadForm({ classroomId: classrooms[0]?._id || "", title: "", file: null });
                        setShowUploadModal(true);
                    }}
                    className="btn-primary-blue inline-flex items-center gap-2 px-6 py-3 rounded-2xl font-bold"
                >
                    <Plus className="w-5 h-5" />
                    Upload Resource
                </button>
            </header>

            {loadError && (
                <div className="glass-panel rounded-3xl border-rose-200 bg-rose-50/60 p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div className="flex items-center gap-3 text-rose-700">
                        <AlertCircle className="w-5 h-5 shrink-0" />
                        <span className="text-sm font-semibold">Failed to load materials. Please try again.</span>
                    </div>
                    <button
                        type="button"
                        onClick={loadData}
                        className="px-4 py-2 rounded-full bg-white border border-rose-200 text-rose-700 text-xs font-bold hover:bg-rose-50 transition-colors"
                    >
                        Retry
                    </button>
                </div>
            )}

            {/* Filters */}
            <div className="relative z-30 glass-panel p-6 rounded-[2rem] border-[#DCE7F5]">
                <div className="flex flex-col lg:flex-row gap-4">
                    <div className="flex-1 relative">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#3D6898]" />
                        <input
                            type="text"
                            placeholder="Search by title or subject..."
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            className="w-full pl-12 pr-4 py-3 rounded-2xl bg-white/80 border border-[#CBE0F7] focus:outline-none focus:ring-2 focus:ring-[#1F5A96] focus:bg-white text-sm font-medium text-[#0B1F3A] transition-all"
                        />
                    </div>

                    <div className="flex flex-wrap gap-3">
                        <CustomSelect
                            value={classroomFilter}
                            onChange={(val) => setClassroomFilter(val)}
                            icon={Filter}
                            placeholder="All Classrooms"
                            options={[
                                { value: "All", label: "All Classrooms" },
                                ...classrooms.map((c) => ({ value: c._id, label: c.name })),
                            ]}
                            className="min-w-[180px]"
                            buttonClassName="py-3"
                        />

                        <CustomSelect
                            value={typeFilter}
                            onChange={(val) => setTypeFilter(val)}
                            placeholder="All Types"
                            options={[
                                { value: "All", label: "All Types" },
                                { value: "study_material", label: "Study Material" },
                                { value: "question_paper", label: "Question Paper" },
                                { value: "lecture_note", label: "Lecture Notes / PPTs" },
                            ]}
                            className="min-w-[190px]"
                            buttonClassName="py-3"
                        />
                    </div>
                </div>
                <div className="mt-4 pt-3 border-t border-[#DCE7F5]/70 flex items-center justify-between text-xs font-semibold text-[#3D6898]">
                    <span>Showing {filteredMaterials.length} of {materials.length} resources</span>
                    {hasActiveFilters && (
                        <button
                            type="button"
                            onClick={clearFilters}
                            className="text-[#1F5A96] hover:underline font-bold"
                        >
                            Clear filters
                        </button>
                    )}
                </div>
            </div>

            {/* Materials Grid */}
            {filteredMaterials.length > 0 ? (
                <div className="space-y-6">
                    <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {paginatedMaterials.map((m) => {
                        const isLecture = m.type === 'lecture_note';
                        const isQuestionPaper = m.category === 'question_paper';
                        const fileExt = getFileExtensionLabel(m);
                        const classroomLabel = m.classroomName || classrooms.find(c => c._id === m.classroomId)?.name || "Global";
                        const formattedDate = m.createdAt
                            ? new Date(m.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })
                            : "Classroom resource";

                        return (
                            <div
                                key={m._id}
                                className="group glass-panel rounded-3xl border-[#DCE7F5] bg-white/85 hover:bg-white hover:shadow-xl hover:shadow-[#1F5A96]/10 hover:-translate-y-1 hover:border-[#3495E6]/50 transition-all duration-300 overflow-hidden flex flex-col"
                            >
                                {/* Top category accent strip */}
                                <div
                                    className={`h-1.5 w-full ${
                                        isLecture
                                            ? "bg-gradient-to-r from-amber-400 to-orange-500"
                                            : isQuestionPaper
                                            ? "bg-gradient-to-r from-emerald-400 to-teal-500"
                                            : "bg-gradient-to-r from-[#0D356E] via-[#1F5A96] to-[#3495E6]"
                                    }`}
                                />

                                <div className="p-6 flex-1 flex flex-col">
                                    {/* Top row: Icon + Category/Ext pills + Delete */}
                                    <div className="flex items-start justify-between gap-3 mb-4">
                                        <div className="flex items-center gap-3 min-w-0">
                                            <div
                                                className={`w-12 h-12 rounded-2xl shrink-0 flex items-center justify-center shadow-sm ${
                                                    isLecture
                                                        ? "bg-amber-50 text-amber-600 border border-amber-100"
                                                        : isQuestionPaper
                                                        ? "bg-emerald-50 text-emerald-600 border border-emerald-100"
                                                        : "bg-[#EEF6FF] text-[#1F5A96] border border-[#CBE0F7]"
                                                }`}
                                            >
                                                {getIcon(m)}
                                            </div>
                                            <div className="flex flex-wrap items-center gap-1.5">
                                                <span
                                                    className={`text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-lg ${
                                                        isLecture
                                                            ? "bg-amber-50 text-amber-700 border border-amber-200/60"
                                                            : isQuestionPaper
                                                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200/60"
                                                            : "bg-[#EEF6FF] text-[#1F5A96] border border-[#CBE0F7]"
                                                    }`}
                                                >
                                                    {m.displayCategory}
                                                </span>
                                                <span className="text-[10px] font-black uppercase tracking-wider px-2 py-1 rounded-lg bg-slate-100 text-[#3B4E66]">
                                                    {fileExt}
                                                </span>
                                            </div>
                                        </div>

                                        <button
                                            type="button"
                                            onClick={() => setDeleteTarget(m)}
                                            className="w-8 h-8 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-all flex items-center justify-center shrink-0"
                                            title="Delete Material"
                                            aria-label={`Delete ${m.title}`}
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>

                                    {/* Title & Subject */}
                                    <button
                                        type="button"
                                        onClick={() => openPreview(m)}
                                        title={m.title}
                                        className="text-left group/title"
                                    >
                                        <h3 className="text-base font-bold text-[#0B1F3A] group-hover/title:text-[#1F5A96] transition-colors line-clamp-2 leading-snug min-h-[2.75rem]">
                                            {m.title}
                                        </h3>
                                    </button>
                                    <p className="text-xs text-[#3D6898] font-bold uppercase tracking-wider mt-1.5 truncate">
                                        {m.subject || "General"}
                                    </p>

                                    {/* Metadata chips */}
                                    <div className="mt-auto pt-5 flex flex-wrap items-center gap-2 text-xs font-semibold text-[#3B4E66]">
                                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-[#F5F9FF] border border-[#DCE7F5] max-w-[175px]">
                                            <GraduationCap className="w-3.5 h-3.5 text-[#1F5A96] shrink-0" />
                                            <span className="truncate">{classroomLabel}</span>
                                        </span>
                                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-slate-50 border border-slate-100 text-[#3B4E66]">
                                            <Clock className="w-3.5 h-3.5 text-[#3D6898] shrink-0" />
                                            <span>{formattedDate}</span>
                                        </span>
                                    </div>
                                </div>

                                {/* Action Footer */}
                                <div className="px-5 py-3.5 bg-[#F8FBFF] border-t border-[#DCE7F5] flex items-center gap-2.5">
                                    <button
                                        type="button"
                                        onClick={() => openPreview(m)}
                                        className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#EEF6FF] border border-[#CBE0F7] text-[#1F5A96] hover:bg-[#1F5A96] hover:text-white hover:border-[#1F5A96] text-xs font-bold transition-all"
                                    >
                                        <Eye className="w-3.5 h-3.5" />
                                        <span>Preview</span>
                                    </button>
                                    <a
                                        href={getDownloadUrl(m)}
                                        download={m.title || true}
                                        className="inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl bg-white border border-[#DCE7F5] text-[#0B1F3A] hover:bg-emerald-50 hover:text-emerald-700 hover:border-emerald-200 text-xs font-bold transition-all"
                                        title="Download Material"
                                        aria-label={`Download ${m.title}`}
                                    >
                                        <Download className="w-3.5 h-3.5" />
                                        <span>Download</span>
                                    </a>
                                </div>
                            </div>
                        );
                    })}
                    </div>

                    <Pagination
                        currentPage={currentPage}
                        totalItems={filteredMaterials.length}
                        itemsPerPage={ITEMS_PER_PAGE}
                        onPageChange={(page) => {
                            setCurrentPage(page);
                            window.scrollTo({ top: 0, behavior: "smooth" });
                        }}
                        itemLabel="resources"
                    />
                </div>
            ) : (
                <div className="glass-panel rounded-[3rem] border-[#DCE7F5] p-20 flex flex-col items-center text-center">
                    <div className="w-20 h-20 rounded-full bg-[#EEF6FF] flex items-center justify-center mb-6">
                        <AlertCircle className="w-10 h-10 text-[#3D6898]" />
                    </div>
                    <h3 className="text-xl font-bold text-[#0B1F3A]">
                        {materials.length > 0 ? "No matching materials" : "No materials uploaded yet"}
                    </h3>
                    <p className="text-[#3B4E66] mt-2 max-w-sm">
                        {materials.length > 0
                            ? "Try adjusting your search query or filters to see your uploaded resources."
                            : "Upload lecture notes, PPTs, or study PDFs directly to any of your classrooms."}
                    </p>
                    {materials.length > 0 ? (
                        <button
                            type="button"
                            onClick={clearFilters}
                            className="mt-5 px-5 py-2.5 rounded-full bg-[#EEF6FF] border border-[#CBE0F7] text-[#1F5A96] text-xs font-bold hover:bg-[#E1EEFD] transition-colors"
                        >
                            Clear Filters
                        </button>
                    ) : (
                        <button
                            type="button"
                            onClick={() => {
                                setUploadForm({ classroomId: classrooms[0]?._id || "", title: "", file: null });
                                setShowUploadModal(true);
                            }}
                            className="mt-5 btn-primary-blue inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-xs font-bold"
                        >
                            <Plus className="w-4 h-4" />
                            Upload Resource
                        </button>
                    )}
                </div>
            )}

            {/* Preview Modal */}
            {selectedMaterial && (
                <div
                    className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md animate-in fade-in duration-300"
                    onClick={() => setSelectedMaterial(null)}
                >
                    <div
                        className="bg-white rounded-[2.5rem] shadow-2xl w-full max-w-5xl h-[85vh] flex flex-col overflow-hidden animate-in zoom-in-95 duration-300"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex items-center justify-between p-6 border-b border-[#DCE7F5]">
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 rounded-2xl bg-[#EEF6FF] text-[#1F5A96] flex items-center justify-center">
                                    {getIcon(selectedMaterial)}
                                </div>
                                <div>
                                    <h3 className="text-xl font-black text-[#0B1F3A] line-clamp-1">{selectedMaterial.title}</h3>
                                    <p className="text-xs font-bold text-[#3D6898] uppercase tracking-widest">{selectedMaterial.displayCategory}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <a
                                    href={getDownloadUrl(selectedMaterial)}
                                    download={selectedMaterial.title || true}
                                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#EEF6FF] text-[#1F5A96] hover:bg-[#E1EEFD] text-xs font-bold transition-colors"
                                >
                                    <Download className="w-4 h-4" />
                                    <span className="hidden sm:inline">Download</span>
                                </a>
                                <button 
                                    type="button"
                                    onClick={() => setSelectedMaterial(null)}
                                    aria-label="Close preview"
                                    className="w-11 h-11 rounded-full bg-slate-50 text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-all flex items-center justify-center"
                                >
                                    <X className="w-5 h-5" />
                                </button>
                            </div>
                        </div>

                        <div className="flex-1 bg-slate-100 relative overflow-hidden">
                            {previewLoading && (
                                <div className="absolute inset-0 z-10 flex items-center justify-center bg-white/80">
                                    <Loader2 className="w-8 h-8 animate-spin text-[#1F5A96]" />
                                    <span className="ml-3 text-sm font-semibold text-[#3B4E66]">Loading preview...</span>
                                </div>
                            )}
                            {(() => {
                                const url = selectedMaterial.fileUrl || selectedMaterial.url || "";
                                const token = user?.token || "";
                                const urlSegment = url.split('?')[0].split('/').pop() || '';
                                const urlExt = urlSegment.includes('.') ? urlSegment.split('.').pop().toLowerCase() : '';
                                const titleSegment = (selectedMaterial.title || '').split('?')[0].split('/').pop() || '';
                                const titleExt = titleSegment.includes('.') ? titleSegment.split('.').pop().toLowerCase() : '';
                                const detectedExt = urlExt || titleExt || getFileExtensionLabel(selectedMaterial).toLowerCase();

                                const isPdf = detectedExt === 'pdf' ||
                                    (selectedMaterial.fileType || "").toLowerCase() === 'pdf' ||
                                    url.toLowerCase().includes('.pdf');
                                const isImg = ['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(detectedExt) ||
                                    ['image/jpeg', 'image/png', 'image/jpg'].includes(selectedMaterial.fileType) ||
                                    /\.(jpe?g|png|gif|webp)(\?|$)/i.test(url) ||
                                    url.includes('/image/');
                                const isOffice = ['ppt', 'pptx', 'doc', 'docx', 'xls', 'xlsx'].includes(detectedExt) ||
                                    (selectedMaterial.fileType || "").toLowerCase().includes('presentation') ||
                                    (selectedMaterial.fileType || "").toLowerCase().includes('wordprocessingml');

                                const isLectureNote = selectedMaterial.type === 'lecture_note' && selectedMaterial.classroomId && selectedMaterial._id;
                                const lecturePreviewPdfUrl = isLectureNote
                                    ? `${getApiUrl()}/classrooms/view-note/${selectedMaterial.classroomId}/${selectedMaterial._id}/preview.pdf?token=${encodeURIComponent(token)}`
                                    : "";
                                const lectureImgUrl = isLectureNote
                                    ? `${getApiUrl()}/classrooms/view-note/${selectedMaterial.classroomId}/${selectedMaterial._id}?token=${encodeURIComponent(token)}`
                                    : "";

                                if (isImg) {
                                    const previewUrl = isLectureNote
                                        ? lectureImgUrl
                                        : `${getApiUrl()}/materials/view/${selectedMaterial._id}/image.${detectedExt || 'jpg'}?token=${encodeURIComponent(token)}`;

                                    return (
                                        <div className="w-full h-full flex items-center justify-center p-8 bg-white overflow-auto">
                                            <img
                                                src={previewUrl}
                                                alt={selectedMaterial.title}
                                                onLoad={() => setPreviewLoading(false)}
                                                onError={() => setPreviewLoading(false)}
                                                className="max-w-full max-h-full object-contain rounded-xl shadow-lg"
                                            />
                                        </div>
                                    );
                                } else if (isOffice || url.toLowerCase().includes('.ppt') || url.toLowerCase().includes('.doc') || url.toLowerCase().includes('.xls')) {
                                    const directUrl = url.replace('http://', 'https://');
                                    const googleUrl = `https://docs.google.com/viewer?url=${encodeURIComponent(directUrl)}&embedded=true`;
                                    return (
                                        <iframe
                                            src={googleUrl}
                                            title={selectedMaterial.title}
                                            onLoad={() => setPreviewLoading(false)}
                                            className="w-full h-full border-none bg-white"
                                        />
                                    );
                                } else if (isPdf || isLectureNote) {
                                    const previewUrl = isLectureNote
                                        ? lecturePreviewPdfUrl
                                        : `${getApiUrl()}/materials/view/${selectedMaterial._id}/preview.pdf?token=${encodeURIComponent(token)}`;

                                    return (
                                        <iframe
                                            src={previewUrl}
                                            title={selectedMaterial.title}
                                            onLoad={() => setPreviewLoading(false)}
                                            className="w-full h-full border-none bg-white"
                                        />
                                    );
                                } else {
                                    if (previewLoading) setPreviewLoading(false);
                                    return (
                                        <div className="w-full h-full flex flex-col items-center justify-center p-8 bg-white text-center">
                                            <div className="w-20 h-20 rounded-full bg-[#EEF6FF] flex items-center justify-center mb-4">
                                                <Presentation className="w-10 h-10 text-[#1F5A96]" />
                                            </div>
                                            <h4 className="text-lg font-bold text-[#0B1F3A]">Document Preview Not Supported</h4>
                                            <p className="text-sm text-[#3B4E66] max-w-xs mt-2">
                                                This file type cannot be previewed directly in the browser.
                                                You can try opening it in a new tab or downloading it.
                                            </p>
                                            <div className="flex gap-4 mt-6">
                                                <a
                                                    href={url}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="btn-primary-blue px-6 py-3 rounded-xl font-bold text-sm"
                                                >
                                                    Open in New Tab
                                                </a>
                                                <a
                                                    href={getDownloadUrl(selectedMaterial)}
                                                    download={selectedMaterial.title || true}
                                                    className="px-6 py-3 bg-[#EEF6FF] text-[#1F5A96] rounded-xl font-bold text-sm hover:bg-[#E1EEFD] transition-colors"
                                                >
                                                    Download
                                                </a>
                                            </div>
                                        </div>
                                    );
                                }
                            })()}
                        </div>

                        <div className="p-6 border-t border-[#DCE7F5] flex items-center justify-between bg-white">
                            <div className="text-xs font-bold text-[#3D6898]">
                                {selectedMaterial.subject} • {getFileExtensionLabel(selectedMaterial)}
                            </div>
                            <button
                                type="button"
                                onClick={() => setSelectedMaterial(null)}
                                className="btn-primary-blue px-10 py-3 rounded-2xl text-sm font-bold"
                            >
                                Close Preview
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Upload Resource Modal */}
            {showUploadModal && (
                <div
                    className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200"
                    onClick={() => !uploading && setShowUploadModal(false)}
                >
                    <div
                        className="bg-white w-full max-w-lg rounded-[2rem] p-6 md:p-8 shadow-2xl border border-[#DCE7F5] space-y-6"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex items-center justify-between">
                            <div>
                                <h3 className="text-xl font-bold text-[#0B1F3A]">Upload Resource</h3>
                                <p className="text-xs text-[#3B4E66] mt-0.5">Add lecture notes, slides, or PDFs to a classroom</p>
                            </div>
                            <button
                                type="button"
                                onClick={() => !uploading && setShowUploadModal(false)}
                                className="p-2 rounded-full hover:bg-slate-100 text-slate-400"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <form onSubmit={handleUploadSubmit} className="space-y-4">
                            <div className="space-y-1.5">
                                <label className="text-xs font-bold text-[#3D6898] uppercase tracking-wider">Classroom</label>
                                <CustomSelect
                                    value={uploadForm.classroomId}
                                    onChange={(val) => setUploadForm((prev) => ({ ...prev, classroomId: val }))}
                                    placeholder="Select classroom"
                                    options={classrooms.map((c) => ({ value: c._id, label: c.name }))}
                                    buttonClassName="py-3"
                                />
                            </div>

                            <div className="space-y-1.5">
                                <label className="text-xs font-bold text-[#3D6898] uppercase tracking-wider">Resource Title (optional)</label>
                                <input
                                    type="text"
                                    value={uploadForm.title}
                                    onChange={(e) => setUploadForm((prev) => ({ ...prev, title: e.target.value }))}
                                    placeholder="Defaults to file name"
                                    className="w-full px-4 py-3 rounded-2xl border border-[#CBE0F7] bg-[#F5F9FF]/60 text-sm text-[#0B1F3A] focus:outline-none focus:ring-2 focus:ring-[#1F5A96] focus:bg-white"
                                />
                            </div>

                            <div className="space-y-1.5">
                                <label className="text-xs font-bold text-[#3D6898] uppercase tracking-wider">File (PDF, PPT, DOC, Image)</label>
                                <label className="flex flex-col items-center justify-center gap-2 p-6 rounded-2xl border-2 border-dashed border-[#CBE0F7] bg-[#EEF6FF]/50 hover:bg-[#EEF6FF] cursor-pointer transition-colors text-center">
                                    <Upload className="w-6 h-6 text-[#1F5A96]" />
                                    <span className="text-sm font-semibold text-[#0B1F3A]">
                                        {uploadForm.file ? uploadForm.file.name : "Click to choose a file"}
                                    </span>
                                    <input
                                        type="file"
                                        accept=".pdf,.ppt,.pptx,.doc,.docx,.xls,.xlsx,image/*"
                                        className="hidden"
                                        onChange={(e) => setUploadForm((prev) => ({ ...prev, file: e.target.files?.[0] || null }))}
                                    />
                                </label>
                            </div>

                            <div className="flex justify-end gap-3 pt-2">
                                <button
                                    type="button"
                                    disabled={uploading}
                                    onClick={() => setShowUploadModal(false)}
                                    className="px-5 py-2.5 rounded-full text-sm font-semibold text-[#3B4E66] hover:bg-slate-100 transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={uploading || !uploadForm.classroomId || !uploadForm.file}
                                    className="btn-primary-blue px-6 py-2.5 rounded-full text-sm font-bold disabled:opacity-50 inline-flex items-center gap-2"
                                >
                                    {uploading && <Loader2 className="w-4 h-4 animate-spin" />}
                                    <span>{uploading ? "Uploading..." : "Upload"}</span>
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Delete Confirmation Modal */}
            {deleteTarget && (
                <div
                    className="fixed inset-0 z-[130] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200"
                    onClick={() => setDeleteTarget(null)}
                >
                    <div
                        className="bg-white w-full max-w-md rounded-3xl p-6 shadow-2xl border border-slate-100 space-y-4"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-2xl bg-rose-50 flex items-center justify-center text-rose-600 shrink-0">
                                <AlertCircle className="w-5 h-5" />
                            </div>
                            <h3 className="text-lg font-bold text-slate-900">Delete Material</h3>
                        </div>
                        <p className="text-sm text-slate-600 leading-relaxed">
                            Are you sure you want to delete <span className="font-semibold text-slate-900">"{deleteTarget.title}"</span>? This action cannot be undone.
                        </p>
                        <div className="flex justify-end gap-3 pt-2">
                            <button
                                type="button"
                                onClick={() => setDeleteTarget(null)}
                                className="px-4 py-2 rounded-full text-sm font-semibold text-slate-600 hover:bg-slate-100 transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                onClick={executeDelete}
                                className="px-5 py-2 rounded-full text-sm font-bold bg-rose-600 text-white hover:bg-rose-700 transition-colors"
                            >
                                Delete
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default TeacherMaterials;
