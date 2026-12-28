import React, { useState, useEffect, useRef } from 'react';
import { toast } from 'react-hot-toast';
import {
    BookCopy,
    PlusCircle,
    FileText,
    Video,
    Link,
    Trash2,
    Edit3,
    X,
    Eye,
    Download,
    ChevronDown,
    Check,
    Search,
    Globe,
} from 'lucide-react';
import {
    getAdminResources,
    getAdminClassrooms,
    createAdminResource,
    updateAdminResource,
    deleteAdminResource,
    uploadImage,
    uploadFile,
} from '../../../api/services';
import { getApiUrl } from '../../../api/apiClient';
import Pagination from '../../../components/Shared/Pagination';

const CustomSelectDropdown = ({ value, onChange, options, placeholder = 'Select...' }) => {
    const [open, setOpen] = useState(false);
    const ref = useRef(null);

    useEffect(() => {
        const handleOutside = (e) => {
            if (ref.current && !ref.current.contains(e.target)) setOpen(false);
        };
        document.addEventListener('mousedown', handleOutside);
        return () => document.removeEventListener('mousedown', handleOutside);
    }, []);

    const selectedOption = options.find((opt) => opt.value === value);

    return (
        <div className="relative" ref={ref}>
            <button
                type="button"
                onClick={() => setOpen((prev) => !prev)}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-left text-sm font-medium text-slate-800 flex items-center justify-between hover:border-[#1F5A96] focus:ring-2 focus:ring-[#1F5A96] outline-none transition-all"
            >
                <span className="truncate">{selectedOption ? selectedOption.label : placeholder}</span>
                <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${open ? 'rotate-180' : ''}`} />
            </button>

            {open && (
                <div className="absolute z-30 mt-1.5 w-full bg-white border border-slate-200 rounded-xl shadow-lg overflow-hidden py-1">
                    {options.map((opt) => {
                        const isSelected = opt.value === value;
                        return (
                            <button
                                key={opt.value}
                                type="button"
                                onClick={() => {
                                    onChange(opt.value);
                                    setOpen(false);
                                }}
                                className={`w-full px-4 py-2.5 text-left text-sm flex items-center justify-between transition-colors ${
                                    isSelected
                                        ? 'bg-[#EEF6FF] text-[#1F5A96] font-semibold'
                                        : 'text-slate-700 hover:bg-slate-50'
                                }`}
                            >
                                <span>{opt.label}</span>
                                {isSelected && <Check className="w-4 h-4 text-[#1F5A96]" />}
                            </button>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

const MultiClassroomDropdown = ({ classrooms, selectedIds, onChange }) => {
    const [open, setOpen] = useState(false);
    const [search, setSearch] = useState('');
    const ref = useRef(null);

    useEffect(() => {
        const handleOutside = (e) => {
            if (ref.current && !ref.current.contains(e.target)) setOpen(false);
        };
        document.addEventListener('mousedown', handleOutside);
        return () => document.removeEventListener('mousedown', handleOutside);
    }, []);

    const toggleClassroom = (id) => {
        if (selectedIds.includes(id)) {
            onChange(selectedIds.filter((item) => item !== id));
        } else {
            onChange([...selectedIds, id]);
        }
    };

    const selectedClassrooms = classrooms.filter((c) => selectedIds.includes(c._id));
    const filtered = classrooms.filter(
        (c) =>
            c.name?.toLowerCase().includes(search.toLowerCase()) ||
            c.className?.toLowerCase().includes(search.toLowerCase())
    );

    const summaryLabel =
        selectedClassrooms.length === 0
            ? 'Global / All Students'
            : selectedClassrooms.length === 1
            ? `${selectedClassrooms[0].name}${selectedClassrooms[0].className !== 'N/A' ? ` (${selectedClassrooms[0].className})` : ''}`
            : `${selectedClassrooms.length} Classrooms Selected`;

    return (
        <div className="space-y-2" ref={ref}>
            <div className="relative">
                <button
                    type="button"
                    onClick={() => setOpen((prev) => !prev)}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-left text-sm font-medium text-slate-800 flex items-center justify-between hover:border-[#1F5A96] focus:ring-2 focus:ring-[#1F5A96] outline-none transition-all"
                >
                    <span className="flex items-center gap-2 truncate">
                        {selectedClassrooms.length === 0 && <Globe className="w-4 h-4 text-[#1F5A96] shrink-0" />}
                        <span className="truncate">{summaryLabel}</span>
                    </span>
                    <ChevronDown className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
                </button>

                {open && (
                    <div className="absolute z-30 mt-1.5 w-full bg-white border border-slate-200 rounded-2xl shadow-xl overflow-hidden">
                        <div className="p-2.5 border-b border-slate-100">
                            <div className="relative">
                                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                                <input
                                    type="text"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Search classrooms..."
                                    className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1F5A96]"
                                />
                            </div>
                        </div>

                        <div className="max-h-52 overflow-y-auto py-1">
                            <button
                                type="button"
                                onClick={() => onChange([])}
                                className={`w-full px-4 py-2.5 text-left text-xs flex items-center justify-between border-b border-slate-100 ${
                                    selectedIds.length === 0
                                        ? 'bg-[#EEF6FF] text-[#1F5A96] font-bold'
                                        : 'text-slate-600 hover:bg-slate-50 font-semibold'
                                }`}
                            >
                                <span className="flex items-center gap-2">
                                    <Globe className="w-3.5 h-3.5" />
                                    Global / All Students (No specific classroom)
                                </span>
                                {selectedIds.length === 0 && <Check className="w-4 h-4 text-[#1F5A96]" />}
                            </button>

                            {filtered.length === 0 ? (
                                <p className="px-4 py-3 text-xs text-slate-400">No classrooms match "{search}"</p>
                            ) : (
                                filtered.map((c) => {
                                    const checked = selectedIds.includes(c._id);
                                    return (
                                        <button
                                            key={c._id}
                                            type="button"
                                            onClick={() => toggleClassroom(c._id)}
                                            className={`w-full px-4 py-2.5 text-left text-sm flex items-center justify-between transition-colors ${
                                                checked ? 'bg-[#EEF6FF] text-[#0B1F3A] font-semibold' : 'text-slate-700 hover:bg-slate-50'
                                            }`}
                                        >
                                            <span className="flex items-center gap-2.5 truncate">
                                                <span
                                                    className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 ${
                                                        checked
                                                            ? 'bg-[#1F5A96] border-emerald-600 text-white'
                                                            : 'border-slate-300 bg-white'
                                                    }`}
                                                >
                                                    {checked && <Check className="w-3 h-3" />}
                                                </span>
                                                <span className="truncate">
                                                    {c.name} {c.className !== 'N/A' ? `(${c.className})` : ''}
                                                </span>
                                            </span>
                                        </button>
                                    );
                                })
                            )}
                        </div>
                    </div>
                )}
            </div>

            {selectedClassrooms.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                    {selectedClassrooms.map((c) => (
                        <span
                            key={c._id}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#EEF6FF] border border-[#CBE0F7] text-[#1F5A96] text-xs font-semibold"
                        >
                            <span>{c.name}</span>
                            <button
                                type="button"
                                onClick={() => toggleClassroom(c._id)}
                                className="hover:text-[#0B1F3A]"
                            >
                                <X className="w-3 h-3" />
                            </button>
                        </span>
                    ))}
                </div>
            )}
        </div>
    );
};

