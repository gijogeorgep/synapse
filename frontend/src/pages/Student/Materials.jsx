import { useMemo, useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import { BookOpen, FileText, Search, Download, ExternalLink, Filter, Loader2, Eye, X } from "lucide-react";
import { getMaterials } from "../../api/services";
import { getApiUrl } from "../../api/apiClient";

const StudentMaterials = () => {
    const { user } = useAuth();

    const subjects = user?.subjects || ["Physics", "Chemistry", "Mathematics", "Biology"];
    const userClass = user?.class || "10";

    const [activeTab, setActiveTab] = useState("materials"); // materials | papers
    const [query, setQuery] = useState("");
    const [subjectFilter, setSubjectFilter] = useState("All");
    const [materials, setMaterials] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedMaterial, setSelectedMaterial] = useState(null);

    useEffect(() => {
        const fetchMaterials = async () => {
            try {
                const data = await getMaterials();
                console.log("[STUDENT_MATERIALS] Received from API:", data);
                setMaterials(Array.isArray(data) ? data : []);
            } catch (error) {
                console.error("Error fetching materials:", error);
                console.log("[STUDENT_MATERIALS] Fetch failed");
            } finally {
                setLoading(false);
            }
        };
        fetchMaterials();
    }, []);

    const officialStudyMaterials = useMemo(() => {
        return materials.filter(m => m.category !== 'question_paper');
    }, [materials]);

    const questionPapers = useMemo(() => {
        return materials.filter(m => m.category === 'question_paper');
    }, [materials]);

    const items = useMemo(() => {
        const base = activeTab === "materials" ? officialStudyMaterials : questionPapers;
        return base
            .filter((it) => (subjectFilter === "All" ? true : it.subject === subjectFilter))
            .filter((it) => {
                if (!query.trim()) return true;
                const q = query.toLowerCase();
                return (
                    (it.title || "").toLowerCase().includes(q) ||
                    (it.subject || "").toLowerCase().includes(q) ||
                    (it.fileType || "").toLowerCase().includes(q) ||
                    (it.year || "").toLowerCase().includes(q)
                );
            });
    }, [activeTab, officialStudyMaterials, questionPapers, query, subjectFilter]);

    return (
        <div className="space-y-10 animate-in fade-in slide-in-from-bottom-6 duration-700">
            <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                    <p className="text-xs font-semibold text-[#1F5A96] uppercase tracking-[0.16em] mb-1">
                        Official resources
                    </p>
                    <h1 className="text-3xl md:text-4xl font-extrabold text-[#0B1F3A] tracking-tight">
                        Study materials & question papers
                    </h1>
                    <p className="mt-2 text-[#3B4E66]">
                        Synapse official notes, worksheets, and previous/model question papers for{" "}
                        <span className="font-semibold text-[#0B1F3A]">Class {userClass}</span>.
                    </p>
                </div>
            </header>

            {/* Tabs + filters */}
            <div className="glass-panel rounded-3xl border-[#DCE7F5] p-5 md:p-6">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div className="inline-flex p-1 bg-[#EEF6FF] border border-[#DCE7F5] rounded-2xl">
                        <button
                            type="button"
                            onClick={() => setActiveTab("materials")}
                            className={`px-4 py-2 rounded-xl text-sm font-semibold transition-colors ${activeTab === "materials"
                                    ? "bg-white text-[#1F5A96] shadow-sm"
                                    : "text-[#3B4E66] hover:text-[#0B1F3A]"
                                }`}
                        >
                            Study materials
                        </button>
                        <button
                            type="button"
                            onClick={() => setActiveTab("papers")}
                            className={`px-4 py-2 rounded-xl text-sm font-semibold transition-colors ${activeTab === "papers"
                                    ? "bg-white text-[#1F5A96] shadow-sm"
                                    : "text-[#3B4E66] hover:text-[#0B1F3A]"
                                }`}
                        >
                            Question papers
                        </button>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-3 sm:items-center">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#3D6898]" />
                            <input
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                placeholder="Search title, subject, type, year…"
                                className="w-full sm:w-80 pl-9 pr-3 py-2.5 rounded-2xl border border-[#CBE0F7] bg-white/80 focus:outline-none focus:ring-2 focus:ring-[#1F5A96] focus:bg-white text-sm text-[#0B1F3A]"
                            />
                        </div>

                        <div className="relative">
                            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#3D6898]" />
                            <select
                                value={subjectFilter}
                                onChange={(e) => setSubjectFilter(e.target.value)}
                                className="w-full sm:w-56 pl-9 pr-3 py-2.5 rounded-2xl border border-[#CBE0F7] bg-white/80 focus:outline-none focus:ring-2 focus:ring-[#1F5A96] focus:bg-white text-sm text-[#0B1F3A] appearance-none"
                            >
                                <option value="All">All subjects</option>
                                {subjects.map((s) => (
                                    <option key={s} value={s}>
                                        {s}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>
                </div>

                <div className="mt-6 grid grid-cols-1 lg:grid-cols-3 gap-4">
                    {/* List */}
                    <div className="lg:col-span-2 space-y-3">
                        {loading ? (
                            <div className="flex justify-center py-10">
                                <Loader2 className="w-8 h-8 animate-spin text-[#1F5A96]" />
                            </div>
                        ) : items.length === 0 ? (
                            <div className="p-6 rounded-2xl glass-subtle border-[#CBE0F7] text-[#3B4E66] text-sm">
                                No results found. Try changing subject filter or search keywords.
                            </div>
                        ) : (
                            items.map((it) => (
                                <div
                                    key={it._id}
                                    className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 rounded-2xl bg-white/75 hover:bg-[#EEF6FF]/70 border border-[#DCE7F5] hover:border-[#CBE0F7] transition-colors"
                                >
                                    <div className="flex items-start gap-3 flex-1 cursor-pointer" onClick={() => setSelectedMaterial(it)}>
                                        <div className="w-11 h-11 rounded-2xl bg-[#EEF6FF] border border-[#CBE0F7] flex items-center justify-center shrink-0">
                                            {activeTab === "materials" ? (
                                                <BookOpen className="w-5 h-5 text-[#1F5A96]" />
                                            ) : (
                                                <FileText className="w-5 h-5 text-emerald-600" />
                                            )}
                                        </div>
                                        <div className="space-y-1 min-w-0">
                                            <p className="text-sm font-semibold text-[#0B1F3A] truncate hover:text-[#1F5A96] transition-colors">
                                                {it.title}
                                            </p>
                                            <p className="text-xs text-[#3B4E66]">
                                                {it.subject}
                                                {activeTab === "papers" && it.year ? ` • ${it.year}` : ""}
                                                {" • "}
                                                {it.fileType?.toUpperCase()}
                                                {activeTab === "materials" && it.createdAt
                                                    ? ` • Uploaded ${new Date(it.createdAt).toLocaleDateString()}`
                                                    : ""}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-2 justify-end">
                                        <button
                                            type="button"
                                            onClick={(e) => { e.preventDefault(); e.stopPropagation(); setSelectedMaterial(it); }}
                                            className="btn-primary-blue inline-flex items-center justify-center gap-2 px-6 py-2 rounded-full text-xs font-bold"
                                            title="View File"
                                        >
                                            <Eye className="w-4 h-4" />
                                            <span>View Document</span>
                                        </button>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>

                    {/* Info card */}
                    <aside className="glass-subtle rounded-2xl border-[#DCE7F5] p-5 h-fit">
                        <h3 className="text-sm font-bold text-[#0B1F3A]">
                            What you’ll find here
                        </h3>
                        <ul className="mt-3 text-sm text-[#3B4E66] space-y-2 list-disc list-inside">
                            <li>Synapse official notes & worksheets</li>
                            <li>Slides / PPT links shared by Synapse</li>
                            <li>Previous year and model question papers</li>
                        </ul>
                        <div className="mt-4 p-4 rounded-2xl bg-white/75 border border-[#DCE7F5]">
                            <p className="text-xs text-[#3B4E66]">
                                Tip: Use the subject filter to quickly find resources for a specific
                                subject.
                            </p>
                        </div>
                    </aside>
                </div>
            </div>

            {/* Preview Modal */}
            {selectedMaterial && (
                <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md animate-in fade-in duration-300">
                    {(() => {
                        const previewUrl = `${getApiUrl()}/materials/view/${selectedMaterial._id}/preview.pdf?token=${user?.token}`;
                        console.warn("[DEBUG_LIBRARY] Selected Material:", selectedMaterial);
                        console.warn("[DEBUG_LIBRARY] Generated URL:", previewUrl);
                        return null;
                    })()}
                    <div className="bg-white rounded-[2rem] shadow-2xl w-full max-w-5xl h-[85vh] flex flex-col overflow-hidden animate-in zoom-in-95 duration-300">
                        <div className="flex items-center justify-between p-4 md:p-6 border-b border-slate-100">
                            <div className="flex items-center gap-4">
                                <div className="w-10 h-10 rounded-xl bg-[#EEF6FF] flex items-center justify-center">
                                    <FileText className="w-6 h-6 text-[#1F5A96]" />
                                </div>
                                <div>
                                    <h3 className="text-lg font-bold text-[#0B1F3A] line-clamp-1">{selectedMaterial.title}</h3>
                                    <p className="text-xs text-[#3B4E66]">Study Material</p>
                                </div>
                            </div>
                            <button 
                                onClick={() => setSelectedMaterial(null)}
                                className="w-10 h-10 rounded-full bg-slate-50 text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-all flex items-center justify-center"
                            >
                                <X className="w-6 h-6" />
                            </button>
                        </div>
                        
                        <div className="flex-1 bg-slate-50 relative overflow-hidden">
                            {(() => {
                                const url = selectedMaterial.fileUrl || selectedMaterial.url || "";
                                const urlExt = (url.split('?')[0].split('.').pop() || '').toLowerCase();
                                
                                // Enhanced detection
                                const isPdf = urlExt === 'pdf' || 
                                              (selectedMaterial.fileType || "").toLowerCase() === 'pdf' || 
                                              url.toLowerCase().includes('.pdf');
                                const isImg = ['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(urlExt) || 
                                              ['image/jpeg', 'image/png', 'image/jpg'].includes(selectedMaterial.fileType) ||
                                              /\.(jpe?g|png|gif|webp)(\?|$)/i.test(url);
                                const isOffice = ['ppt', 'pptx', 'doc', 'docx', 'xls', 'xlsx'].includes(urlExt) ||
                                                 (selectedMaterial.fileType || "").toLowerCase().includes('presentation') ||
                                                 (selectedMaterial.fileType || "").toLowerCase().includes('wordprocessingml');

                                if (isPdf) {
                                    return (
                                        <div className="w-full h-full bg-white relative">
                                            <iframe
                                                src={`${getApiUrl()}/materials/view/${selectedMaterial._id}/preview.pdf?token=${user?.token}`}
                                                title={selectedMaterial.title}
                                                style={{ width: '100%', height: '100%', border: 'none' }}
                                            />
                                        </div>
                                    );
                                } else if (isImg) {
                                    return (
                                        <div className="w-full h-full flex items-center justify-center p-4 md:p-8 overflow-auto bg-white">
                                            <img 
                                                src={`${getApiUrl()}/materials/view/${selectedMaterial._id}/image.${urlExt || 'jpg'}?token=${user?.token}`}
                                                alt={selectedMaterial.title}
                                                className="max-w-full max-h-full object-contain rounded-lg shadow-lg"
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
                                            className="w-full h-full border-none bg-white"
                                        />
                                    );
                                } else {
                                    return (
                                        <div className="w-full h-full flex flex-col items-center justify-center p-8 bg-white text-center">
                                            <div className="w-20 h-20 rounded-full bg-[#EEF6FF] flex items-center justify-center mb-4">
                                                <FileText className="w-10 h-10 text-[#1F5A96]" />
                                            </div>
                                            <h4 className="text-lg font-bold text-[#0B1F3A]">Preview Not Supported</h4>
                                            <p className="text-sm text-[#3B4E66] max-w-xs mt-2">
                                                This file type cannot be previewed directly. 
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
                                                    href={`${url}${url.includes('?') ? '&' : '?'}download=true`}
                                                    className="px-6 py-3 bg-slate-100 text-slate-700 rounded-xl font-bold text-sm hover:bg-slate-200 transition-colors"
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
                                className="btn-primary-blue px-8 py-3 rounded-2xl text-sm font-bold"
                            >
                                Close Preview
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default StudentMaterials;

