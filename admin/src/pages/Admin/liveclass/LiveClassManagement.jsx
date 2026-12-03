import React, { useState, useEffect } from "react";
import { 
    Video, 
    Link as LinkIcon, 
    User, 
    Upload, 
    Save, 
    ExternalLink, 
    Sparkles, 
    CheckCircle2, 
    AlertCircle, 
    Radio, 
    Eye, 
    Copy, 
    Image as ImageIcon,
    Clock,
    X,
    Plus,
    Trash2,
    Edit3,
    Users,
    Search,
    Download,
    PhoneCall,
    Mail,
    MessageSquare,
    Filter,
    Layers
} from "lucide-react";
import { 
    getAdminLiveClasses, 
    createAdminLiveClass, 
    updateAdminLiveClassById, 
    toggleAdminLiveClassById, 
    deleteAdminLiveClassById, 
    uploadImage,
    getAdminLiveClassAttendees,
    updateAdminLiveClassAttendee,
    deleteAdminLiveClassAttendee,
    getAdminClassrooms
} from "../../../api/services";
import Pagination from "../../../components/Shared/Pagination";

const LiveClassManagement = () => {
    const [activeTab, setActiveTab] = useState("classes"); // "classes" | "attendees"
    const [classes, setClasses] = useState([]);
    const [attendees, setAttendees] = useState([]);
    const [allClassrooms, setAllClassrooms] = useState([]); // All admin classrooms
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [toast, setToast] = useState({ show: false, message: "", type: "success" });

    // Modal state for Add/Edit Class
    const [showClassModal, setShowClassModal] = useState(false);
    const [editingClassId, setEditingClassId] = useState(null);
    const [uploadingTeacher, setUploadingTeacher] = useState(false);
    const [uploadingBanner, setUploadingBanner] = useState(false);

    const initialFormData = {
        title: "",
        description: "",
        meetingLink: "",
        teacherName: "",
        teacherSubject: "",
        teacherPhotoUrl: "",
        bannerImageUrl: "",
        badgeText: "LIVE CLASS NOW",
        scheduledTimeText: "Live Stream Active",
        scheduledDate: "",
        scheduledTime: "",
        isActive: false,
        isScrollBannerActive: true,
        linkedClassrooms: [] // Array of classroom IDs
    };

    const [formData, setFormData] = useState(initialFormData);

    // Filter & Search state for Attendees
    const [attendeeSearch, setAttendeeSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("ALL");
    const [classPage, setClassPage] = useState(1);
    const [classItemsPerPage, setClassItemsPerPage] = useState(9);
    const [attendeePage, setAttendeePage] = useState(1);
    const [attendeeItemsPerPage, setAttendeeItemsPerPage] = useState(10);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            setLoading(true);
            const [classesData, attendeesData, classroomsData] = await Promise.all([
                getAdminLiveClasses().catch(() => []),
                getAdminLiveClassAttendees().catch(() => []),
                getAdminClassrooms().catch(() => [])
            ]);
            
            setClasses(Array.isArray(classesData) ? classesData : []);
            setAttendees(Array.isArray(attendeesData) ? attendeesData : []);
            setAllClassrooms(Array.isArray(classroomsData) ? classroomsData : []);
        } catch (error) {
            console.error("Failed to load live class data:", error);
            showToast("Failed to load live class records", "error");
        } finally {
            setLoading(false);
        }
    };

    const showToast = (message, type = "success") => {
        setToast({ show: true, message, type });
        setTimeout(() => setToast({ show: false, message: "", type: "success" }), 4000);
    };

    const handleOpenCreateModal = () => {
        setEditingClassId(null);
        setFormData({
            ...initialFormData,
            isActive: classes.length === 0 // Default to active if first class
        });
        setShowClassModal(true);
    };

    const handleOpenEditModal = (cls) => {
        setEditingClassId(cls._id);
        setFormData({
            title: cls.title || "",
            description: cls.description || "",
            meetingLink: cls.meetingLink || "",
            teacherName: cls.teacherName || "",
            teacherSubject: cls.teacherSubject || "",
            teacherPhotoUrl: cls.teacherPhotoUrl || "",
            bannerImageUrl: cls.bannerImageUrl || "",
            badgeText: cls.badgeText || "LIVE CLASS NOW",
            scheduledTimeText: cls.scheduledTimeText || "Live Stream Active",
            scheduledDate: cls.scheduledDate ? cls.scheduledDate.substring(0, 10) : "",
            scheduledTime: cls.scheduledTime || "",
            isActive: !!cls.isActive,
            isScrollBannerActive: cls.isScrollBannerActive !== undefined ? !!cls.isScrollBannerActive : true,
            linkedClassrooms: Array.isArray(cls.linkedClassrooms)
                ? cls.linkedClassrooms.map(c => typeof c === 'object' ? c._id : c)
                : []
        });
        setShowClassModal(true);
    };

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === "checkbox" ? checked : value
        }));
    };

    const handleToggleActive = async (id, currentStatus) => {
        try {
            const nextStatus = !currentStatus;
            const res = await toggleAdminLiveClassById(id, nextStatus);
            
            // Refresh list
            setClasses(prev => prev.map(c => {
                if (c._id === id) {
                    return { ...c, isActive: res.isActive };
                }
                return c;
            }));

            showToast(
                res.isActive 
                    ? "🚀 Live Class link is now ACTIVE for students!" 
                    : "⚪ Live Class is now OFF."
            );
        } catch (error) {
            console.error("Toggle error:", error);
            showToast(error.message || "Failed to update toggle status", "error");
        }
    };

    const handleSaveClass = async (e) => {
        e.preventDefault();
        try {
            setSaving(true);
            let savedClass;
            
            if (editingClassId) {
                savedClass = await updateAdminLiveClassById(editingClassId, formData);
                showToast("Live Class updated successfully!");
            } else {
                savedClass = await createAdminLiveClass(formData);
                showToast("New Live Class added successfully!");
            }

            setShowClassModal(false);
            fetchData();
        } catch (error) {
            console.error("Save error:", error);
            showToast(error.message || "Failed to save settings", "error");
        } finally {
            setSaving(false);
        }
    };

    const handleDeleteClass = async (id) => {
        if (!window.confirm("Are you sure you want to delete this live class link?")) return;
        try {
            await deleteAdminLiveClassById(id);
            setClasses(prev => prev.filter(c => c._id !== id));
            showToast("Live class link deleted");
        } catch (error) {
            showToast(error.message || "Failed to delete live class", "error");
        }
    };

    const handleTeacherImageUpload = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const uploadData = new FormData();
        uploadData.append("image", file);

        try {
            setUploadingTeacher(true);
            const res = await uploadImage(uploadData);
            if (res?.url) {
                setFormData(prev => ({ ...prev, teacherPhotoUrl: res.url }));
                showToast("Teacher photo uploaded!");
            }
        } catch (error) {
            showToast("Failed to upload teacher photo", "error");
        } finally {
            setUploadingTeacher(false);
        }
    };

    const handleBannerImageUpload = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const uploadData = new FormData();
        uploadData.append("image", file);

        try {
            setUploadingBanner(true);
            const res = await uploadImage(uploadData);
            if (res?.url) {
                setFormData(prev => ({ ...prev, bannerImageUrl: res.url }));
                showToast("Banner image uploaded!");
            }
        } catch (error) {
            showToast("Failed to upload banner image", "error");
        } finally {
            setUploadingBanner(false);
        }
    };

    const handleCopyLink = (link) => {
        if (!link) return;
        navigator.clipboard.writeText(link);
        showToast("Meeting link copied to clipboard!");
    };

    // Attendee Lead Status Update
    const handleAttendeeStatusChange = async (attendeeId, newStatus) => {
        try {
            const res = await updateAdminLiveClassAttendee(attendeeId, { status: newStatus });
            setAttendees(prev => prev.map(a => a._id === attendeeId ? { ...a, status: res.status } : a));
            showToast(`Attendee status updated to ${newStatus}`);
        } catch (error) {
            showToast("Failed to update attendee status", "error");
        }
    };

    const handleDeleteAttendee = async (id) => {
        if (!window.confirm("Are you sure you want to remove this attendee lead?")) return;
        try {
            await deleteAdminLiveClassAttendee(id);
            setAttendees(prev => prev.filter(a => a._id !== id));
            showToast("Attendee record deleted");
        } catch (error) {
            showToast("Failed to delete attendee lead", "error");
        }
    };

    // Export Attendees to CSV
    const handleExportCSV = () => {
        if (attendees.length === 0) {
            showToast("No attendee data available to export", "error");
            return;
        }

        const headers = ["Name", "Email/Gmail", "Phone Number", "Live Class Topic", "Joined Date", "Status"];
        const rows = filteredAttendees.map(a => [
            `"${a.name || 'Guest'}"`,
            `"${a.email || ''}"`,
            `"${a.phoneNumber || ''}"`,
            `"${a.liveClassTitle || 'Live Class'}"`,
            `"${new Date(a.joinedAt || a.createdAt).toLocaleString()}"`,
            `"${a.status || 'Pending Follow-up'}"`
        ]);

        const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map(e => e.join(","))].join("\n");
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", `live_class_attendees_${new Date().toISOString().slice(0, 10)}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    // Filter attendees
    const filteredAttendees = attendees.filter(a => {
        const matchesSearch = 
            (a.name || "").toLowerCase().includes(attendeeSearch.toLowerCase()) ||
            (a.email || "").toLowerCase().includes(attendeeSearch.toLowerCase()) ||
            (a.phoneNumber || "").includes(attendeeSearch) ||
            (a.liveClassTitle || "").toLowerCase().includes(attendeeSearch.toLowerCase());

        const matchesStatus = statusFilter === "ALL" || a.status === statusFilter;

        return matchesSearch && matchesStatus;
    });

    if (loading) {
        useEffect(() => {
        setAttendeePage(1);
    }, [attendeeSearch, statusFilter]);

    const paginatedClasses = classes.slice(
        (classPage - 1) * classItemsPerPage,
        classPage * classItemsPerPage
    );

    const paginatedAttendees = filteredAttendees.slice(
        (attendeePage - 1) * attendeeItemsPerPage,
        attendeePage * attendeeItemsPerPage
    );

    return (
            <div className="min-h-[60vh] flex items-center justify-center">
                <div className="flex flex-col items-center gap-3">
                    <div className="w-10 h-10 border-4 border-cyan-600 border-t-transparent rounded-full animate-spin"></div>
                    <p className="text-slate-500 font-medium">Loading Live Class Management Hub...</p>
                </div>
            </div>
        );
    }

    useEffect(() => {
        setAttendeePage(1);
    }, [attendeeSearch, statusFilter]);

    const paginatedClasses = classes.slice(
        (classPage - 1) * classItemsPerPage,
        classPage * classItemsPerPage
    );

    const paginatedAttendees = filteredAttendees.slice(
        (attendeePage - 1) * attendeeItemsPerPage,
        attendeePage * attendeeItemsPerPage
    );

    return (
        <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-8">
            {/* Toast Notification */}
            {toast.show && (
                <div className={`fixed top-6 right-6 z-50 flex items-center gap-3 px-5 py-3 rounded-2xl shadow-xl text-white font-medium text-sm transition-all duration-300 transform translate-y-0 ${
                    toast.type === "error" ? "bg-red-600 shadow-red-500/20" : "bg-emerald-600 shadow-emerald-500/20"
                }`}>
                    {toast.type === "error" ? <AlertCircle className="w-5 h-5" /> : <CheckCircle2 className="w-5 h-5" />}
                    <span>{toast.message}</span>
                </div>
            )}

            {/* Header Banner */}
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 p-6 md:p-8 text-white shadow-xl border border-slate-800">
                <div className="absolute top-0 right-0 -mt-8 -mr-8 w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none"></div>
                <div className="absolute bottom-0 left-1/3 -mb-12 w-48 h-48 bg-purple-500/10 rounded-full blur-3xl pointer-events-none"></div>
                
                <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                    <div className="space-y-2">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/20 border border-cyan-400/30 text-cyan-300 text-xs font-bold tracking-wider uppercase">
                            <Radio className="w-3.5 h-3.5 animate-pulse text-cyan-400" />
                            Live Class Broadcast Hub
                        </div>
                        <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">
                            Live Classes & Attendee Leads
                        </h1>
                        <p className="text-slate-300 text-sm md:text-base max-w-2xl">
                            Manage multiple Google Meet / Live class links, faculty host branding, and review student attendee leads (Gmail & Phone Numbers) for follow-ups and reviews.
                        </p>
                    </div>

                    <div className="flex items-center gap-3">
                        <button
                            onClick={handleOpenCreateModal}
                            className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-cyan-600 hover:bg-cyan-500 text-white font-extrabold text-sm shadow-lg shadow-cyan-600/30 transition-all hover:scale-105 active:scale-95"
                        >
                            <Plus className="w-5 h-5" />
                            Add New Live Class
                        </button>
                    </div>
                </div>
            </div>

            {/* Navigation Tabs */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-b border-slate-200 pb-4">
                <div className="flex items-center gap-2 bg-slate-100 p-1.5 rounded-2xl w-full sm:w-auto">
                    <button
                        onClick={() => setActiveTab("classes")}
                        className={`flex-1 sm:flex-none flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl font-bold text-sm transition-all ${
                            activeTab === "classes"
                                ? "bg-white text-slate-900 shadow-sm"
                                : "text-slate-600 hover:text-slate-900"
                        }`}
                    >
                        <Layers className="w-4 h-4 text-cyan-600" />
                        Live Classes Links ({classes.length})
                    </button>
                    <button
                        onClick={() => setActiveTab("attendees")}
                        className={`flex-1 sm:flex-none flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl font-bold text-sm transition-all ${
                            activeTab === "attendees"
                                ? "bg-white text-slate-900 shadow-sm"
                                : "text-slate-600 hover:text-slate-900"
                        }`}
                    >
                        <Users className="w-4 h-4 text-indigo-600" />
                        Attendee Leads ({attendees.length})
                    </button>
                </div>

                {activeTab === "attendees" && (
                    <button
                        onClick={handleExportCSV}
                        className="inline-flex items-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition-all shadow-md shadow-emerald-600/20"
                    >
                        <Download className="w-4 h-4" />
                        Export Leads to CSV
                    </button>
                )}
            </div>

            {/* ================= TAB 1: LIVE CLASSES LIST ================= */}
            {activeTab === "classes" && (
                <div className="space-y-6">
                    {classes.length === 0 ? (
                        <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 space-y-4">
                            <div className="w-16 h-16 bg-cyan-50 text-cyan-600 rounded-full flex items-center justify-center mx-auto">
                                <Video className="w-8 h-8" />
                            </div>
                            <h3 className="text-lg font-bold text-slate-800">No Live Classes Created Yet</h3>
                            <p className="text-slate-500 text-sm max-w-md mx-auto">
                                Click "Add New Live Class" to create your first Google Meet or Live Stream link with custom banners and teacher details.
                            </p>
                            <button
                                onClick={handleOpenCreateModal}
                                className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-cyan-600 text-white font-bold text-sm hover:bg-cyan-700 transition-all"
                            >
                                <Plus className="w-4 h-4" />
                                Add First Live Class
                            </button>
                        </div>
                    ) : (
                        <>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {paginatedClasses.map((cls) => (
                                <div 
                                    key={cls._id}
                                    className={`relative rounded-3xl bg-white border transition-all duration-300 overflow-hidden shadow-sm hover:shadow-xl flex flex-col justify-between ${
                                        cls.isActive ? 'border-red-500 ring-2 ring-red-500/20' : 'border-slate-200'
                                    }`}
                                >
                                    {/* Poster Image Header */}
                                    <div className="relative h-40 w-full overflow-hidden bg-slate-900">
                                        {cls.bannerImageUrl ? (
                                            <img
                                                src={cls.bannerImageUrl}
                                                alt={cls.title}
                                                className="w-full h-full object-cover opacity-70"
                                            />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-slate-900 to-indigo-950 text-slate-600">
                                                <ImageIcon className="w-8 h-8" />
                                            </div>
                                        )}
                                        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/30 to-transparent"></div>

                                        {/* Status Badge */}
                                        <div className="absolute top-3 left-3 flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider text-white backdrop-blur-md">
                                            <span className={`w-2.5 h-2.5 rounded-full ${cls.isActive ? 'bg-red-500 animate-ping' : 'bg-slate-400'}`}></span>
                                            <span className={`px-2 py-0.5 rounded-md ${cls.isActive ? 'bg-red-600' : 'bg-slate-800 text-slate-300'}`}>
                                                {cls.isActive ? 'ACTIVE ON SITE' : 'OFF'}
                                            </span>
                                        </div>

                                        {/* Actions */}
                                        <div className="absolute top-3 right-3 flex items-center gap-1.5">
                                            <button
                                                onClick={() => handleOpenEditModal(cls)}
                                                className="p-2 rounded-xl bg-slate-900/80 hover:bg-slate-800 text-white backdrop-blur-md transition-all"
                                                title="Edit Live Class"
                                            >
                                                <Edit3 className="w-4 h-4" />
                                            </button>
                                            <button
                                                onClick={() => handleDeleteClass(cls._id)}
                                                className="p-2 rounded-xl bg-red-950/80 hover:bg-red-900 text-red-300 backdrop-blur-md transition-all"
                                                title="Delete Live Class"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </div>

                                    {/* Card Content Body */}
                                    <div className="p-5 space-y-4 flex-1">
                                        <div className="flex items-center gap-3">
                                            <img
                                                src={cls.teacherPhotoUrl || "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=300"}
                                                alt={cls.teacherName}
                                                className="w-10 h-10 rounded-full object-cover border border-slate-200"
                                            />
                                            <div>
                                                <h4 className="font-extrabold text-sm text-slate-800 line-clamp-1">{cls.teacherName || "Faculty"}</h4>
                                                <p className="text-xs text-slate-500">{cls.teacherSubject || "Subject Expert"}</p>
                                            </div>
                                        </div>

                                        <div className="space-y-1">
                                            <h3 className="font-black text-base text-slate-900 leading-snug line-clamp-2">
                                                {cls.title}
                                            </h3>
                                            <p className="text-xs text-slate-600 line-clamp-2">
                                                {cls.description}
                                            </p>
                                        </div>

                                        {/* Scheduled Date & Time */}
                                        {(cls.scheduledDate || cls.scheduledTime) && (
                                            <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 bg-slate-50 border border-slate-200/60 px-3 py-1.5 rounded-lg">
                                                <Clock className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                                                <span>
                                                    {cls.scheduledDate ? new Date(cls.scheduledDate).toLocaleDateString() : ""}
                                                    {cls.scheduledDate && cls.scheduledTime ? " @ " : ""}
                                                    {cls.scheduledTime || ""}
                                                </span>
                                            </div>
                                        )}

                                        <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-between text-xs text-slate-600">
                                            <span className="truncate max-w-[180px] font-mono">{cls.meetingLink}</span>
                                            <div className="flex items-center gap-1.5 shrink-0">
                                                <button
                                                    onClick={() => handleCopyLink(cls.meetingLink)}
                                                    className="p-1.5 hover:bg-slate-200 text-slate-700 rounded-lg transition-colors"
                                                    title="Copy link"
                                                >
                                                    <Copy className="w-3.5 h-3.5" />
                                                </button>
                                                <a
                                                    href={cls.meetingLink}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="p-1.5 hover:bg-cyan-100 text-cyan-700 rounded-lg transition-colors"
                                                    title="Open link"
                                                >
                                                    <ExternalLink className="w-3.5 h-3.5" />
                                                </a>
                                            </div>
                                        </div>

                                        {/* Linked Classrooms */}
                                        {cls.linkedClassrooms && cls.linkedClassrooms.length > 0 && (
                                            <div className="pt-2">
                                                <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">Linked Classrooms</p>
                                                <div className="flex flex-wrap gap-1.5">
                                                    {cls.linkedClassrooms.map((cr) => (
                                                        <span
                                                            key={typeof cr === 'object' ? cr._id : cr}
                                                            className="px-2 py-0.5 bg-indigo-50 text-indigo-700 text-[10px] font-bold rounded-lg border border-indigo-100"
                                                        >
                                                            {typeof cr === 'object' ? `${cr.name} (${cr.className})` : cr}
                                                        </span>
                                                    ))}
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    {/* Toggle Active Switch Footer */}
                                    <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
                                        <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
                                            Student Visibility
                                        </span>
                                        <button
                                            type="button"
                                            onClick={() => handleToggleActive(cls._id, cls.isActive)}
                                            className={`relative inline-flex h-7 w-14 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                                                cls.isActive ? 'bg-red-600' : 'bg-slate-300'
                                            }`}
                                        >
                                            <span
                                                className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                                                    cls.isActive ? 'translate-x-7' : 'translate-x-0'
                                                }`}
                                            />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                        <div className="mt-6 bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
                            <Pagination
                                currentPage={classPage}
                                totalItems={classes.length}
                                itemsPerPage={classItemsPerPage}
                                onPageChange={setClassPage}
                                onItemsPerPageChange={setClassItemsPerPage}
                                itemLabel="live classes"
                                pageSizeOptions={[9, 18, 36]}
                            />
                        </div>
                        </>
                    )}
                </div>
            )}

            {/* ================= TAB 2: ATTENDEE LEADS & CONTACTS ================= */}
            {activeTab === "attendees" && (
                <div className="bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-slate-200 space-y-6">
                    {/* Filters & Search */}
                    <div className="flex flex-col md:flex-row items-center justify-between gap-4 border-b border-slate-100 pb-5">
                        <div className="relative w-full md:w-80">
                            <Search className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-400" />
                            <input
                                type="text"
                                placeholder="Search by name, email, phone..."
                                value={attendeeSearch}
                                onChange={(e) => setAttendeeSearch(e.target.value)}
                                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-cyan-500"
                            />
                        </div>

                        <div className="flex items-center gap-3 w-full md:w-auto">
                            <Filter className="w-4 h-4 text-slate-400" />
                            <select
                                value={statusFilter}
                                onChange={(e) => setStatusFilter(e.target.value)}
                                className="px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 focus:ring-2 focus:ring-cyan-500"
                            >
                                <option value="ALL">All Follow-up Statuses</option>
                                <option value="Pending Follow-up">Pending Follow-up</option>
                                <option value="Contacted">Contacted</option>
                                <option value="Interested">Interested</option>
                                <option value="Enrolled">Enrolled</option>
                                <option value="Dismissed">Dismissed</option>
                            </select>
                        </div>
                    </div>

                    {/* Attendees Table */}
                    {filteredAttendees.length === 0 ? (
                        <div className="p-12 text-center text-slate-500 space-y-3">
                            <Users className="w-10 h-10 text-slate-300 mx-auto" />
                            <p className="font-semibold text-sm">No student attendee leads found.</p>
                            <p className="text-xs text-slate-400">
                                Unregistered visitors who join live classes using Gmail & phone numbers will automatically show up here.
                            </p>
                        </div>
                    ) : (
                        <>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="border-b border-slate-200 text-[11px] font-extrabold uppercase tracking-wider text-slate-500 bg-slate-50/50">
                                        <th className="py-3.5 px-4 rounded-l-xl">Student / Guest</th>
                                        <th className="py-3.5 px-4">Contact Info (Gmail & Phone)</th>
                                        <th className="py-3.5 px-4">Live Class Joined</th>
                                        <th className="py-3.5 px-4">Joined Date</th>
                                        <th className="py-3.5 px-4">Follow-up Status</th>
                                        <th className="py-3.5 px-4 text-right rounded-r-xl">Quick Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 text-xs">
                                    {paginatedAttendees.map((att) => (
                                        <tr key={att._id} className="hover:bg-slate-50/80 transition-colors">
                                            {/* Name */}
                                            <td className="py-4 px-4 font-bold text-slate-800">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-8 h-8 rounded-full bg-cyan-100 text-cyan-800 font-extrabold flex items-center justify-center text-xs shrink-0">
                                                        {(att.name || "G")[0].toUpperCase()}
                                                    </div>
                                                    <span>{att.name || "Guest Student"}</span>
                                                </div>
                                            </td>

                                            {/* Contact details */}
                                            <td className="py-4 px-4 space-y-1">
                                                <div className="flex items-center gap-1.5 font-medium text-slate-800">
                                                    <Mail className="w-3.5 h-3.5 text-cyan-600 shrink-0" />
                                                    <a href={`mailto:${att.email}`} className="hover:underline">{att.email}</a>
                                                </div>
                                                <div className="flex items-center gap-1.5 font-mono text-slate-600">
                                                    <PhoneCall className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                                                    <a href={`tel:${att.phoneNumber}`} className="hover:underline">{att.phoneNumber}</a>
                                                </div>
                                            </td>

                                            {/* Topic */}
                                            <td className="py-4 px-4 font-semibold text-slate-700 max-w-[200px] truncate">
                                                {att.liveClassTitle || "Live Class"}
                                            </td>

                                            {/* Date */}
                                            <td className="py-4 px-4 text-slate-500 font-medium whitespace-nowrap">
                                                {new Date(att.joinedAt || att.createdAt).toLocaleDateString("en-US", {
                                                    month: "short",
                                                    day: "numeric",
                                                    hour: "2-digit",
                                                    minute: "2-digit"
                                                })}
                                            </td>

                                            {/* Status Dropdown */}
                                            <td className="py-4 px-4">
                                                <select
                                                    value={att.status || "Pending Follow-up"}
                                                    onChange={(e) => handleAttendeeStatusChange(att._id, e.target.value)}
                                                    className={`px-3 py-1.5 rounded-xl text-xs font-bold border focus:outline-none transition-colors ${
                                                        att.status === "Contacted" ? "bg-cyan-50 text-cyan-700 border-cyan-200" :
                                                        att.status === "Interested" ? "bg-amber-50 text-amber-700 border-amber-200" :
                                                        att.status === "Enrolled" ? "bg-emerald-50 text-emerald-700 border-emerald-200" :
                                                        att.status === "Dismissed" ? "bg-slate-100 text-slate-600 border-slate-200" :
                                                        "bg-purple-50 text-purple-700 border-purple-200"
                                                    }`}
                                                >
                                                    <option value="Pending Follow-up">🟣 Pending</option>
                                                    <option value="Contacted">🔹 Contacted</option>
                                                    <option value="Interested">⭐ Interested</option>
                                                    <option value="Enrolled">✅ Enrolled</option>
                                                    <option value="Dismissed">⚪ Dismissed</option>
                                                </select>
                                            </td>

                                            {/* Quick Actions */}
                                            <td className="py-4 px-4 text-right">
                                                <div className="flex items-center justify-end gap-2">
                                                    {/* WhatsApp Quick Link */}
                                                    <a
                                                        href={`https://wa.me/${att.phoneNumber.replace(/[^0-9]/g, '')}?text=Hello%20${encodeURIComponent(att.name || 'Student')},%20thanks%20for%20attending%20our%20live%20class!`}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="p-2 bg-emerald-50 text-emerald-600 hover:bg-emerald-100 rounded-xl transition-all font-bold text-xs flex items-center gap-1"
                                                        title="WhatsApp Direct Message"
                                                    >
                                                        <MessageSquare className="w-3.5 h-3.5" />
                                                        WhatsApp
                                                    </a>

                                                    {/* Delete */}
                                                    <button
                                                        onClick={() => handleDeleteAttendee(att._id)}
                                                        className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all"
                                                        title="Delete Lead"
                                                    >
                                                        <Trash2 className="w-3.5 h-3.5" />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        <div className="rounded-2xl border border-slate-100 overflow-hidden mt-4">
                            <Pagination
                                currentPage={attendeePage}
                                totalItems={filteredAttendees.length}
                                itemsPerPage={attendeeItemsPerPage}
                                onPageChange={setAttendeePage}
                                onItemsPerPageChange={setAttendeeItemsPerPage}
                                itemLabel="attendees"
                            />
                        </div>
                        </>
                    )}
                </div>
            )}

            {/* ================= CREATE / EDIT LIVE CLASS MODAL ================= */}
            {showClassModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fadeIn">
                    <div className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
                        {/* Modal Header */}
                        <div className="p-6 bg-slate-900 text-white flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <Video className="w-5 h-5 text-cyan-400" />
                                <h3 className="font-extrabold text-lg">
                                    {editingClassId ? "Edit Live Class Link" : "Add New Live Class"}
                                </h3>
                            </div>
                            <button
                                onClick={() => setShowClassModal(false)}
                                className="p-2 rounded-full hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        {/* Modal Body Form */}
                        <form onSubmit={handleSaveClass} className="p-6 overflow-y-auto space-y-5 flex-1">
                            {/* Meeting URL */}
                            <div>
                                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                                    Google Meet / Live Stream URL <span className="text-red-500">*</span>
                                </label>
                                <div className="relative">
                                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                                        <LinkIcon className="w-4 h-4" />
                                    </div>
                                    <input
                                        type="url"
                                        name="meetingLink"
                                        required
                                        value={formData.meetingLink}
                                        onChange={handleChange}
                                        placeholder="https://meet.google.com/abc-defg-hij"
                                        className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-cyan-500 text-sm font-medium"
                                    />
                                </div>
                            </div>

                            {/* Class Title */}
                            <div>
                                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                                    Live Class Title / Topic <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    name="title"
                                    required
                                    value={formData.title}
                                    onChange={handleChange}
                                    placeholder="e.g. Physics Revision Live Session"
                                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-cyan-500 text-sm font-medium"
                                />
                            </div>

                            {/* Description */}
                            <div>
                                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                                    Description / Subtext
                                </label>
                                <textarea
                                    name="description"
                                    rows="2"
                                    value={formData.description}
                                    onChange={handleChange}
                                    placeholder="Brief summary of the live class..."
                                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-cyan-500 text-sm font-medium resize-none"
                                />
                            </div>

                            {/* Scheduled Date and Time */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                                        Scheduled Date
                                    </label>
                                    <input
                                        type="date"
                                        name="scheduledDate"
                                        value={formData.scheduledDate}
                                        onChange={handleChange}
                                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:ring-2 focus:ring-cyan-500"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                                        Scheduled Time
                                    </label>
                                    <input
                                        type="time"
                                        name="scheduledTime"
                                        value={formData.scheduledTime}
                                        onChange={handleChange}
                                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:ring-2 focus:ring-cyan-500"
                                    />
                                </div>
                            </div>

                            {/* Teacher Grid */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                                        Teacher Name
                                    </label>
                                    <input
                                        type="text"
                                        name="teacherName"
                                        value={formData.teacherName}
                                        onChange={handleChange}
                                        placeholder="e.g. Dr. Sarah Jenkins"
                                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-medium"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                                        Teacher Subject / Role
                                    </label>
                                    <input
                                        type="text"
                                        name="teacherSubject"
                                        value={formData.teacherSubject}
                                        onChange={handleChange}
                                        placeholder="e.g. Senior Physics Faculty"
                                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-medium"
                                    />
                                </div>
                            </div>

                            {/* Images Upload */}
                            <div className="space-y-4 pt-3 border-t border-slate-100">
                                {/* Banner URL */}
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                                        Poster / Banner Image URL
                                    </label>
                                    <div className="flex items-center gap-3">
                                        <input
                                            type="text"
                                            name="bannerImageUrl"
                                            value={formData.bannerImageUrl}
                                            onChange={handleChange}
                                            placeholder="Banner image URL..."
                                            className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-medium"
                                        />
                                        <label className="cursor-pointer px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition-all flex items-center gap-1.5 shrink-0">
                                            <Upload className="w-3.5 h-3.5" />
                                            {uploadingBanner ? "Uploading..." : "Upload"}
                                            <input type="file" accept="image/*" onChange={handleBannerImageUpload} className="hidden" />
                                        </label>
                                    </div>
                                    <p className="text-[11px] text-slate-500 font-medium mt-1">
                                        💡 Recommended Poster Resolution: <strong>1080 × 1350 px</strong> (4:5 Portrait) or <strong>800 × 1000 px</strong> for crisp edge-to-edge display.
                                    </p>
                                </div>

                                {/* Teacher Photo URL */}
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                                        Teacher Photo URL
                                    </label>
                                    <div className="flex items-center gap-3">
                                        <input
                                            type="text"
                                            name="teacherPhotoUrl"
                                            value={formData.teacherPhotoUrl}
                                            onChange={handleChange}
                                            placeholder="Teacher photo URL..."
                                            className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-medium"
                                        />
                                        <label className="cursor-pointer px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition-all flex items-center gap-1.5 shrink-0">
                                            <Upload className="w-3.5 h-3.5" />
                                            {uploadingTeacher ? "Uploading..." : "Upload"}
                                            <input type="file" accept="image/*" onChange={handleTeacherImageUpload} className="hidden" />
                                        </label>
                                    </div>
                                </div>
                            </div>

                            {/* Active Checkboxes */}
                            <div className="space-y-3 pt-2">
                                <div className="flex items-center gap-3">
                                    <input
                                        type="checkbox"
                                        id="isActiveCheckbox"
                                        name="isActive"
                                        checked={formData.isActive}
                                        onChange={handleChange}
                                        className="w-5 h-5 rounded border-slate-300 text-cyan-600 focus:ring-cyan-500"
                                    />
                                    <label htmlFor="isActiveCheckbox" className="text-xs font-bold text-slate-800 cursor-pointer">
                                        Make this Live Class active on student portal immediately
                                    </label>
                                </div>

                                <div className="flex items-center gap-3">
                                    <input
                                        type="checkbox"
                                        id="isScrollBannerCheckbox"
                                        name="isScrollBannerActive"
                                        checked={formData.isScrollBannerActive}
                                        onChange={handleChange}
                                        className="w-5 h-5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                                    />
                                    <label htmlFor="isScrollBannerCheckbox" className="text-xs font-bold text-slate-800 cursor-pointer">
                                        Show floating poster banner when students scroll down the page
                                    </label>
                                </div>
                            </div>

                            {/* ─── Link to Specific Classrooms ─── */}
                            <div className="pt-4 border-t border-slate-100 space-y-3">
                                <div>
                                    <label className="block text-xs font-black uppercase tracking-wider text-slate-700 mb-0.5">
                                        🏫 Link to Specific Classrooms (Optional)
                                    </label>
                                    <p className="text-[11px] text-slate-500 mb-3">
                                        If selected, the live link will appear only in those classrooms for enrolled students &amp; teachers. Leave empty to show only on the public homepage.
                                    </p>
                                    {allClassrooms.length === 0 ? (
                                        <p className="text-xs text-slate-400 italic">No classrooms found. Create classrooms first.</p>
                                    ) : (
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-52 overflow-y-auto pr-1 border border-slate-200 rounded-2xl p-3 bg-slate-50">
                                            {allClassrooms.map((cr) => {
                                                const isSelected = formData.linkedClassrooms.includes(cr._id);
                                                useEffect(() => {
        setAttendeePage(1);
    }, [attendeeSearch, statusFilter]);

    const paginatedClasses = classes.slice(
        (classPage - 1) * classItemsPerPage,
        classPage * classItemsPerPage
    );

    const paginatedAttendees = filteredAttendees.slice(
        (attendeePage - 1) * attendeeItemsPerPage,
        attendeePage * attendeeItemsPerPage
    );

    return (
                                                    <label
                                                        key={cr._id}
                                                        className={`flex items-center gap-2.5 p-2.5 rounded-xl border cursor-pointer transition-all ${
                                                            isSelected
                                                                ? 'bg-indigo-50 border-indigo-300 text-indigo-800'
                                                                : 'bg-white border-slate-200 text-slate-700 hover:border-indigo-200 hover:bg-indigo-50/30'
                                                        }`}
                                                    >
                                                        <input
                                                            type="checkbox"
                                                            checked={isSelected}
                                                            onChange={(e) => {
                                                                const checked = e.target.checked;
                                                                setFormData(prev => ({
                                                                    ...prev,
                                                                    linkedClassrooms: checked
                                                                        ? [...prev.linkedClassrooms, cr._id]
                                                                        : prev.linkedClassrooms.filter(id => id !== cr._id)
                                                                }));
                                                            }}
                                                            className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 shrink-0"
                                                        />
                                                        <span className="text-xs font-bold truncate">
                                                            {cr.name}
                                                            <span className="font-normal text-[10px] ml-1 opacity-70">Class {cr.className} • {cr.board}</span>
                                                        </span>
                                                    </label>
                                                );
                                            })}
                                        </div>
                                    )}
                                    {formData.linkedClassrooms.length > 0 && (
                                        <p className="text-[11px] text-indigo-600 font-bold mt-2">
                                            ✓ {formData.linkedClassrooms.length} classroom{formData.linkedClassrooms.length > 1 ? 's' : ''} selected
                                        </p>
                                    )}
                                </div>
                            </div>

                            {/* Modal Footer Submit */}
                            <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
                                <button
                                    type="button"
                                    onClick={() => setShowClassModal(false)}
                                    className="px-5 py-3 text-slate-600 font-bold text-xs hover:bg-slate-100 rounded-xl transition-all"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="px-6 py-3 bg-cyan-600 hover:bg-cyan-700 text-white font-bold text-xs rounded-xl shadow-lg shadow-cyan-600/30 transition-all flex items-center gap-2"
                                >
                                    {saving ? "Saving..." : "Save Live Class"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default LiveClassManagement;