const LibraryManagement = () => {
    const [resources, setResources] = useState([]);
    const [classrooms, setClassrooms] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [uploading, setUploading] = useState(false);
    const [uploadMethod, setUploadMethod] = useState('file');
    const [searchQuery, setSearchQuery] = useState('');
    const [categoryFilter, setCategoryFilter] = useState('all');
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(9);

    const [formData, setFormData] = useState({
        title: '',
        description: '',
        fileType: 'pdf',
        fileUrl: '',
        public_id: '',
        subject: '',
        classrooms: [],
        category: 'study_material',
        year: '',
    });

    const userInfo = JSON.parse(localStorage.getItem('userInfo')) || {};

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            setLoading(true);
            const [resData, classData] = await Promise.all([
                getAdminResources(),
                getAdminClassrooms(),
            ]);
            setResources(Array.isArray(resData) ? resData : []);
            setClassrooms(Array.isArray(classData) ? classData : []);
        } catch (error) {
            console.error('Error fetching data:', error);
            toast.error('Failed to load data.');
        } finally {
            setLoading(false);
        }
    };

    const openCreateModal = () => {
        setEditingId(null);
        setUploadMethod('file');
        setFormData({
            title: '',
            description: '',
            fileType: 'pdf',
            fileUrl: '',
            public_id: '',
            subject: '',
            classrooms: [],
            category: 'study_material',
            year: '',
        });
        setIsModalOpen(true);
    };

    const openEditModal = (res) => {
        const assignedIds =
            Array.isArray(res.classrooms) && res.classrooms.length > 0
                ? res.classrooms.map((c) => c?._id || c).filter(Boolean)
                : res.classroom
                ? [res.classroom?._id || res.classroom]
                : [];

        const isLinkType = res.fileType === 'video' || res.fileType === 'note';
        setEditingId(res._id);
        setUploadMethod(isLinkType ? 'link' : 'file');
        setFormData({
            title: res.title || '',
            description: res.description || '',
            fileType: res.fileType || 'pdf',
            fileUrl: res.fileUrl || '',
            public_id: res.public_id || '',
            subject: res.subject || '',
            classrooms: assignedIds,
            category: res.category || 'study_material',
            year: res.year || '',
        });
        setIsModalOpen(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!formData.fileUrl) {
            toast.error('Please upload a file or enter a URL');
            return;
        }
        const loadId = toast.loading(editingId ? 'Updating resource...' : 'Adding resource...');
        try {
            if (editingId) {
                await updateAdminResource(editingId, formData);
                toast.success('Resource updated!', { id: loadId });
            } else {
                await createAdminResource(formData);
                toast.success('Resource added to library!', { id: loadId });
            }
            setIsModalOpen(false);
            setEditingId(null);
            fetchData();
        } catch (error) {
            const msg = error?.response?.data?.message || error?.message || error?.toString() || 'Failed to save resource.';
            toast.error(msg, { id: loadId });
        }
    };

    const handleFileUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const isImage = file.type.startsWith('image/');
        const formDataPayload = new FormData();
        formDataPayload.append(isImage ? 'image' : 'file', file);

        setUploading(true);
        const loadId = toast.loading('Uploading file...');
        try {
            const data = await (isImage ? uploadImage(formDataPayload) : uploadFile(formDataPayload));
            setFormData((prev) => ({ ...prev, fileUrl: data.url, public_id: data.public_id }));
            toast.success('File uploaded successfully', { id: loadId });
        } catch (error) {
            console.error('File upload failed:', error);
            toast.error('File upload failed', { id: loadId });
        } finally {
            setUploading(false);
        }
    };

    const getTypeIcon = (type) => {
        switch (type) {
            case 'pdf':
                return <FileText className="w-5 h-5" />;
            case 'video':
                return <Video className="w-5 h-5" />;
            default:
                return <Link className="w-5 h-5" />;
        }
    };

    const getAssignedClassroomList = (res) => {
        if (Array.isArray(res.classrooms) && res.classrooms.length > 0) {
            return res.classrooms.map((c) => c?.name).filter(Boolean);
        }
        return res.classroom?.name ? [res.classroom.name] : [];
    };

    const filteredResources = resources.filter((res) => {
        const matchesSearch =
            !searchQuery.trim() ||
            res.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            res.subject?.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesCategory = categoryFilter === 'all' || res.category === categoryFilter;
        return matchesSearch && matchesCategory;
    });

    return (
        <div className="p-4 md:p-8 space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-7xl mx-auto">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-extrabold text-[#0B1F3A] tracking-tight">Resource Library</h1>
                    <p className="text-slate-500 mt-1 text-sm">
                        Manage study materials, question papers, videos, and classroom resources.
                    </p>
                </div>
                <button
                    onClick={openCreateModal}
                    className="inline-flex items-center justify-center gap-2 bg-[#1F5A96] text-white px-5 py-2.5 rounded-xl font-semibold text-sm hover:bg-[#164677] transition-all shadow-sm self-start sm:self-auto"
                >
                    <PlusCircle className="w-4 h-4" />
                    <span>Add Resource</span>
                </button>
            </div>

            {/* Search & Filter Bar */}
            <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between bg-white p-3.5 rounded-2xl border border-[#CBE0F7]/70 shadow-sm">
                <div className="relative flex-1 max-w-md">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => {
                            setSearchQuery(e.target.value);
                            setCurrentPage(1);
                        }}
                        placeholder="Search by title or subject..."
                        className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1F5A96]"
                    />
                </div>
                <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl self-start sm:self-auto">
                    {[
                        { key: 'all', label: 'All' },
                        { key: 'study_material', label: 'Study Materials' },
                        { key: 'question_paper', label: 'Question Papers' },
                    ].map((tab) => (
                        <button
                            key={tab.key}
                            type="button"
                            onClick={() => {
                                setCategoryFilter(tab.key);
                                setCurrentPage(1);
                            }}
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                                categoryFilter === tab.key
                                    ? 'bg-white text-[#1F5A96] shadow-sm'
                                    : 'text-slate-600 hover:text-slate-900'
                            }`}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>
            </div>

            {loading ? (
                <div className="flex justify-center py-20">
                    <div className="w-10 h-10 border-4 border-[#CBE0F7] border-t-[#1F5A96] rounded-full animate-spin"></div>
                </div>
            ) : filteredResources.length === 0 ? (
                <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-[#CBE0F7]">
                    <BookCopy className="w-14 h-14 text-slate-300 mx-auto mb-3" />
                    <h3 className="text-lg font-bold text-[#0B1F3A]">
                        {resources.length === 0 ? 'Library is Empty' : 'No matching resources'}
                    </h3>
                    <p className="text-slate-500 text-sm mt-1">
                        {resources.length === 0
                            ? 'Start by adding study materials, question papers, or video links.'
                            : 'Try clearing your search or category filter.'}
                    </p>
                </div>
            ) : (
                <>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                        {filteredResources
                            .slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage)
                            .map((res) => {
                                const assignedList = getAssignedClassroomList(res);
                                const isPdf = res.fileType === 'pdf' || res.fileUrl?.toLowerCase().includes('.pdf');
                                const badgeStyle =
                                    res.fileType === 'pdf'
                                        ? 'bg-amber-50 text-amber-700 border-amber-200'
                                        : res.fileType === 'video'
                                        ? 'bg-rose-50 text-rose-700 border-rose-200'
                                        : 'bg-[#EEF6FF] text-[#1F5A96] border-[#CBE0F7]';

                                return (
                                    <div
                                        key={res._id}
                                        className="bg-white rounded-2xl border border-[#CBE0F7]/80 shadow-sm hover:shadow-md hover:border-[#1F5A96]/40 transition-all flex flex-col overflow-hidden"
                                    >
                                        {/* Top Card Header */}
                                        <div className="px-5 pt-5 pb-3 flex items-start justify-between gap-3">
                                            <div className="flex items-center gap-3 min-w-0">
                                                <div className={`w-11 h-11 rounded-xl border flex items-center justify-center shrink-0 ${badgeStyle}`}>
                                                    {getTypeIcon(res.fileType)}
                                                </div>
                                                <div className="min-w-0">
                                                    <div className="flex items-center gap-1.5 flex-wrap">
                                                        {res.subject && (
                                                            <span className="text-[11px] font-bold uppercase tracking-wider text-[#1F5A96]">
                                                                {res.subject}
                                                            </span>
                                                        )}
                                                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                                                            {res.category === 'question_paper'
                                                                ? `Paper${res.year ? ` • ${res.year}` : ''}`
                                                                : 'Study Material'}
                                                        </span>
                                                    </div>
                                                    <p className="text-[11px] text-slate-400 uppercase font-semibold mt-0.5">
                                                        {res.fileType || 'File'}
                                                    </p>
                                                </div>
                                            </div>

                                            {/* Edit & Delete Actions */}
                                            <div className="flex items-center gap-1 shrink-0">
                                                <button
                                                    onClick={() => openEditModal(res)}
                                                    className="p-1.5 rounded-lg text-slate-400 hover:text-[#1F5A96] hover:bg-[#EEF6FF] transition-colors"
                                                    title="Edit Resource"
                                                >
                                                    <Edit3 className="w-4 h-4" />
                                                </button>
                                                <button
                                                    onClick={async () => {
                                                        if (window.confirm('Are you sure you want to delete this resource?')) {
                                                            const loadId = toast.loading('Deleting resource...');
                                                            try {
                                                                await deleteAdminResource(res._id);
                                                                toast.success('Resource deleted', { id: loadId });
                                                                fetchData();
                                                            } catch (error) {
                                                                toast.error('Failed to delete resource', { id: loadId });
                                                            }
                                                        }
                                                    }}
                                                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                                                    title="Delete Resource"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </div>

                                        {/* Title & Description */}
                                        <div className="px-5 pb-4 flex-1 flex flex-col">
                                            <h3 className="text-base font-bold text-[#0B1F3A] line-clamp-1" title={res.title}>
                                                {res.title}
                                            </h3>
                                            <p className="text-slate-500 text-xs mt-1.5 line-clamp-2 min-h-[2rem] leading-relaxed">
                                                {res.description || 'No description provided.'}
                                            </p>

                                            {/* Assigned Classrooms Pills */}
                                            <div className="mt-4 flex flex-wrap gap-1.5">
                                                {assignedList.length === 0 ? (
                                                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[11px] font-semibold">
                                                        <Globe className="w-3 h-3 text-[#1F5A96]" />
                                                        Global / All Students
                                                    </span>
                                                ) : (
                                                    <>
                                                        {assignedList.slice(0, 2).map((name, i) => (
                                                            <span
                                                                key={i}
                                                                className="px-2.5 py-0.5 rounded-full bg-[#EEF6FF] border border-[#CBE0F7] text-[#1F5A96] text-[11px] font-semibold truncate max-w-[140px]"
                                                            >
                                                                {name}
                                                            </span>
                                                        ))}
                                                        {assignedList.length > 2 && (
                                                            <span
                                                                className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[11px] font-semibold"
                                                                title={assignedList.join(', ')}
                                                            >
                                                                +{assignedList.length - 2} more
                                                            </span>
                                                        )}
                                                    </>
                                                )}
                                            </div>

                                            {res.uploadedBy && (
                                                <p className="text-[11px] text-slate-400 mt-3 truncate">
                                                    Uploaded by <span className="font-semibold text-slate-600">{res.uploadedBy.name}</span>
                                                </p>
                                            )}
                                        </div>

                                        {/* Footer Actions */}
                                        <div className="px-5 py-3 bg-[#F8FBFF] border-t border-slate-100 flex items-center gap-2">
                                            <a
                                                href={
                                                    isPdf
                                                        ? `${getApiUrl()}/materials/view/${res._id}/preview.pdf?token=${userInfo.token}`
                                                        : res.fileUrl || '#'
                                                }
                                                target="_blank"
                                                rel="noreferrer"
                                                className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-[#CBE0F7] text-[#0B1F3A] text-xs font-bold hover:bg-[#EEF6FF] transition-all"
                                                title="Preview File"
                                            >
                                                <Eye className="w-3.5 h-3.5 text-[#1F5A96]" />
                                                <span>Preview</span>
                                            </a>
                                            <a
                                                href={
                                                    isPdf
                                                        ? `${getApiUrl()}/materials/view/${res._id}?download=true&token=${userInfo.token}`
                                                        : res.fileUrl
                                                        ? res.fileUrl.replace('/upload/', '/upload/fl_attachment/')
                                                        : '#'
                                                }
                                                download
                                                rel="noreferrer"
                                                className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#1F5A96] text-white text-xs font-bold hover:bg-[#164677] transition-all"
                                                title="Download File"
                                            >
                                                <Download className="w-3.5 h-3.5" />
                                                <span>Download</span>
                                            </a>
                                        </div>
                                    </div>
                                );
                            })}
                    </div>
                    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                        <Pagination
                            currentPage={currentPage}
                            totalItems={filteredResources.length}
                            itemsPerPage={itemsPerPage}
                            onPageChange={setCurrentPage}
                            onItemsPerPageChange={setItemsPerPage}
                            itemLabel="resources"
                            pageSizeOptions={[9, 18, 36]}
                        />
                    </div>
                </>
            )}

            {/* Create / Edit Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4">
                    <div className="bg-white rounded-3xl p-8 w-full max-w-xl shadow-2xl animate-in zoom-in-95 duration-200 overflow-y-auto max-h-[90vh]">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-2xl font-bold text-slate-800">
                                {editingId ? 'Edit Resource' : 'Add to Library'}
                            </h2>
                            <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-slate-100 rounded-xl transition-all">
                                <X className="w-6 h-6 text-slate-400" />
                            </button>
                        </div>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
                                    Classrooms (Multi-select)
                                </label>
                                <MultiClassroomDropdown
                                    classrooms={classrooms}
                                    selectedIds={formData.classrooms}
                                    onChange={(ids) => setFormData({ ...formData, classrooms: ids })}
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
                                    Title
                                </label>
                                <input
                                    name="title"
                                    value={formData.title}
                                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#1F5A96] outline-none"
                                    required
                                    placeholder="Resource Title"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
                                        Category
                                    </label>
                                    <CustomSelectDropdown
                                        value={formData.category}
                                        onChange={(val) => setFormData({ ...formData, category: val })}
                                        options={[
                                            { value: 'study_material', label: 'Study Material' },
                                            { value: 'question_paper', label: 'Question Paper' },
                                        ]}
                                    />
                                </div>
                                {formData.category === 'question_paper' && (
                                    <div>
                                        <label className="block text-sm font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
                                            Year
                                        </label>
                                        <input
                                            name="year"
                                            value={formData.year}
                                            onChange={(e) => setFormData({ ...formData, year: e.target.value })}
                                            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#1F5A96] outline-none"
                                            placeholder="e.g. 2025"
                                        />
                                    </div>
                                )}
                                <div>
                                    <label className="block text-sm font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
                                        Subject
                                    </label>
                                    <input
                                        name="subject"
                                        value={formData.subject}
                                        onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#1F5A96] outline-none"
                                        required
                                        placeholder="Computer Science"
                                    />
                                </div>
                            </div>

                            <div className="pt-2">
                                <label className="block text-sm font-bold text-slate-700 mb-2 uppercase tracking-wider">
                                    Resource Content
                                </label>
                                <div className="flex bg-slate-100 p-1 rounded-xl mb-4">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setUploadMethod('file');
                                            if (formData.fileType === 'video' || formData.fileType === 'note') {
                                                setFormData({ ...formData, fileType: 'pdf' });
                                            }
                                        }}
                                        className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all ${
                                            uploadMethod === 'file'
                                                ? 'bg-white shadow-sm text-[#1F5A96]'
                                                : 'text-slate-500 hover:text-slate-700'
                                        }`}
                                    >
                                        Upload File
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setUploadMethod('link');
                                            if (formData.fileType !== 'video' && formData.fileType !== 'note') {
                                                setFormData({ ...formData, fileType: 'video' });
                                            }
                                        }}
                                        className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all ${
                                            uploadMethod === 'link'
                                                ? 'bg-white shadow-sm text-[#1F5A96]'
                                                : 'text-slate-500 hover:text-slate-700'
                                        }`}
                                    >
                                        Add Link
                                    </button>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="col-span-2">
                                        <label className="block text-sm font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
                                            Format
                                        </label>
                                        <CustomSelectDropdown
                                            value={formData.fileType}
                                            onChange={(val) => setFormData({ ...formData, fileType: val })}
                                            options={
                                                uploadMethod === 'file'
                                                    ? [
                                                          { value: 'pdf', label: 'PDF Document' },
                                                          { value: 'jpeg', label: 'Image (JPEG/PNG)' },
                                                      ]
                                                    : [
                                                          { value: 'video', label: 'Video Link' },
                                                          { value: 'note', label: 'External Link / Note' },
                                                      ]
                                            }
                                        />
                                    </div>
                                    <div className="col-span-2">
                                        <label className="block text-sm font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
                                            {uploadMethod === 'file' ? 'Select File' : 'URL Link'}
                                        </label>
                                        {uploadMethod === 'file' ? (
                                            <div className="flex gap-2 items-center">
                                                <input
                                                    type="file"
                                                    onChange={handleFileUpload}
                                                    accept={formData.fileType === 'pdf' ? '.pdf' : 'image/*'}
                                                    className="flex-1 px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                                                />
                                                {uploading && <span className="text-sm text-cyan-600 font-bold">Uploading...</span>}
                                                {formData.fileUrl && !uploading && (
                                                    <span className="text-sm text-[#1F5A96] font-bold truncate max-w-[150px]">
                                                        Ready
                                                    </span>
                                                )}
                                            </div>
                                        ) : (
                                            <input
                                                name="fileUrl"
                                                value={formData.fileUrl}
                                                onChange={(e) => setFormData({ ...formData, fileUrl: e.target.value })}
                                                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#1F5A96] outline-none"
                                                required
                                                placeholder="https://..."
                                            />
                                        )}
                                    </div>
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
                                    Description
                                </label>
                                <textarea
                                    name="description"
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                    rows="3"
                                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#1F5A96] outline-none resize-none"
                                    placeholder="Brief summary of the material..."
                                ></textarea>
                            </div>
                            <div className="flex gap-4 pt-4">
                                <button
                                    type="button"
                                    onClick={() => setIsModalOpen(false)}
                                    className="flex-1 py-3.5 text-slate-600 font-bold border border-slate-200 rounded-xl hover:bg-slate-50 transition-all"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={uploading}
                                    className="flex-1 py-3.5 bg-[#1F5A96] text-white font-bold rounded-xl hover:bg-[#164677] transition-all shadow-lg shadow-blue-100 disabled:opacity-50"
                                >
                                    {editingId ? 'Save Changes' : 'Add to Library'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default LibraryManagement;
