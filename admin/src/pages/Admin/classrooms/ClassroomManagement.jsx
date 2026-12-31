import {
    getAdminClassrooms,
    getAdminUsers,
    createAdminClassroom,
    updateAdminClassroom,
    deleteAdminClassroom,
    assignUserToClassroom,
    unassignUsersFromClassroom
} from '../../../api/services';
import { X, GraduationCap, Users, PlusCircle, CheckCircle2, AlertCircle, BookOpen, MoreVertical, Edit, Trash2, Search, ChevronDown, Check, Palette, ChevronRight, GripVertical } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import LottieLoader from '../../../components/Shared/LottieLoader';
import { useState, useEffect, useRef } from 'react';
import { toast } from 'react-hot-toast';
import { getThemeStyles } from '../../../utils/themeUtils';
import ColorGraphPalette from '../../../components/Shared/ColorGraphPalette';
import Pagination from '../../../components/Shared/Pagination';

const CustomSelect = ({
  value,
  onChange,
  options = [],
  icon: Icon,
  placeholder = "Select...",
  disabled = false,
  className = "",
  name = "",
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const selectedOption =
    options.find((opt) => String(opt.value) === String(value)) || options[0];

  return (
    <div className={`relative ${className}`} ref={dropdownRef}>
      <button
        type="button"
        disabled={disabled}
        onClick={() => setIsOpen((prev) => !prev)}
        className={`w-full flex items-center justify-between gap-2 px-4 py-2.5 bg-slate-50 border border-slate-200 hover:border-slate-300 rounded-xl text-slate-700 font-semibold text-sm transition-all shadow-sm outline-none focus:ring-2 focus:ring-cyan-500/20 ${
          disabled ? "opacity-50 cursor-not-allowed bg-slate-100" : "cursor-pointer"
        }`}
      >
        <div className="flex items-center gap-2 truncate">
          {Icon && <Icon className="w-4 h-4 text-slate-400 shrink-0" />}
          <span className="truncate">
            {selectedOption ? selectedOption.label : placeholder}
          </span>
        </div>
        <ChevronDown
          className={`w-4 h-4 text-slate-400 transition-transform duration-200 shrink-0 ${
            isOpen ? "rotate-180 text-cyan-600" : ""
          }`}
        />
      </button>

      {isOpen && !disabled && (
        <div className="absolute z-50 mt-1.5 min-w-full w-max max-w-[240px] left-0 bg-white border border-slate-100 rounded-2xl shadow-xl py-1.5 max-h-60 overflow-y-auto animate-in fade-in zoom-in-95 duration-150">
          {options.map((opt) => {
            const isSelected = String(value) === String(opt.value);
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => {
                  onChange({ target: { name, value: opt.value } });
                  setIsOpen(false);
                }}
                className={`w-full flex items-center justify-between px-3.5 py-2 text-xs font-semibold text-left transition-colors ${
                  isSelected
                    ? "bg-cyan-50 text-cyan-700 font-bold"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                <span className="truncate">{opt.label}</span>
                {isSelected && (
                  <Check className="w-3.5 h-3.5 text-cyan-600 shrink-0 ml-2" />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

const ClassroomManagement = () => {
    const navigate = useNavigate();
    const [classrooms, setClassrooms] = useState([]);
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);

    // Modal State
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [selectedClassroom, setSelectedClassroom] = useState(null);
    const [activeMenu, setActiveMenu] = useState(null);
    const [classPage, setClassPage] = useState(1);
    const [classItemsPerPage, setClassItemsPerPage] = useState(9);

    const SUBJECT_TAGS = {
        State: ['Social Science', 'Chemistry', 'Physics', 'Mathematics', 'Biology', 'English', 'Malayalam', 'Hindi'],
        CBSE: ['Mathematics', 'Science', 'Social Science', 'English', 'Hindi', 'Computer Science'],
        'E-Zone': ['NEET', 'PSC', 'JEE', 'NET']
    };

    const [formData, setFormData] = useState({
        name: '',
        programType: 'PrimeOne',
        className: '10',
        board: 'CBSE',
        subjects: [],
        type: 'Other',
        price: 0,
        isPublished: false,
        showOnHome: false,
        description: '',
        imageUrl: '',
        themeColor: 'linear-gradient(135deg, #0891b2 0%, #4f46e5 100%)'
    });

    const handleProgramTypeChange = (type, isEdit) => {
        const setter = isEdit ? setEditFormData : setFormData;
        const currentData = isEdit ? editFormData : formData;
        setter({
            ...currentData,
            programType: type,
            subjects: [],
            className: type === 'E-Zone' ? 'NEET' : '10',
            board: type === 'E-Zone' ? 'Entrance/Exam' : 'CBSE'
        });
    };

    const [editFormData, setEditFormData] = useState({
        name: '',
        programType: 'PrimeOne',
        className: '10',
        board: 'CBSE',
        subjects: [],
        type: 'Other',
        price: 0,
        isPublished: false,
        showOnHome: false,
        description: '',
        imageUrl: '',
        themeColor: 'linear-gradient(135deg, #0891b2 0%, #4f46e5 100%)'
    });

    // Form for assigning users
    const [assignData, setAssignData] = useState({
        classroomId: '',
        userIds: [],
        role: 'student'
    });
    const [assignClassroomPickerOpen, setAssignClassroomPickerOpen] = useState(false);
    const [assignClassroomSearch, setAssignClassroomSearch] = useState('');
    const [assignUserSearch, setAssignUserSearch] = useState('');
    const [onlyUnassignedFilter, setOnlyUnassignedFilter] = useState(false);
    const [assignedUserSearch, setAssignedUserSearch] = useState('');
    const [draggedUser, setDraggedUser] = useState(null); // { id, source: 'available' | 'assigned' }
    const [dropTargetColumn, setDropTargetColumn] = useState(null); // 'available' | 'assigned' | null

    const [status, setStatus] = useState({ type: '', message: '' });
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        fetchData();
        const handleClickOutside = () => setActiveMenu(null);
        window.addEventListener('click', handleClickOutside);
        return () => window.removeEventListener('click', handleClickOutside);
    }, []);

    const fetchData = async () => {
        try {
            setLoading(true);
            const [classData, usersData] = await Promise.all([
                getAdminClassrooms(),
                getAdminUsers()
            ]);

            setClassrooms(Array.isArray(classData) ? classData : []);
            setUsers(Array.isArray(usersData) ? usersData : []);

            if (Array.isArray(classData) && classData.length > 0) {
                setAssignData(prev => ({ ...prev, classroomId: classData[0]._id }));
            }
        } catch (error) {
            console.error("Error fetching data:", error);
            toast.error('Failed to load data.');
        } finally {
            setLoading(false);
        }
    };

    const handleCreateChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleEditChange = (e) => {
        setEditFormData({ ...editFormData, [e.target.name]: e.target.value });
    };

    const toggleAssignUser = (userId) => {
        setAssignData((prev) => ({
            ...prev,
            userIds: prev.userIds.includes(userId)
                ? prev.userIds.filter((id) => id !== userId)
                : [...prev.userIds, userId]
        }));
    };

    const handleCreateSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        setStatus({ type: '', message: '' });

        try {
            await createAdminClassroom(formData);
            toast.success('Classroom created successfully!');
            setIsCreateModalOpen(false);

            setFormData({
                name: '',
                programType: 'PrimeOne',
                className: '10',
                board: 'CBSE',
                subjects: [],
                type: 'Other',
                price: 0,
                isPublished: false,
                showOnHome: false,
                description: '',
                imageUrl: '',
                themeColor: 'linear-gradient(135deg, #0891b2 0%, #4f46e5 100%)'
            });
            fetchData();
        } catch (error) {
            toast.error(error || 'Error creating classroom');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleEditClick = (e, classroom) => {
        e.stopPropagation();
        setSelectedClassroom(classroom);
        setEditFormData({
            name: classroom.name,
            programType: classroom.programType || 'PrimeOne',
            className: classroom.className,
            board: classroom.board,
            type: classroom.type || 'Other',
            price: classroom.price || 0,
            isPublished: classroom.isPublished || false,
            showOnHome: classroom.showOnHome || false,
            description: classroom.description || '',
            imageUrl: classroom.imageUrl || '',
            themeColor: classroom.themeColor || 'linear-gradient(135deg, #0891b2 0%, #4f46e5 100%)',
            subjects: Array.isArray(classroom.subjects) ? classroom.subjects : []
        });
        setIsEditModalOpen(true);
        setActiveMenu(null);
    };

    const handleUpdateSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            await updateAdminClassroom(selectedClassroom._id, editFormData);
            toast.success('Classroom updated successfully!');
            setIsEditModalOpen(false);
            fetchData();
        } catch (error) {
            toast.error(error || 'Error updating classroom');
        } finally {
            setIsSubmitting(false);
        }
    };

    const toggleSubject = (isEdit, subject) => {
        const currentData = isEdit ? editFormData : formData;
        const setter = isEdit ? setEditFormData : setFormData;
        
        const newSubjects = currentData.subjects.includes(subject)
            ? currentData.subjects.filter(s => s !== subject)
            : [...currentData.subjects, subject];
            
        setter({ ...currentData, subjects: newSubjects });
    };

    const handleDeleteClick = (e, classroom) => {
        e.stopPropagation();
        setSelectedClassroom(classroom);
        setIsDeleteModalOpen(true);
        setActiveMenu(null);
    };

    const confirmDelete = async () => {
        setIsSubmitting(true);
        try {
            await deleteAdminClassroom(selectedClassroom._id);
            toast.success('Classroom deleted successfully!');
            setIsDeleteModalOpen(false);
            fetchData();
        } catch (error) {
            toast.error(error || 'Error deleting classroom');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleAssignSubmit = async (e) => {
        e.preventDefault();

        if (!assignData.classroomId || assignData.userIds.length === 0) {
            setStatus({ type: 'error', message: 'Please select a classroom and at least one user.' });
            return;
        }

        setIsSubmitting(true);
        setStatus({ type: '', message: '' });

        try {
            await assignUserToClassroom(assignData.classroomId, {
                userIds: assignData.userIds,
                role: assignData.role
            });

            toast.success(`${assignData.userIds.length} ${assignData.role}${assignData.userIds.length > 1 ? 's' : ''} assigned successfully!`);
            setAssignData(prev => ({ ...prev, userIds: [] }));
            setAssignUserSearch('');
            fetchData();
        } catch (error) {
            toast.error(error || 'Error assigning user');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleKanbanAssign = async (userIdsToAssign) => {
        if (!assignData.classroomId || !userIdsToAssign.length || isSubmitting) return;
        setIsSubmitting(true);
        try {
            await assignUserToClassroom(assignData.classroomId, {
                userIds: userIdsToAssign,
                role: assignData.role
            });
            toast.success(`${userIdsToAssign.length} ${assignData.role}${userIdsToAssign.length > 1 ? 's' : ''} assigned!`);
            setAssignData(prev => ({
                ...prev,
                userIds: prev.userIds.filter(id => !userIdsToAssign.includes(id))
            }));
            fetchData();
        } catch (error) {
            toast.error(error || 'Error assigning user');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleKanbanUnassign = async (userIdsToRemove) => {
        if (!assignData.classroomId || !userIdsToRemove.length || isSubmitting) return;
        setIsSubmitting(true);
        try {
            await unassignUsersFromClassroom(assignData.classroomId, {
                userIds: userIdsToRemove,
                role: assignData.role
            });
            toast.success(`${userIdsToRemove.length} ${assignData.role}${userIdsToRemove.length > 1 ? 's' : ''} removed!`);
            fetchData();
        } catch (error) {
            toast.error(error || 'Error removing user');
        } finally {
            setIsSubmitting(false);
        }
    };

    const availableUsersToAssign = users.filter(u => u.role === assignData.role);
    const selectedAssignClassroom = classrooms.find(c => c._id === assignData.classroomId);
    const filteredAssignableClassrooms = classrooms.filter((classroom) => {
        const query = assignClassroomSearch.trim().toLowerCase();
        if (!query) return true;
        return (
            classroom.name?.toLowerCase().includes(query) ||
            classroom.programType?.toLowerCase().includes(query) ||
            classroom.className?.toLowerCase().includes(query) ||
            classroom.board?.toLowerCase().includes(query)
        );
    });
    const filteredAssignableUsers = availableUsersToAssign.filter((user) => {
        const query = assignUserSearch.trim().toLowerCase();
        if (!query) return true;
        return (
            user.name?.toLowerCase().includes(query) ||
            user.email?.toLowerCase().includes(query) ||
            user.uniqueId?.toLowerCase().includes(query)
        );
    });
    const selectedAssignUsers = availableUsersToAssign.filter(u => assignData.userIds.includes(u._id));

    // Render Color Palette & Diagram picker with Live Preview for Create & Edit Modals
    const renderColorPaletteSection = (isEdit) => {
        const currentData = isEdit ? editFormData : formData;
        const setTargetData = isEdit ? setEditFormData : setFormData;

        return (
            <ColorGraphPalette
                currentColor={currentData.themeColor}
                onChange={(newColor) => setTargetData({ ...currentData, themeColor: newColor })}
                previewName={currentData.name}
                previewProgram={currentData.programType}
                previewClass={currentData.className}
                previewBoard={currentData.board}
                previewSubjects={currentData.subjects}
            />
        );
    };

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-7xl mx-auto p-4 md:p-8">
            {/* Edit Modal */}
            {isEditModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
                    <div className="bg-white rounded-3xl w-full max-w-2xl shadow-2xl animate-in zoom-in-95 duration-200 max-h-[85vh] flex flex-col overflow-hidden border border-slate-100">
                        {/* Modal Header */}
                        <div className="flex items-center justify-between p-6 pb-4 border-b border-slate-100 shrink-0 bg-white z-10">
                            <div className="flex items-center space-x-3">
                                <div className="p-2.5 bg-cyan-50 text-cyan-600 rounded-2xl">
                                    <Edit className="w-5 h-5" />
                                </div>
                                <div>
                                    <h2 className="text-xl font-bold text-slate-800">Edit Classroom</h2>
                                    <p className="text-xs text-slate-400 font-medium">Update classroom details and color style</p>
                                </div>
                            </div>
                            <button type="button" onClick={() => setIsEditModalOpen(false)} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
                                <X className="w-5 h-5 text-slate-400" />
                            </button>
                        </div>

                        {/* Modal Body & Form */}
                        <form onSubmit={handleUpdateSubmit} className="flex-1 flex flex-col overflow-hidden">
                            <div className="p-6 overflow-y-auto custom-scrollbar space-y-6 flex-1">
                                <div>
                                    <label className="block text-xs font-bold text-slate-500 uppercase mb-3 tracking-widest">Program Type</label>
                                    <div className="grid grid-cols-3 gap-2">
                                        {['PrimeOne', 'Cluster', 'PlanB', 'Deep Roots', 'E-Zone'].map((type) => (
                                            <button
                                                key={type}
                                                type="button"
                                                onClick={() => handleProgramTypeChange(type, true)}
                                                className={`py-2 px-3 rounded-lg border-2 transition-all font-bold text-xs ${
                                                    editFormData.programType === type
                                                        ? 'border-cyan-500 bg-cyan-50 text-cyan-700'
                                                        : 'border-slate-100 bg-slate-50 text-slate-400'
                                                }`}
                                            >
                                                {type}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-[10px] font-black text-slate-400 uppercase mb-1 tracking-wider">Classroom Name</label>
                                        <input type="text" name="name" value={editFormData.name} onChange={handleEditChange} className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-cyan-500 outline-none font-medium" required />
                                    </div>

                                    {editFormData.programType === 'E-Zone' ? (
                                        <div>
                                            <label className="block text-[10px] font-black text-slate-400 uppercase mb-2 tracking-wider">Exam / Subject Type</label>
                                            <div className="grid grid-cols-4 gap-2">
                                                {['NEET', 'JEE', 'PSC', 'NET'].map(exam => (
                                                    <button
                                                        key={exam}
                                                        type="button"
                                                        onClick={() => setEditFormData({ ...editFormData, className: exam })}
                                                        className={`py-2 rounded-lg border-2 font-bold text-xs transition-all ${
                                                            editFormData.className === exam
                                                                ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
                                                                : 'border-slate-100 bg-slate-50 text-slate-400 hover:border-slate-200'
                                                        }`}
                                                    >
                                                        {exam}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="grid grid-cols-2 gap-4">
                                            <div>
                                                <label className="block text-[10px] font-black text-slate-400 uppercase mb-1 tracking-wider">Standard / Class</label>
                                                <CustomSelect
                                                    name="className"
                                                    value={editFormData.className}
                                                    onChange={handleEditChange}
                                                    options={[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(c => ({
                                                        value: c.toString(),
                                                        label: `Class ${c}`
                                                    }))}
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-[10px] font-black text-slate-400 uppercase mb-1 tracking-wider">Board</label>
                                                <CustomSelect
                                                    name="board"
                                                    value={editFormData.board}
                                                    onChange={handleEditChange}
                                                    options={[
                                                        { value: "State", label: "State" },
                                                        { value: "CBSE", label: "CBSE" },
                                                        { value: "ICSE", label: "ICSE" },
                                                        { value: "Other", label: "Other" }
                                                    ]}
                                                />
                                            </div>
                                        </div>
                                    )}
                                </div>

                                <div>
                                    <label className="block text-[10px] font-black text-slate-400 uppercase mb-2 tracking-wider">Subjects / Tags</label>
                                    <div className="flex flex-wrap gap-1.5">
                                        {Array.from(new Set([
                                            ...(SUBJECT_TAGS[editFormData.programType === 'E-Zone' ? 'E-Zone' : editFormData.board] || []),
                                            ...(editFormData.subjects || [])
                                        ])).map(tag => (
                                            <button
                                                key={tag}
                                                type="button"
                                                onClick={() => toggleSubject(true, tag)}
                                                className={`px-3 py-1.5 rounded-full text-[10px] font-bold transition-all border ${
                                                    editFormData.subjects.includes(tag)
                                                        ? 'bg-[#1F5A96] border-cyan-600 text-white shadow-sm'
                                                        : 'bg-white border-slate-200 text-slate-500 hover:border-cyan-300'
                                                }`}
                                            >
                                                {tag}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-[10px] font-black text-slate-400 uppercase mb-1 tracking-wider">Price (₹)</label>
                                        <input type="number" name="price" value={editFormData.price} onChange={handleEditChange} className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-cyan-500 outline-none text-sm font-bold" min="0" />
                                    </div>
                                    <div className="flex items-end gap-2">
                                        <label className="flex items-center space-x-2 cursor-pointer p-2 bg-slate-50 rounded-lg border border-slate-200 w-full">
                                            <input type="checkbox" name="isPublished" checked={editFormData.isPublished} onChange={(e) => setEditFormData({ ...editFormData, isPublished: e.target.checked })} className="w-4 h-4 accent-cyan-600 rounded" />
                                            <span className="text-[10px] font-bold text-slate-600 uppercase">Published</span>
                                        </label>
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-[10px] font-black text-slate-400 uppercase mb-1 tracking-wider">Description</label>
                                    <textarea name="description" value={editFormData.description} onChange={handleEditChange} className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-cyan-500 outline-none text-xs" rows="2" />
                                </div>

                                <div>
                                    <label className="block text-[10px] font-black text-slate-400 uppercase mb-1 tracking-wider">Image URL</label>
                                    <input type="text" name="imageUrl" value={editFormData.imageUrl} onChange={handleEditChange} className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-cyan-500 outline-none text-[10px]" />
                                </div>

                                {/* Color Palette & Diagram Section */}
                                {renderColorPaletteSection(true)}
                            </div>

                            {/* Modal Footer */}
                            <div className="p-4 px-6 border-t border-slate-100 flex gap-3 shrink-0 bg-slate-50/80 rounded-b-3xl z-10">
                                <button type="button" onClick={() => setIsEditModalOpen(false)} className="flex-1 py-3 border border-slate-200 text-slate-600 rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-slate-100 transition-colors">Cancel</button>
                                <button type="submit" disabled={isSubmitting} className="flex-1 py-3 bg-[#1F5A96] text-white rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-[#164677] disabled:opacity-50 transition-colors">Save Changes</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Delete Confirmation Modal */}
            {isDeleteModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
                    <div className="bg-white rounded-3xl p-8 w-full max-w-md shadow-2xl animate-in zoom-in-95 duration-200 text-center">
                        <div className="w-16 h-16 bg-rose-50 text-rose-600 rounded-full flex items-center justify-center mx-auto mb-4">
                            <Trash2 className="w-8 h-8" />
                        </div>
                        <h2 className="text-xl font-bold text-slate-800">Delete Classroom</h2>
                        <p className="text-slate-500 mt-2">Are you sure you want to delete <span className="font-bold text-slate-700">{selectedClassroom.name}</span>? All assignments will be removed.</p>
                        <div className="flex gap-3 mt-8">
                            <button onClick={() => setIsDeleteModalOpen(false)} className="flex-1 py-3 border border-slate-200 text-slate-600 rounded-xl font-medium hover:bg-slate-50 transition-colors">Cancel</button>
                            <button onClick={confirmDelete} disabled={isSubmitting} className="flex-1 py-3 bg-rose-600 text-white rounded-xl font-medium hover:bg-rose-700 transition-colors">Confirm Delete</button>
                        </div>
                    </div>
                </div>
            )}

            {/* Create Modal */}
            {isCreateModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
                    <div className="bg-white rounded-3xl w-full max-w-2xl shadow-2xl animate-in zoom-in-95 duration-200 max-h-[85vh] flex flex-col overflow-hidden border border-slate-100">
                        {/* Modal Header */}
                        <div className="flex items-center justify-between p-6 pb-4 border-b border-slate-100 shrink-0 bg-white z-10">
                            <div className="flex items-center space-x-3">
                                <div className="p-2.5 bg-cyan-50 text-cyan-600 rounded-2xl">
                                    <PlusCircle className="w-5 h-5" />
                                </div>
                                <div>
                                    <h2 className="text-xl font-bold text-slate-800">Create Classroom</h2>
                                    <p className="text-xs text-slate-400 font-medium">Configure program, standard, subjects, and color style</p>
                                </div>
                            </div>
                            <button type="button" onClick={() => setIsCreateModalOpen(false)} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
                                <X className="w-5 h-5 text-slate-400" />
                            </button>
                        </div>

                        {/* Modal Body & Form */}
                        <form onSubmit={handleCreateSubmit} className="flex-1 flex flex-col overflow-hidden">
                            <div className="p-6 overflow-y-auto custom-scrollbar space-y-6 flex-1">
                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 mb-3 uppercase tracking-wider">Select Program Type</label>
                                    <div className="grid grid-cols-3 gap-3">
                                        {['PrimeOne', 'Cluster', 'PlanB', 'Deep Roots', 'E-Zone'].map((type) => (
                                            <button
                                                key={type}
                                                type="button"
                                                onClick={() => handleProgramTypeChange(type, false)}
                                                className={`py-3 px-4 rounded-xl border-2 transition-all font-bold text-sm ${
                                                    formData.programType === type
                                                        ? 'border-cyan-500 bg-cyan-50 text-cyan-700 shadow-sm'
                                                        : 'border-slate-100 bg-slate-50 text-slate-500 hover:border-slate-200'
                                                }`}
                                            >
                                                {type}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div className="space-y-4 pt-2 border-t border-slate-50">
                                    <div>
                                        <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5 tracking-widest">Classroom Name</label>
                                        <input
                                            type="text"
                                            name="name"
                                            value={formData.name}
                                            onChange={handleCreateChange}
                                            required
                                            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-cyan-500 outline-none transition-all"
                                            placeholder={formData.programType === 'E-Zone' ? 'E.g., Special Batch 2024' : 'E.g., Section A'}
                                        />
                                    </div>

                                    {formData.programType === 'E-Zone' ? (
                                        <div>
                                            <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5 tracking-widest">Exam / Subject Type</label>
                                            <div className="grid grid-cols-4 gap-3">
                                                {['NEET', 'JEE', 'PSC', 'NET'].map(exam => (
                                                    <button
                                                        key={exam}
                                                        type="button"
                                                        onClick={() => setFormData({ ...formData, className: exam })}
                                                        className={`py-2.5 rounded-xl border-2 font-bold text-sm transition-all ${
                                                            formData.className === exam
                                                                ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
                                                                : 'border-slate-100 bg-slate-50 text-slate-500 hover:border-slate-200'
                                                        }`}
                                                    >
                                                        {exam}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="grid grid-cols-2 gap-4">
                                            <div>
                                                <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5 tracking-widest">Standard / Class</label>
                                                <CustomSelect
                                                    name="className"
                                                    value={formData.className}
                                                    onChange={handleCreateChange}
                                                    options={[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(c => ({
                                                        value: c.toString(),
                                                        label: `Class ${c}`
                                                    }))}
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5 tracking-widest">Board</label>
                                                <CustomSelect
                                                    name="board"
                                                    value={formData.board}
                                                    onChange={handleCreateChange}
                                                    options={[
                                                        { value: "State", label: "State" },
                                                        { value: "CBSE", label: "CBSE" },
                                                        { value: "ICSE", label: "ICSE" },
                                                        { value: "Other", label: "Other" }
                                                    ]}
                                                />
                                            </div>
                                        </div>
                                    )}
                                </div>

                                <div className="pt-2 border-t border-slate-50">
                                    <label className="block text-xs font-bold text-slate-500 uppercase mb-3 tracking-widest">Select Subjects / Tags</label>
                                    <div className="flex flex-wrap gap-2">
                                        {(SUBJECT_TAGS[formData.programType === 'E-Zone' ? 'E-Zone' : formData.board] || []).map(tag => (
                                            <button
                                                key={tag}
                                                type="button"
                                                onClick={() => toggleSubject(false, tag)}
                                                className={`px-4 py-2 rounded-full text-xs font-bold transition-all border ${
                                                    formData.subjects.includes(tag)
                                                        ? 'bg-[#1F5A96] border-cyan-600 text-white shadow-md shadow-cyan-900/10'
                                                        : 'bg-white border-slate-200 text-slate-600 hover:border-cyan-300 hover:text-cyan-600'
                                                }`}
                                            >
                                                {tag}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4 pt-2 border-t border-slate-50">
                                    <div>
                                        <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5 tracking-widest">Price (₹)</label>
                                        <input type="number" name="price" value={formData.price} onChange={handleCreateChange} className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-cyan-500 outline-none text-sm font-bold" min="0" />
                                    </div>
                                    <div className="flex flex-col justify-end gap-2">
                                        <label className="flex items-center space-x-3 cursor-pointer p-2.5 bg-slate-50 rounded-xl border border-slate-200 hover:border-cyan-200 transition-colors">
                                            <input type="checkbox" name="isPublished" checked={formData.isPublished} onChange={(e) => setFormData({ ...formData, isPublished: e.target.checked })} className="w-4 h-4 accent-cyan-600 rounded cursor-pointer" />
                                            <span className="text-xs font-bold text-slate-700 uppercase">Publish</span>
                                        </label>
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5 tracking-widest">Program Description</label>
                                    <textarea name="description" value={formData.description} onChange={handleCreateChange} className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-cyan-500 outline-none text-sm" rows="2" placeholder="Brief program overview..." />
                                </div>

                                <div>
                                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5 tracking-widest">Cover Photo URL</label>
                                    <div className="flex gap-3">
                                        <input type="text" name="imageUrl" value={formData.imageUrl} onChange={handleCreateChange} className="flex-1 px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-cyan-500 outline-none text-xs" placeholder="https://image-url.com/photo.jpg" />
                                        {formData.imageUrl && (
                                            <div className="w-10 h-10 rounded-lg overflow-hidden border border-slate-200 shrink-0">
                                                <img src={formData.imageUrl} alt="Preview" className="w-full h-full object-cover" />
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Color Palette & Diagram Section */}
                                {renderColorPaletteSection(false)}
                            </div>

                            {/* Modal Footer */}
                            <div className="p-4 px-6 border-t border-slate-100 flex gap-3 shrink-0 bg-slate-50/80 rounded-b-3xl z-10">
                                <button type="button" onClick={() => setIsCreateModalOpen(false)} className="flex-1 py-3 border border-slate-200 text-slate-600 rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-slate-100 transition-colors">Cancel</button>
                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className="flex-1 flex items-center justify-center py-3 px-4 border border-transparent rounded-xl shadow-lg shadow-cyan-900/10 text-sm font-black text-white bg-[#1F5A96] hover:bg-[#164677] disabled:opacity-50 transition-all uppercase tracking-widest"
                                >
                                    {isSubmitting ? 'Creating...' : 'Create Classroom'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <div className="flex items-start justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-slate-800">Classroom Management</h1>
                    <p className="text-slate-500 mt-2">Create classrooms and assign students/teachers to them.</p>
                </div>
                <button
                    type="button"
                    onClick={() => setIsCreateModalOpen(true)}
                    className="inline-flex items-center gap-2 rounded-2xl bg-[#1F5A96] px-5 py-3 text-sm font-black text-white shadow-lg shadow-cyan-900/10 transition-all hover:bg-[#164677]"
                >
                    <PlusCircle className="w-5 h-5" />
                    <span>Create Classroom</span>
                </button>
            </div>

            <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
                <div className="flex items-center space-x-3 mb-6">
                    <div className="p-2 bg-emerald-50 text-emerald-600 rounded-xl">
                        <BookOpen className="w-5 h-5" />
                    </div>
                    <h2 className="text-xl font-bold text-slate-800">All Classrooms</h2>
                </div>

                {loading ? (
                    <LottieLoader size="md" className="py-10" />
                ) : classrooms.length === 0 ? (
                    <div className="text-center py-12 bg-slate-50 rounded-2xl border border-slate-100 border-dashed">
                        <GraduationCap className="w-10 h-10 text-slate-300 mx-auto mb-3" />
                        <h3 className="text-slate-500 font-medium">No Classrooms Available</h3>
                    </div>
                ) : (
                    <>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {classrooms
                            .slice((classPage - 1) * classItemsPerPage, classPage * classItemsPerPage)
                            .map((c) => {
                            const styles = getThemeStyles(c.themeColor);
                            return (
                                <div key={c._id} className="group relative bg-white rounded-3xl border border-slate-200/80 shadow-md hover:shadow-2xl hover:-translate-y-1.5 transition-all duration-300 flex flex-col justify-between overflow-visible">
                                    {/* Card Header Banner with Theme Color */}
                                    <div className="h-36 relative p-5 flex flex-col justify-between rounded-t-3xl" style={styles.bannerStyle}>
                                        {/* Banner Background Image & Overlay Container */}
                                        <div className="absolute inset-0 overflow-hidden rounded-t-3xl pointer-events-none">
                                            {c.imageUrl && (
                                                <img src={c.imageUrl} alt={c.name} className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 opacity-40 mix-blend-overlay" />
                                            )}
                                            <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 via-black/10 to-black/20" />
                                        </div>

                                        <div className="relative z-10 flex justify-between items-center">
                                            <div className="flex items-center gap-1.5 flex-wrap max-w-[75%]">
                                                <span className="px-3 py-1 bg-white/20 backdrop-blur-md border border-white/30 text-[10px] font-black text-white rounded-full uppercase tracking-wider shadow-sm">
                                                    {c.programType || 'PrimeOne'}
                                                </span>
                                                <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 text-[9px] font-black rounded-full uppercase backdrop-blur-md shadow-sm border ${
                                                    c.isPublished 
                                                        ? 'bg-emerald-500/80 text-white border-emerald-400/40' 
                                                        : 'bg-slate-900/50 text-white/90 border-white/20'
                                                }`}>
                                                    <span className={`w-1.5 h-1.5 rounded-full ${c.isPublished ? 'bg-white animate-pulse' : 'bg-slate-400'}`} />
                                                    {c.isPublished ? 'Live' : 'Draft'}
                                                </span>
                                            </div>

                                            <div className="relative z-30">
                                                <button
                                                    type="button"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        e.preventDefault();
                                                        setActiveMenu(activeMenu === c._id ? null : c._id);
                                                    }}
                                                    className="p-2 bg-white/20 hover:bg-white/35 backdrop-blur-md border border-white/30 rounded-full transition-all text-white hover:scale-105 shadow-sm cursor-pointer"
                                                    title="Classroom Options"
                                                >
                                                    <MoreVertical className="w-4 h-4" />
                                                </button>
                                                {activeMenu === c._id && (
                                                    <div
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            e.preventDefault();
                                                        }}
                                                        className="absolute right-0 top-full mt-2 w-44 bg-white/95 backdrop-blur-xl rounded-2xl shadow-2xl border border-slate-100 z-50 p-1.5 flex flex-col gap-1 animate-in fade-in zoom-in-95 duration-150 ring-1 ring-slate-900/10"
                                                    >
                                                        <button
                                                            type="button"
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                e.preventDefault();
                                                                handleEditClick(e, c);
                                                            }}
                                                            className="flex items-center space-x-2.5 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-cyan-50 hover:text-cyan-700 rounded-xl transition-colors text-left w-full cursor-pointer"
                                                        >
                                                            <Edit className="w-4 h-4 text-cyan-600" />
                                                            <span>Edit Classroom</span>
                                                        </button>
                                                        <div className="h-px bg-slate-100 my-0.5"></div>
                                                        <button
                                                            type="button"
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                e.preventDefault();
                                                                handleDeleteClick(e, c);
                                                            }}
                                                            className="flex items-center space-x-2.5 px-3 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50 rounded-xl transition-colors text-left w-full cursor-pointer"
                                                        >
                                                            <Trash2 className="w-4 h-4 text-rose-500" />
                                                            <span>Delete Classroom</span>
                                                        </button>
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        <div className="relative z-10 max-w-[75%]">
                                            <h3 className="font-black text-xl text-white tracking-tight drop-shadow-md truncate">{c.name}</h3>
                                            <p className="text-white/80 text-xs font-semibold uppercase tracking-wider truncate">
                                                {c.programType === 'E-Zone' ? `${c.className || 'E-Zone'} • Entrance/Exam` : `Class ${c.className} • ${c.board}`}
                                            </p>
                                        </div>
                                    </div>

                                    {/* Body */}
                                    <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                                        <div className="space-y-3">
                                            <div className="flex items-center justify-between">
                                                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Enrolled Subjects</span>
                                                <span className="text-xs font-black text-slate-800 bg-slate-100 px-2.5 py-0.5 rounded-full border border-slate-200">
                                                    {c.price > 0 ? `₹${c.price.toLocaleString('en-IN')}` : 'Free'}
                                                </span>
                                            </div>

                                            <div className="flex flex-wrap gap-1.5 min-h-[32px]">
                                                {c.subjects?.slice(0, 4).map(sub => (
                                                    <span key={sub} className="text-[10px] font-extrabold px-2.5 py-1 bg-slate-50 border border-slate-200/80 text-slate-600 rounded-lg hover:border-slate-300 transition-colors">
                                                        {sub}
                                                    </span>
                                                ))}
                                                {c.subjects?.length > 4 && (
                                                    <span className="text-[10px] font-extrabold px-2.5 py-1 bg-cyan-50 border border-cyan-200 text-cyan-700 rounded-lg">
                                                        +{c.subjects.length - 4} more
                                                    </span>
                                                )}
                                                {(!c.subjects || c.subjects.length === 0) && (
                                                    <span className="text-[10px] font-medium italic text-slate-400">No subjects tagged</span>
                                                )}
                                            </div>
                                        </div>

                                        <div className="border-t border-slate-100 pt-4 flex items-center justify-between gap-2">
                                            <div className="flex items-center gap-1.5">
                                                <span className="flex items-center gap-1 font-extrabold text-xs px-2.5 py-1.5 rounded-xl bg-indigo-50/80 border border-indigo-100 text-indigo-700" title="Enrolled Students">
                                                    <Users className="w-3.5 h-3.5" />
                                                    {c.students?.length || 0}
                                                </span>
                                                <span className="flex items-center gap-1 font-extrabold text-xs px-2.5 py-1.5 rounded-xl bg-emerald-50/80 border border-emerald-100 text-emerald-700" title="Assigned Teachers">
                                                    <GraduationCap className="w-3.5 h-3.5" />
                                                    {c.teachers?.length || 0}
                                                </span>
                                            </div>

                                            <div className="flex items-center gap-2">
                                                <button
                                                    type="button"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        e.preventDefault();
                                                        handleEditClick(e, c);
                                                    }}
                                                    className="p-2 bg-slate-100 hover:bg-cyan-50 text-slate-500 hover:text-cyan-700 border border-slate-200/80 hover:border-cyan-200 rounded-xl transition-all shadow-sm cursor-pointer"
                                                    title="Edit Classroom"
                                                >
                                                    <Edit className="w-4 h-4" />
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => navigate(`/admin/classrooms/${c._id}`)}
                                                    className="px-3.5 py-2 text-xs font-black text-white rounded-xl shadow-md hover:shadow-lg transition-all hover:scale-[1.02] active:scale-95 flex items-center gap-1 cursor-pointer"
                                                    style={styles.bannerStyle}
                                                >
                                                    <span>Details</span>
                                                    <ChevronRight className="w-3.5 h-3.5" />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                    <div className="mt-6 bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                        <Pagination
                            currentPage={classPage}
                            totalItems={classrooms.length}
                            itemsPerPage={classItemsPerPage}
                            onPageChange={setClassPage}
                            onItemsPerPageChange={setClassItemsPerPage}
                            itemLabel="classrooms"
                            pageSizeOptions={[9, 18, 36]}
                        />
                    </div>
                    </>
                )}
            </div>

            <div className="grid grid-cols-1 gap-8">
                {/* Hybrid Kanban + Bulk Assign Users Board */}
                <div className="bg-white rounded-[2rem] p-5 md:p-6 shadow-sm border border-slate-100 h-fit">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                        <div className="flex items-center space-x-3">
                            <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-2xl">
                                <Users className="w-5 h-5" />
                            </div>
                            <div>
                                <h2 className="text-xl font-bold text-slate-800">Assign Users (Kanban & Bulk)</h2>
                                <p className="text-sm text-slate-500 mt-0.5">
                                    Drag & drop users between columns, or select multiple users to bulk assign.
                                </p>
                            </div>
                        </div>
                        <div className="flex items-center gap-2 px-3 py-2 rounded-2xl bg-slate-50 border border-slate-100 text-xs font-bold text-slate-500 uppercase tracking-wider w-fit">
                            <Users className="w-4 h-4" />
                            <span>{availableUsersToAssign.length} total {assignData.role}s</span>
                        </div>
                    </div>

                    <div className="space-y-5">
                        <div className="grid grid-cols-1 lg:grid-cols-[1.25fr_0.9fr] gap-6">
                            <div className="space-y-2">
                                <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest">Select Classroom</label>
                                <div className="relative">
                                    <button
                                        type="button"
                                        onClick={() => setAssignClassroomPickerOpen((prev) => !prev)}
                                        className="flex w-full items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-left text-slate-700 transition-all hover:border-indigo-300"
                                    >
                                        <div className="min-w-0 flex-1">
                                            {selectedAssignClassroom ? (
                                                <div className="space-y-0.5">
                                                    <p className="truncate text-sm font-bold text-slate-800">{selectedAssignClassroom.name}</p>
                                                    <p className="truncate text-xs text-slate-500">
                                                        {selectedAssignClassroom.programType === 'E-Zone'
                                                            ? `${selectedAssignClassroom.className} • Entrance/Exam`
                                                            : `Class ${selectedAssignClassroom.className} • ${selectedAssignClassroom.board}`}
                                                    </p>
                                                </div>
                                            ) : (
                                                <span className="text-sm font-medium text-slate-400">Choose a classroom</span>
                                            )}
                                        </div>
                                        <ChevronDown className={`ml-3 h-5 w-5 shrink-0 text-slate-400 transition-transform ${assignClassroomPickerOpen ? 'rotate-180' : ''}`} />
                                    </button>

                                    {assignClassroomPickerOpen && (
                                        <div className="absolute z-30 mt-2 w-full overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl">
                                            <div className="border-b border-slate-100 p-3">
                                                <div className="relative">
                                                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                                                    <input
                                                        type="text"
                                                        value={assignClassroomSearch}
                                                        onChange={(e) => setAssignClassroomSearch(e.target.value)}
                                                        placeholder="Search classroom by name, program, class, or board"
                                                        className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-slate-700 outline-none focus:ring-2 focus:ring-indigo-500"
                                                    />
                                                </div>
                                            </div>

                                            <div className="max-h-72 overflow-y-auto p-2">
                                                {filteredAssignableClassrooms.length === 0 ? (
                                                    <div className="px-4 py-8 text-center text-sm text-slate-400">
                                                        No classrooms found.
                                                    </div>
                                                ) : (
                                                    filteredAssignableClassrooms.map((classroom) => {
                                                        const isSelected = assignData.classroomId === classroom._id;
                                                        return (
                                                            <button
                                                                key={classroom._id}
                                                                type="button"
                                                                onClick={() => {
                                                                    setAssignData((prev) => ({ ...prev, classroomId: classroom._id, userIds: [] }));
                                                                    setAssignClassroomPickerOpen(false);
                                                                    setAssignClassroomSearch('');
                                                                }}
                                                                className={`flex w-full items-center gap-3 rounded-2xl px-3 py-3 text-left transition-all ${
                                                                    isSelected
                                                                        ? 'bg-indigo-50 text-indigo-700'
                                                                        : 'text-slate-700 hover:bg-slate-50'
                                                                }`}
                                                            >
                                                                <div className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                                                                    isSelected
                                                                        ? 'border-indigo-500 bg-[#1F5A96] text-white'
                                                                        : 'border-slate-300 bg-white'
                                                                }`}>
                                                                    {isSelected && <CheckCircle2 className="h-3.5 w-3.5" />}
                                                                </div>
                                                                <div className="min-w-0 flex-1">
                                                                    <p className="truncate text-sm font-bold">{classroom.name}</p>
                                                                    <p className="truncate text-xs text-slate-500">
                                                                        {classroom.programType === 'E-Zone'
                                                                            ? `${classroom.className} • Entrance/Exam`
                                                                            : `Class ${classroom.className} • ${classroom.board}`}
                                                                    </p>
                                                                </div>
                                                                <span className="rounded-full bg-white/80 px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-500 border border-slate-200">
                                                                    {classroom.programType || 'Program'}
                                                                </span>
                                                            </button>
                                                        );
                                                    })
                                                )}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest">Role to Assign</label>
                                <div className="grid grid-cols-2 gap-3">
                                    {[
                                        { value: 'student', label: 'Student' },
                                        { value: 'teacher', label: 'Teacher' }
                                    ].map((roleOption) => (
                                        <button
                                            key={roleOption.value}
                                            type="button"
                                            onClick={() => {
                                                setAssignData({ ...assignData, role: roleOption.value, userIds: [] });
                                                setAssignUserSearch('');
                                                setAssignedUserSearch('');
                                            }}
                                            className={`rounded-2xl border px-4 py-3 text-sm font-bold transition-all ${
                                                assignData.role === roleOption.value
                                                    ? 'border-indigo-500 bg-indigo-50 text-indigo-700 shadow-sm'
                                                    : 'border-slate-200 bg-slate-50 text-slate-500 hover:border-slate-300'
                                            }`}
                                        >
                                            {roleOption.label}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* 2-Column Kanban Board */}
                        {(() => {
                            const assignedIds = new Set(
                                ((assignData.role === 'student'
                                    ? selectedAssignClassroom?.students
                                    : selectedAssignClassroom?.teachers) || []).map((u) => (typeof u === 'string' ? u : u._id))
                            );

                            const userClassroomCountMap = new Map();
                            classrooms.forEach((c) => {
                                const list = assignData.role === 'student' ? c.students : c.teachers;
                                (list || []).forEach((u) => {
                                    const uid = typeof u === 'string' ? u : u._id;
                                    userClassroomCountMap.set(uid, (userClassroomCountMap.get(uid) || 0) + 1);
                                });
                            });

                            const unassignedList = filteredAssignableUsers.filter((u) => {
                                if (assignedIds.has(u._id)) return false;
                                if (onlyUnassignedFilter && (userClassroomCountMap.get(u._id) || 0) > 0) return false;
                                return true;
                            });
                            const assignedList = availableUsersToAssign.filter((u) => {
                                if (!assignedIds.has(u._id)) return false;
                                const q = assignedUserSearch.trim().toLowerCase();
                                if (!q) return true;
                                return (
                                    (u.name || '').toLowerCase().includes(q) ||
                                    (u.email || '').toLowerCase().includes(q) ||
                                    (u.uniqueId || '').toLowerCase().includes(q)
                                );
                            });

                            return (
                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-2">
                                    {/* Left Column: Available Users */}
                                    <div
                                        onDragOver={(e) => {
                                            if (draggedUser?.source === 'assigned') {
                                                e.preventDefault();
                                                setDropTargetColumn('available');
                                            }
                                        }}
                                        onDragLeave={() => setDropTargetColumn(null)}
                                        onDrop={(e) => {
                                            e.preventDefault();
                                            setDropTargetColumn(null);
                                            if (draggedUser?.source === 'assigned') {
                                                handleKanbanUnassign([draggedUser.id]);
                                            }
                                            setDraggedUser(null);
                                        }}
                                        className={`rounded-3xl border-2 p-4 transition-all flex flex-col ${
                                            dropTargetColumn === 'available'
                                                ? 'border-rose-400 bg-rose-50/40'
                                                : 'border-slate-200 bg-slate-50/60'
                                        }`}
                                    >
                                        <div className="flex items-center justify-between gap-2 mb-3">
                                            <div>
                                                <h3 className="text-sm font-black text-slate-800 uppercase tracking-wider">
                                                    Available {assignData.role === 'student' ? 'Students' : 'Teachers'}
                                                </h3>
                                                <p className="text-[11px] text-slate-400 font-medium">
                                                    {unassignedList.length} not in this classroom
                                                </p>
                                            </div>
                                            {assignData.userIds.length > 0 && (
                                                <button
                                                    type="button"
                                                    disabled={isSubmitting || !assignData.classroomId}
                                                    onClick={() => handleKanbanAssign(assignData.userIds)}
                                                    className="px-3.5 py-2 rounded-xl bg-[#1F5A96] hover:bg-[#164677] text-white text-xs font-bold shadow-sm transition-all disabled:opacity-50"
                                                >
                                                    Assign Selected ({assignData.userIds.length}) →
                                                </button>
                                            )}
                                        </div>

                                        <div className="flex items-center gap-2 mb-3 flex-wrap">
                                            <div className="relative flex-1 min-w-[160px]">
                                                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                                                <input
                                                    type="text"
                                                    value={assignUserSearch}
                                                    onChange={(e) => setAssignUserSearch(e.target.value)}
                                                    placeholder={`Search available ${assignData.role}s...`}
                                                    className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-xs font-medium text-slate-700 outline-none focus:ring-2 focus:ring-indigo-500"
                                                />
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => setOnlyUnassignedFilter((prev) => !prev)}
                                                className={`px-3 py-2 rounded-xl border text-[11px] font-bold whitespace-nowrap transition-all ${
                                                    onlyUnassignedFilter
                                                        ? 'border-amber-300 bg-amber-50 text-amber-700'
                                                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-100'
                                                }`}
                                            >
                                                Unassigned only
                                            </button>
                                            {unassignedList.length > 0 && (
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        const allIds = unassignedList.map((u) => u._id);
                                                        const allSelected = allIds.every((id) => assignData.userIds.includes(id));
                                                        setAssignData((prev) => ({
                                                            ...prev,
                                                            userIds: allSelected ? [] : allIds
                                                        }));
                                                    }}
                                                    className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-[11px] font-bold text-slate-600 hover:bg-slate-100 whitespace-nowrap"
                                                >
                                                    {unassignedList.every((u) => assignData.userIds.includes(u._id)) ? 'Clear' : 'Select All'}
                                                </button>
                                            )}
                                        </div>

                                        <div className="space-y-2 max-h-80 overflow-y-auto pr-1 flex-1">
                                            {unassignedList.length === 0 ? (
                                                <div className="py-12 text-center text-xs text-slate-400 font-medium">
                                                    {dropTargetColumn === 'available'
                                                        ? 'Drop here to remove from classroom'
                                                        : `No available ${assignData.role}s match your search.`}
                                                </div>
                                            ) : (
                                                unassignedList.map((user) => {
                                                    const isSelected = assignData.userIds.includes(user._id);
                                                    return (
                                                        <div
                                                            key={user._id}
                                                            draggable
                                                            onDragStart={() => setDraggedUser({ id: user._id, source: 'available' })}
                                                            onDragEnd={() => {
                                                                setDraggedUser(null);
                                                                setDropTargetColumn(null);
                                                            }}
                                                            onClick={() => toggleAssignUser(user._id)}
                                                            className={`flex items-center gap-3 rounded-2xl border p-3 cursor-grab active:cursor-grabbing transition-all select-none ${
                                                                isSelected
                                                                    ? 'bg-indigo-50 border-indigo-300 shadow-sm'
                                                                    : 'bg-white border-slate-200 hover:border-indigo-200 hover:shadow-sm'
                                                            }`}
                                                        >
                                                            <GripVertical className="w-4 h-4 text-slate-300 shrink-0" />
                                                            <div className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                                                                isSelected
                                                                    ? 'border-indigo-600 bg-[#1F5A96] text-white'
                                                                    : 'border-slate-300 bg-white'
                                                            }`}>
                                                                {isSelected && <Check className="h-3 w-3" />}
                                                            </div>
                                                            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-bold text-slate-700">
                                                                {(user.name?.[0] || '?').toUpperCase()}
                                                            </div>
                                                            <div className="min-w-0 flex-1">
                                                                <p className="truncate text-xs font-bold text-slate-800">{user.name}</p>
                                                                <p className="truncate text-[11px] text-slate-400">{user.email}</p>
                                                            </div>
                                                            {(() => {
                                                                const cCount = userClassroomCountMap.get(user._id) || 0;
                                                                return (
                                                                    <span className={`rounded-lg px-2 py-0.5 text-[10px] font-bold border whitespace-nowrap ${
                                                                        cCount === 0
                                                                            ? 'bg-amber-50 text-amber-700 border-amber-200'
                                                                            : 'bg-sky-50 text-sky-700 border-sky-200'
                                                                    }`}>
                                                                        {cCount === 0 ? 'Unassigned' : `In ${cCount} ${cCount === 1 ? 'class' : 'classes'}`}
                                                                    </span>
                                                                );
                                                            })()}
                                                            {user.uniqueId && (
                                                                <span className="rounded-lg bg-slate-50 px-2 py-0.5 text-[10px] font-bold text-slate-500 border border-slate-200">
                                                                    {user.uniqueId}
                                                                </span>
                                                            )}
                                                        </div>
                                                    );
                                                })
                                            )}
                                        </div>
                                    </div>

                                    {/* Right Column: Assigned in Classroom (Drop Zone) */}
                                    <div
                                        onDragOver={(e) => {
                                            if (draggedUser?.source === 'available' && assignData.classroomId) {
                                                e.preventDefault();
                                                setDropTargetColumn('assigned');
                                            }
                                        }}
                                        onDragLeave={() => setDropTargetColumn(null)}
                                        onDrop={(e) => {
                                            e.preventDefault();
                                            setDropTargetColumn(null);
                                            if (draggedUser?.source === 'available' && assignData.classroomId) {
                                                const toAssign = assignData.userIds.includes(draggedUser.id)
                                                    ? assignData.userIds
                                                    : [draggedUser.id];
                                                handleKanbanAssign(toAssign);
                                            }
                                            setDraggedUser(null);
                                        }}
                                        className={`rounded-3xl border-2 p-4 transition-all flex flex-col ${
                                            dropTargetColumn === 'assigned'
                                                ? 'border-indigo-500 bg-indigo-50/50 ring-2 ring-indigo-100'
                                                : 'border-dashed border-slate-200 bg-slate-50/40'
                                        }`}
                                    >
                                        <div className="flex items-center justify-between gap-2 mb-3">
                                            <div className="min-w-0">
                                                <h3 className="text-sm font-black text-slate-800 uppercase tracking-wider truncate">
                                                    In {selectedAssignClassroom?.name || 'Classroom'}
                                                </h3>
                                                <p className="text-[11px] text-slate-400 font-medium">
                                                    {assignedList.length} assigned {assignData.role}s · Drop here to assign
                                                </p>
                                            </div>
                                        </div>

                                        <div className="relative mb-3">
                                            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                                            <input
                                                type="text"
                                                value={assignedUserSearch}
                                                onChange={(e) => setAssignedUserSearch(e.target.value)}
                                                placeholder={`Filter assigned ${assignData.role}s...`}
                                                className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-xs font-medium text-slate-700 outline-none focus:ring-2 focus:ring-indigo-500"
                                            />
                                        </div>

                                        <div className="space-y-2 max-h-80 overflow-y-auto pr-1 flex-1">
                                            {!selectedAssignClassroom ? (
                                                <div className="py-12 text-center text-xs text-slate-400 font-medium">
                                                    Select a classroom above to view or drop users.
                                                </div>
                                            ) : assignedList.length === 0 ? (
                                                <div className="py-12 text-center text-xs text-slate-400 font-medium">
                                                    {dropTargetColumn === 'assigned'
                                                        ? 'Release to assign to this classroom!'
                                                        : `No ${assignData.role}s assigned yet. Drag users here!`}
                                                </div>
                                            ) : (
                                                assignedList.map((user) => (
                                                    <div
                                                        key={user._id}
                                                        draggable
                                                        onDragStart={() => setDraggedUser({ id: user._id, source: 'assigned' })}
                                                        onDragEnd={() => {
                                                            setDraggedUser(null);
                                                            setDropTargetColumn(null);
                                                        }}
                                                        className="flex items-center gap-3 rounded-2xl border border-emerald-200/80 bg-white p-3 cursor-grab active:cursor-grabbing hover:shadow-sm transition-all select-none"
                                                    >
                                                        <GripVertical className="w-4 h-4 text-slate-300 shrink-0" />
                                                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-xs font-bold text-emerald-700">
                                                            {(user.name?.[0] || '?').toUpperCase()}
                                                        </div>
                                                        <div className="min-w-0 flex-1">
                                                            <p className="truncate text-xs font-bold text-slate-800">{user.name}</p>
                                                            <p className="truncate text-[11px] text-slate-400">{user.email}</p>
                                                        </div>
                                                        <button
                                                            type="button"
                                                            disabled={isSubmitting}
                                                            onClick={() => handleKanbanUnassign([user._id])}
                                                            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                                                            title={`Remove from ${selectedAssignClassroom.name}`}
                                                        >
                                                            <X className="w-4 h-4" />
                                                        </button>
                                                    </div>
                                                ))
                                            )}
                                        </div>
                                    </div>
                                </div>
                            );
                        })()}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ClassroomManagement;
