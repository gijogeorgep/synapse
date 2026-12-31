import React, { useState, useEffect, useMemo, useRef } from "react";
import LottieLoader from "../../../components/Shared/LottieLoader";
import {
  UserPlus,
  GraduationCap,
  Edit,
  Trash2,
  Ban,
  Search,
  Filter,
  X,
  CheckCircle2,
  AlertCircle,
  Layers,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  FileText,
  FileSpreadsheet,
  UserCheck,
  Shield,
  BookOpen,
  SlidersHorizontal,
  Check,
} from "lucide-react";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import * as XLSX from "xlsx";
import {
  getAdminUsers,
  updateAdminUser,
  deleteAdminUser,
  blockAdminUser,
  getAdminClassrooms,
  assignUserToClassroom,
} from "../../../api/services";
import { useNavigate } from "react-router-dom";

const CustomSelect = ({
  value,
  onChange,
  options = [],
  icon: Icon,
  placeholder = "Select...",
  disabled = false,
  className = "",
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
        className={`w-full flex items-center justify-between gap-2 px-3.5 py-2.5 bg-white border border-slate-200 hover:border-slate-300 rounded-xl text-slate-700 font-semibold text-sm transition-all shadow-sm outline-none focus:ring-2 focus:ring-cyan-500/20 ${disabled ? "opacity-50 cursor-not-allowed bg-slate-50" : "cursor-pointer"
          }`}
      >
        <div className="flex items-center gap-2 truncate">
          {Icon && <Icon className="w-4 h-4 text-slate-400 shrink-0" />}
          <span className="truncate">
            {selectedOption ? selectedOption.label : placeholder}
          </span>
        </div>
        <ChevronDown
          className={`w-4 h-4 text-slate-400 transition-transform duration-200 shrink-0 ${isOpen ? "rotate-180 text-cyan-600" : ""
            }`}
        />
      </button>

      {isOpen && !disabled && (
        <div className="absolute z-50 mt-1.5 min-w-full w-max max-w-[240px] left-0 sm:left-auto bg-white border border-slate-100 rounded-2xl shadow-xl py-1.5 max-h-60 overflow-y-auto animate-in fade-in zoom-in-95 duration-150">
          {options.map((opt) => {
            const isSelected = String(value) === String(opt.value);
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => {
                  onChange(opt.value);
                  setIsOpen(false);
                }}
                className={`w-full flex items-center justify-between px-3.5 py-2 text-xs font-semibold text-left transition-colors ${isSelected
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


const formatLastLogin = (lastLoginAt) => {
  if (!lastLoginAt) return "Never";

  const d = new Date(lastLoginAt);
  if (Number.isNaN(d.getTime())) return "—";

  const now = new Date();
  const time = d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  if (d.toDateString() === now.toDateString()) return `Today ${time}`;

  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);
  if (d.toDateString() === yesterday.toDateString()) return `Yesterday ${time}`;

  return d.toLocaleString();
};

const UserManagement = () => {
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState({ type: "", message: "" });
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  const showToast = (type, message) => {
    const errorMsg =
      typeof message === "object"
        ? message.message || JSON.stringify(message)
        : String(message);
    setStatus({ type, message: errorMsg });
    setTimeout(() => setStatus({ type: "", message: "" }), 3000);
  };

  // Search and Filter State
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [classFilter, setClassFilter] = useState("all");
  const [programFilter, setProgramFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortBy, setSortBy] = useState("latest");

  const userInfo = JSON.parse(localStorage.getItem("userInfo"));

  useEffect(() => {
    fetchUsers();
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, roleFilter, classFilter, programFilter, statusFilter, sortBy, itemsPerPage]);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const data = await getAdminUsers();
      setUsers(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Error fetching users:", error);
      showToast("error", "Failed to load users");
    } finally {
      setLoading(false);
    }
  };

  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isBlockModalOpen, setIsBlockModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [editFormData, setEditFormData] = useState({
    name: "",
    email: "",
    phoneNumber: "",
    class: "",
    isCourseCompleted: false,
  });
  const [blockReason, setBlockReason] = useState("");

  // Bulk Actions State
  const [selectedUserIds, setSelectedUserIds] = useState([]);
  const [isBulkActionsMenuOpen, setIsBulkActionsMenuOpen] = useState(false);
  const [isBulkDeleteModalOpen, setIsBulkDeleteModalOpen] = useState(false);
  const [isBulkBlockModalOpen, setIsBulkBlockModalOpen] = useState(false);
  const [isBulkRoleModalOpen, setIsBulkRoleModalOpen] = useState(false);
  const [isBulkAssignClassroomModalOpen, setIsBulkAssignClassroomModalOpen] = useState(false);
  const [isBulkClassModalOpen, setIsBulkClassModalOpen] = useState(false);
  const [isBulkProgramModalOpen, setIsBulkProgramModalOpen] = useState(false);
  const [isBulkCompletionModalOpen, setIsBulkCompletionModalOpen] = useState(false);

  const [bulkBlockAction, setBulkBlockAction] = useState("block");
  const [bulkTargetRole, setBulkTargetRole] = useState("student");
  const [bulkBlockReason, setBulkBlockReason] = useState("");
  const [classroomsList, setClassroomsList] = useState([]);
  const [selectedTargetClassroom, setSelectedTargetClassroom] = useState("");
  const [targetAssignRole, setTargetAssignRole] = useState("student");
  const [bulkTargetClass, setBulkTargetClass] = useState("10");
  const [bulkTargetProgram, setBulkTargetProgram] = useState("PrimeOne");
  const [bulkCompletionStatus, setBulkCompletionStatus] = useState(true);

  const [isBulkSubmitting, setIsBulkSubmitting] = useState(false);

  const toggleSelectAll = () => {
    const paginatedIds = paginatedUsers.map((u) => u._id);
    const allSelected = paginatedIds.length > 0 && paginatedIds.every((id) => selectedUserIds.includes(id));
    if (allSelected) {
      setSelectedUserIds((prev) => prev.filter((id) => !paginatedIds.includes(id)));
    } else {
      setSelectedUserIds((prev) => Array.from(new Set([...prev, ...paginatedIds])));
    }
  };

  const toggleSelectUser = (id) => {
    setSelectedUserIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const fetchClassrooms = async () => {
    try {
      const data = await getAdminClassrooms();
      const list = Array.isArray(data) ? data : [];
      setClassroomsList(list);
      if (list.length > 0 && !selectedTargetClassroom) {
        setSelectedTargetClassroom(list[0]._id);
      }
    } catch (err) {
      console.error("Error loading classrooms:", err);
    }
  };

  const openBulkAssignModal = () => {
    fetchClassrooms();
    setIsBulkAssignClassroomModalOpen(true);
  };

  const confirmBulkAssignClassroom = async () => {
    if (!selectedTargetClassroom || selectedUserIds.length === 0) return;
    setIsBulkSubmitting(true);
    try {
      await assignUserToClassroom(selectedTargetClassroom, {
        userIds: selectedUserIds,
        role: targetAssignRole,
      });
      const cls = classroomsList.find((c) => c._id === selectedTargetClassroom);
      showToast("success", `Assigned ${selectedUserIds.length} users to ${cls?.name || "Classroom"}`);
      setSelectedUserIds([]);
      setIsBulkAssignClassroomModalOpen(false);
      fetchUsers();
    } catch (error) {
      showToast("error", error || "Error assigning users to classroom");
    } finally {
      setIsBulkSubmitting(false);
    }
  };

  const confirmBulkClassChange = async () => {
    if (selectedUserIds.length === 0) return;
    setIsBulkSubmitting(true);
    try {
      await Promise.all(
        selectedUserIds.map((id) => updateAdminUser(id, { class: bulkTargetClass }))
      );
      showToast("success", `Updated class to ${bulkTargetClass} for ${selectedUserIds.length} users`);
      setSelectedUserIds([]);
      setIsBulkClassModalOpen(false);
      fetchUsers();
    } catch (error) {
      showToast("error", error || "Error updating class");
    } finally {
      setIsBulkSubmitting(false);
    }
  };

  const confirmBulkProgramChange = async () => {
    if (selectedUserIds.length === 0) return;
    setIsBulkSubmitting(true);
    try {
      await Promise.all(
        selectedUserIds.map((id) => updateAdminUser(id, { programType: bulkTargetProgram }))
      );
      showToast("success", `Updated program to ${bulkTargetProgram} for ${selectedUserIds.length} users`);
      setSelectedUserIds([]);
      setIsBulkProgramModalOpen(false);
      fetchUsers();
    } catch (error) {
      showToast("error", error || "Error updating program");
    } finally {
      setIsBulkSubmitting(false);
    }
  };

  const confirmBulkCompletionChange = async () => {
    if (selectedUserIds.length === 0) return;
    setIsBulkSubmitting(true);
    try {
      await Promise.all(
        selectedUserIds.map((id) => updateAdminUser(id, { isCourseCompleted: bulkCompletionStatus }))
      );
      showToast(
        "success",
        `Marked ${selectedUserIds.length} users as ${bulkCompletionStatus ? "Course Completed" : "Course Active"}`
      );
      setSelectedUserIds([]);
      setIsBulkCompletionModalOpen(false);
      fetchUsers();
    } catch (error) {
      showToast("error", error || "Error updating course completion status");
    } finally {
      setIsBulkSubmitting(false);
    }
  };

  const confirmBulkDelete = async () => {
    if (selectedUserIds.length === 0) return;
    setIsBulkSubmitting(true);
    try {
      await Promise.all(selectedUserIds.map((id) => deleteAdminUser(id)));
      showToast("success", `Successfully deleted ${selectedUserIds.length} users`);
      setSelectedUserIds([]);
      setIsBulkDeleteModalOpen(false);
      fetchUsers();
    } catch (error) {
      showToast("error", error || "Error deleting users");
    } finally {
      setIsBulkSubmitting(false);
    }
  };

  const confirmBulkBlockAction = async () => {
    if (selectedUserIds.length === 0) return;
    setIsBulkSubmitting(true);
    try {
      const isBlocking = bulkBlockAction === "block";
      await Promise.all(
        selectedUserIds.map((id) =>
          blockAdminUser(id, {
            isBlocked: isBlocking,
            blockReason: isBlocking ? bulkBlockReason || "Bulk action by admin" : "",
          })
        )
      );
      showToast(
        "success",
        `Successfully ${isBlocking ? "blocked" : "unblocked"} ${selectedUserIds.length} users`
      );
      setSelectedUserIds([]);
      setIsBulkBlockModalOpen(false);
      fetchUsers();
    } catch (error) {
      showToast("error", error || "Error updating user statuses");
    } finally {
      setIsBulkSubmitting(false);
    }
  };

  const confirmBulkRoleChange = async () => {
    if (selectedUserIds.length === 0) return;
    setIsBulkSubmitting(true);
    try {
      await Promise.all(
        selectedUserIds.map((id) => updateAdminUser(id, { role: bulkTargetRole }))
      );
      showToast(
        "success",
        `Updated role to ${bulkTargetRole} for ${selectedUserIds.length} users`
      );
      setSelectedUserIds([]);
      setIsBulkRoleModalOpen(false);
      fetchUsers();
    } catch (error) {
      showToast("error", error || "Error updating user roles");
    } finally {
      setIsBulkSubmitting(false);
    }
  };

  const handleEdit = (user) => {
    setSelectedUser(user);
    setEditFormData({
      name: user.name,
      email: user.email,
      phoneNumber: user.phoneNumber || "",
      class: user.class || "",
      isCourseCompleted: user.isCourseCompleted || false,
    });
    setIsEditModalOpen(true);
  };

  const handleUpdateUser = async (e) => {
    e.preventDefault();

    if (
      editFormData.phoneNumber &&
      !/^\d{10}$/.test(editFormData.phoneNumber.replace(/\s+/g, ""))
    ) {
      showToast("error", "Phone number must be exactly 10 digits");
      return;
    }

    try {
      await updateAdminUser(selectedUser._id, editFormData);
      showToast("success", "User updated successfully");
      setIsEditModalOpen(false);
      fetchUsers();
    } catch (error) {
      showToast("error", error);
    }
  };

  const handleDeleteClick = (user) => {
    setSelectedUser(user);
    setIsDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    try {
      await deleteAdminUser(selectedUser._id);
      showToast("success", "User deleted successfully");
      setIsDeleteModalOpen(false);
      setSelectedUser(null);
      fetchUsers();
    } catch (error) {
      showToast("error", error);
    }
  };

  const handleBlockClick = (user) => {
    setSelectedUser(user);
    setBlockReason(user.blockReason || "");
    setIsBlockModalOpen(true);
  };

  const confirmBlockAction = async (isBlocked) => {
    try {
      await blockAdminUser(selectedUser._id, {
        isBlocked,
        reason: blockReason,
      });
      showToast(
        "success",
        `User ${isBlocked ? "blocked" : "unblocked"} successfully`,
      );
      setIsBlockModalOpen(false);
      fetchUsers();
    } catch (error) {
      showToast("error", error);
    }
  };

  // Filter Logic
  const filteredUsers = useMemo(() => {
    return users.filter((user) => {
      const matchesSearch =
        (user.name &&
          user.name.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (user.uniqueId &&
          user.uniqueId.toLowerCase().includes(searchTerm.toLowerCase()));

      const matchesRole = roleFilter === "all" || user.role === roleFilter;

      let matchesClass = true;
      if (classFilter !== "all") {
        matchesClass = user.class === classFilter;
      }

      let matchesProgram = true;
      if (programFilter !== "all") {
        const uProg = (user.programType === "NEET" || user.programType === "JEE" || user.programType === "PSC") ? "E-Zone" : user.programType;
        matchesProgram = uProg === programFilter || user.enrolledClassrooms?.some((c) => {
          const cProg = (c.programType === "NEET" || c.programType === "JEE" || c.programType === "PSC") ? "E-Zone" : c.programType;
          return cProg === programFilter;
        });
      }

      let matchesStatus = true;
      if (statusFilter === "active_student") {
        matchesStatus = user.role === "student" && !user.isBlocked && !user.isCourseCompleted;
      } else if (statusFilter === "completed_student") {
        matchesStatus = user.role === "student" && user.isCourseCompleted;
      } else if (statusFilter === "blocked") {
        matchesStatus = user.isBlocked;
      }

      return matchesSearch && matchesRole && matchesClass && matchesProgram && matchesStatus;
    }).sort((a, b) => {
      if (sortBy === "oldest") {
        return new Date(a.createdAt || 0) - new Date(b.createdAt || 0);
      }
      if (sortBy === "name_asc") {
        return (a.name || "").localeCompare(b.name || "");
      }
      if (sortBy === "name_desc") {
        return (b.name || "").localeCompare(a.name || "");
      }
      return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
    });
  }, [users, searchTerm, roleFilter, classFilter, programFilter, statusFilter, sortBy]);

  // Pagination Logic
  const paginatedUsers = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredUsers.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredUsers, currentPage, itemsPerPage]);

  const totalPages = Math.ceil(filteredUsers.length / itemsPerPage);

  const handlePageChange = (newPage) => {
    if (newPage > 0 && newPage <= totalPages) {
      setCurrentPage(newPage);
    }
  };

  const exportPDF = () => {
    const targetUsers = selectedUserIds.length > 0
      ? users.filter((u) => selectedUserIds.includes(u._id))
      : filteredUsers;

    const doc = new jsPDF();
    doc.text("User Management Report", 14, 15);

    const tableColumn = ["User ID", "Name", "Email", "Role", "Status", "Program", "Class", "Joined"];
    const tableRows = [];

    targetUsers.forEach((user) => {
      const status = user.isBlocked ? "Blocked" : user.isCourseCompleted ? "Completed" : "Active";
      const joined = new Date(user.createdAt).toLocaleDateString();
      const uProg = (user.programType === "NEET" || user.programType === "JEE" || user.programType === "PSC") ? "E-Zone" : user.programType || "N/A";

      const userData = [
        user.uniqueId || "N/A",
        user.name || "Unknown",
        user.email || "",
        user.role,
        status,
        uProg,
        user.class || "N/A",
        joined
      ];
      tableRows.push(userData);
    });

    autoTable(doc, {
      head: [tableColumn],
      body: tableRows,
      startY: 20,
      styles: { fontSize: 8 },
    });

    doc.save(selectedUserIds.length > 0 ? `selected_users_${selectedUserIds.length}.pdf` : "users_report.pdf");
  };

  const exportCSV = () => {
    const targetUsers = selectedUserIds.length > 0
      ? users.filter((u) => selectedUserIds.includes(u._id))
      : filteredUsers;

    const tableData = targetUsers.map((user) => {
      const status = user.isBlocked ? "Blocked" : user.isCourseCompleted ? "Completed" : "Active";
      const uProg = (user.programType === "NEET" || user.programType === "JEE" || user.programType === "PSC") ? "E-Zone" : user.programType || "N/A";
      return {
        "User ID": user.uniqueId || "N/A",
        "Name": user.name || "Unknown",
        "Email": user.email || "",
        "Role": user.role,
        "Status": status,
        "Program": uProg,
        "Class": user.class || "N/A",
        "Joined": new Date(user.createdAt).toLocaleDateString()
      };
    });

    const ws = XLSX.utils.json_to_sheet(tableData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Users");
    XLSX.writeFile(wb, selectedUserIds.length > 0 ? `selected_users_${selectedUserIds.length}.csv` : "users_report.csv");
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-7xl mx-auto p-4 md:p-8 pb-24">
      {/* Modal Components */}
      {isEditModalOpen && selectedUser && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4 overflow-y-auto"
          onClick={() => setIsEditModalOpen(false)}
        >
          <div
            className="bg-white rounded-3xl p-6 md:p-7 w-full max-w-lg shadow-2xl border border-slate-100 animate-in zoom-in-95 duration-200 my-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-start gap-3 pb-4 mb-5 border-b border-slate-100">
              <div>
                <div className="flex items-center gap-2.5 flex-wrap">
                  <h2 className="text-xl font-bold text-slate-800">Edit User</h2>
                  {selectedUser.uniqueId && (
                    <span className="font-mono text-[11px] font-bold text-cyan-700 bg-cyan-50 px-2 py-0.5 rounded-md border border-cyan-100">
                      {selectedUser.uniqueId}
                    </span>
                  )}
                  <span className="text-[11px] font-bold capitalize px-2 py-0.5 rounded-md bg-slate-100 text-slate-600">
                    {selectedUser.role}
                  </span>
                </div>
                <p className="text-xs text-slate-400 font-medium mt-1">
                  Update account details and academic status.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsEditModalOpen(false)}
                className="p-2 hover:bg-slate-100 rounded-xl transition-colors"
              >
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>

            <form onSubmit={handleUpdateUser} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                  Full Name
                </label>
                <input
                  type="text"
                  value={editFormData.name}
                  onChange={(e) =>
                    setEditFormData({ ...editFormData, name: e.target.value })
                  }
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-cyan-500 text-sm font-medium text-slate-800"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                  Email Address
                </label>
                <input
                  type="email"
                  value={editFormData.email}
                  onChange={(e) =>
                    setEditFormData({ ...editFormData, email: e.target.value })
                  }
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-cyan-500 text-sm font-medium text-slate-800"
                  required
                />
              </div>

              <div className={`grid grid-cols-1 ${selectedUser?.role === "student" ? "sm:grid-cols-2" : ""} gap-4`}>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                    Phone Number
                  </label>
                  <input
                    type="text"
                    maxLength={10}
                    title="10-digit phone number"
                    placeholder="10-digit mobile"
                    value={editFormData.phoneNumber}
                    onChange={(e) => {
                      const numericValue = e.target.value
                        .replace(/\D/g, "")
                        .slice(0, 10);
                      setEditFormData({
                        ...editFormData,
                        phoneNumber: numericValue,
                      });
                    }}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-cyan-500 text-sm font-medium text-slate-800"
                  />
                </div>

                {selectedUser?.role === "student" && (
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                      Class
                    </label>
                    <CustomSelect
                      value={editFormData.class}
                      onChange={(val) =>
                        setEditFormData({
                          ...editFormData,
                          class: val,
                        })
                      }
                      options={["1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "+1", "+2"].map((c) => ({
                        value: c,
                        label: `Class ${c}`,
                      }))}
                      icon={GraduationCap}
                      className="w-full"
                    />
                  </div>
                )}
              </div>

              {selectedUser?.role === "student" && (
                <label
                  htmlFor="editIsCourseCompleted"
                  className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer select-none hover:bg-slate-100/70 transition-colors"
                >
                  <input
                    type="checkbox"
                    id="editIsCourseCompleted"
                    checked={editFormData.isCourseCompleted}
                    onChange={(e) =>
                      setEditFormData({
                        ...editFormData,
                        isCourseCompleted: e.target.checked,
                      })
                    }
                    className="w-4 h-4 text-cyan-600 border-slate-300 rounded focus:ring-cyan-500 cursor-pointer"
                  />
                  <div>
                    <span className="text-sm font-bold text-slate-700 block">
                      Course Completed
                    </span>
                    <span className="text-[11px] text-slate-400">
                      Mark this student as having finished their course
                    </span>
                  </div>
                </label>
              )}

              <div className="flex gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="flex-1 py-2.5 border border-slate-200 text-slate-600 rounded-xl font-bold text-sm hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-[#1F5A96] text-white rounded-xl font-bold text-sm hover:bg-[#164677] shadow-sm transition-colors"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {isDeleteModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl p-8 w-full max-w-md shadow-2xl animate-in zoom-in-95 duration-200 text-center">
            <div className="w-16 h-16 bg-rose-50 text-rose-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-8 h-8" />
            </div>
            <h2 className="text-xl font-bold text-slate-800">
              Confirm Deletion
            </h2>
            <p className="text-slate-500 mt-2">
              Are you sure you want to delete{" "}
              <span className="font-bold text-slate-700">
                {selectedUser.name}
              </span>
              ? This action cannot be undone.
            </p>
            <div className="flex gap-3 mt-8">
              <button
                onClick={() => setIsDeleteModalOpen(false)}
                className="flex-1 py-3 border border-slate-200 text-slate-600 rounded-xl font-medium hover:bg-slate-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
                className="flex-1 py-3 bg-rose-600 text-white rounded-xl font-medium hover:bg-rose-700 shadow-lg shadow-rose-200 transition-colors"
              >
                Delete User
              </button>
            </div>
          </div>
        </div>
      )}

      {isBlockModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl p-6 w-full max-w-lg shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-slate-800">
                {selectedUser.isBlocked ? "Unblock User" : "Block User"}
              </h2>
              <button
                onClick={() => setIsBlockModalOpen(false)}
                className="p-2 hover:bg-slate-100 rounded-full transition-colors"
              >
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>
            {!selectedUser.isBlocked ? (
              <div className="space-y-4">
                <p className="text-sm text-slate-500">
                  Provide a reason for blocking{" "}
                  <span className="font-bold">{selectedUser.name}</span>. They
                  won't be able to log in until unblocked.
                </p>
                <textarea
                  value={blockReason}
                  onChange={(e) => setBlockReason(e.target.value)}
                  placeholder="Enter reason for blocking..."
                  className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-rose-500 min-h-[120px]"
                />
                <div className="flex gap-3 pt-4">
                  <button
                    onClick={() => setIsBlockModalOpen(false)}
                    className="flex-1 py-2.5 border border-slate-200 text-slate-600 rounded-xl font-medium hover:bg-slate-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => confirmBlockAction(true)}
                    className="flex-1 py-2.5 bg-rose-600 text-white rounded-xl font-medium hover:bg-rose-700 transition-colors"
                  >
                    Confirm Block
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-4 text-center">
                <div className="p-4 bg-amber-50 border border-amber-100 rounded-xl text-left">
                  <p className="text-xs font-bold text-amber-700 uppercase tracking-wider mb-1">
                    Current Block Reason
                  </p>
                  <p className="text-slate-700 text-sm italic">
                    "{selectedUser.blockReason || "No reason provided"}"
                  </p>
                </div>
                <p className="text-sm text-slate-500 mt-4">
                  Are you sure you want to unblock{" "}
                  <span className="font-bold">{selectedUser.name}</span>?
                </p>
                <div className="flex gap-3 pt-4">
                  <button
                    onClick={() => setIsBlockModalOpen(false)}
                    className="flex-1 py-2.5 border border-slate-200 text-slate-600 rounded-xl font-medium hover:bg-slate-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => confirmBlockAction(false)}
                    className="flex-1 py-2.5 bg-[#1F5A96] text-white rounded-xl font-medium hover:bg-[#164677] transition-colors"
                  >
                    Confirm Unblock
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Bulk Action: Assign Classroom Custom Modal */}
      {isBulkAssignClassroomModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl p-6 w-full max-w-lg shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center mb-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-indigo-50 text-indigo-600 rounded-xl">
                  <BookOpen className="w-5 h-5" />
                </div>
                <h2 className="text-xl font-bold text-slate-800">
                  Assign to Classroom ({selectedUserIds.length} Users)
                </h2>
              </div>
              <button
                onClick={() => setIsBulkAssignClassroomModalOpen(false)}
                className="p-2 hover:bg-slate-100 rounded-full transition-colors"
              >
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>
            <div className="space-y-4">
              <p className="text-sm text-slate-500">
                Select a target classroom to bulk enroll <span className="font-bold text-slate-700">{selectedUserIds.length} users</span>:
              </p>

              {/* Custom Classroom Cards List */}
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                  Select Classroom
                </label>
                <div className="max-h-56 overflow-y-auto space-y-2 pr-1">
                  {classroomsList.length === 0 ? (
                    <div className="p-4 bg-slate-50 rounded-2xl text-center text-slate-400 text-sm">
                      No classrooms available
                    </div>
                  ) : (
                    classroomsList.map((cls) => {
                      const isSelected = selectedTargetClassroom === cls._id;
                      return (
                        <div
                          key={cls._id}
                          onClick={() => setSelectedTargetClassroom(cls._id)}
                          className={`p-3.5 rounded-2xl border cursor-pointer transition-all flex items-center justify-between ${isSelected
                            ? "bg-indigo-50/80 border-indigo-500 shadow-sm"
                            : "bg-slate-50/70 border-slate-200/80 hover:bg-slate-100/60"
                            }`}
                        >
                          <div className="flex items-center gap-3">
                            <div className={`w-8 h-8 rounded-xl flex items-center justify-center font-bold text-xs ${isSelected ? 'bg-[#1F5A96] text-white' : 'bg-slate-200 text-slate-600'}`}>
                              <BookOpen className="w-4 h-4" />
                            </div>
                            <div>
                              <p className="font-bold text-slate-800 text-sm">{cls.name}</p>
                              <p className="text-[11px] text-slate-500">{cls.className ? `Class ${cls.className}` : ''} {cls.board ? `• ${cls.board}` : ''}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="px-2 py-0.5 text-[10px] font-bold rounded bg-slate-200/60 text-slate-600">
                              {cls.programType || "General"}
                            </span>
                            {isSelected && (
                              <div className="w-5 h-5 rounded-full bg-[#1F5A96] text-white flex items-center justify-center">
                                <Check className="w-3.5 h-3.5" />
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                  Assign Role As
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <div
                    onClick={() => setTargetAssignRole("student")}
                    className={`p-3 rounded-2xl border cursor-pointer transition-all flex items-center justify-between ${targetAssignRole === "student"
                      ? "bg-cyan-50 border-cyan-500 text-cyan-900 font-bold"
                      : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
                      }`}
                  >
                    <span className="text-xs font-bold">Student</span>
                    {targetAssignRole === "student" && <Check className="w-4 h-4 text-cyan-600" />}
                  </div>
                  <div
                    onClick={() => setTargetAssignRole("teacher")}
                    className={`p-3 rounded-2xl border cursor-pointer transition-all flex items-center justify-between ${targetAssignRole === "teacher"
                      ? "bg-emerald-50 border-emerald-500 text-emerald-900 font-bold"
                      : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
                      }`}
                  >
                    <span className="text-xs font-bold">Teacher</span>
                    {targetAssignRole === "teacher" && <Check className="w-4 h-4 text-emerald-600" />}
                  </div>
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  disabled={isBulkSubmitting}
                  onClick={() => setIsBulkAssignClassroomModalOpen(false)}
                  className="flex-1 py-2.5 border border-slate-200 text-slate-600 rounded-xl font-medium hover:bg-slate-50 transition-colors disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  disabled={isBulkSubmitting || !selectedTargetClassroom}
                  onClick={confirmBulkAssignClassroom}
                  className="flex-1 py-2.5 bg-[#1F5A96] text-white rounded-xl font-medium hover:bg-[#164677] transition-colors flex items-center justify-center gap-2 disabled:opacity-50 shadow-sm"
                >
                  {isBulkSubmitting ? (
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    "Assign All to Classroom"
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Bulk Action: Change Class Custom Modal */}
      {isBulkClassModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl p-6 w-full max-w-lg shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-slate-800">
                Update Class ({selectedUserIds.length} Users)
              </h2>
              <button
                onClick={() => setIsBulkClassModalOpen(false)}
                className="p-2 hover:bg-slate-100 rounded-full transition-colors"
              >
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>
            <div className="space-y-4">
              <p className="text-sm text-slate-500">
                Select target class/grade for <span className="font-bold text-slate-700">{selectedUserIds.length} users</span>:
              </p>

              {/* Custom Grid Selector */}
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                  Target Class
                </label>
                <div className="grid grid-cols-5 gap-2">
                  {["1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "+1", "+2", "NEET", "JEE", "PSC"].map((c) => {
                    const isSelected = bulkTargetClass === c;
                    return (
                      <button
                        type="button"
                        key={c}
                        onClick={() => setBulkTargetClass(c)}
                        className={`py-2.5 px-2 rounded-xl text-xs font-bold transition-all border ${isSelected
                          ? "bg-[#1F5A96] text-white border-cyan-600 shadow-md shadow-cyan-200 scale-[1.02]"
                          : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                          }`}
                      >
                        {["NEET", "JEE", "PSC"].includes(c) ? c : `Class ${c}`}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  disabled={isBulkSubmitting}
                  onClick={() => setIsBulkClassModalOpen(false)}
                  className="flex-1 py-2.5 border border-slate-200 text-slate-600 rounded-xl font-medium hover:bg-slate-50 transition-colors disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  disabled={isBulkSubmitting}
                  onClick={confirmBulkClassChange}
                  className="flex-1 py-2.5 bg-[#1F5A96] text-white rounded-xl font-medium hover:bg-[#164677] transition-colors flex items-center justify-center gap-2 disabled:opacity-50 shadow-sm"
                >
                  {isBulkSubmitting ? (
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    "Apply Class Update"
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Bulk Action: Change Program Custom Modal */}
      {isBulkProgramModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl p-6 w-full max-w-lg shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-slate-800">
                Update Program ({selectedUserIds.length} Users)
              </h2>
              <button
                onClick={() => setIsBulkProgramModalOpen(false)}
                className="p-2 hover:bg-slate-100 rounded-full transition-colors"
              >
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>
            <div className="space-y-4">
              <p className="text-sm text-slate-500">
                Select target program for <span className="font-bold text-slate-700">{selectedUserIds.length} users</span>:
              </p>

              {/* Custom Program Option Cards */}
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                  Target Program
                </label>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { id: "PrimeOne", name: "PrimeOne", desc: "Foundation & Core" },
                    { id: "Cluster", name: "Cluster", desc: "Batch & Groups" },
                    { id: "PlanB", name: "PlanB", desc: "Special Learning" },
                    { id: "E-Zone", name: "E-Zone", desc: "Entrance Exams" },
                  ].map((prog) => {
                    const isSelected = bulkTargetProgram === prog.id;
                    return (
                      <div
                        key={prog.id}
                        onClick={() => setBulkTargetProgram(prog.id)}
                        className={`p-4 rounded-2xl border cursor-pointer transition-all ${isSelected
                          ? "bg-slate-900 text-white border-slate-900 shadow-lg scale-[1.02]"
                          : "bg-slate-50 text-slate-800 border-slate-200 hover:bg-slate-100"
                          }`}
                      >
                        <div className="flex justify-between items-center mb-1">
                          <span className={`text-xs font-black uppercase tracking-wider ${isSelected ? 'text-cyan-400' : 'text-slate-700'}`}>
                            {prog.name}
                          </span>
                          {isSelected && <Check className="w-4 h-4 text-cyan-400" />}
                        </div>
                        <p className={`text-[11px] ${isSelected ? 'text-slate-300' : 'text-slate-500'}`}>{prog.desc}</p>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  disabled={isBulkSubmitting}
                  onClick={() => setIsBulkProgramModalOpen(false)}
                  className="flex-1 py-2.5 border border-slate-200 text-slate-600 rounded-xl font-medium hover:bg-slate-50 transition-colors disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  disabled={isBulkSubmitting}
                  onClick={confirmBulkProgramChange}
                  className="flex-1 py-2.5 bg-violet-600 text-white rounded-xl font-medium hover:bg-violet-700 transition-colors flex items-center justify-center gap-2 disabled:opacity-50 shadow-sm"
                >
                  {isBulkSubmitting ? (
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    "Apply Program Update"
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Bulk Action: Course Completion Custom Modal */}
      {isBulkCompletionModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl p-6 w-full max-w-lg shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-slate-800">
                Course Completion Status ({selectedUserIds.length} Users)
              </h2>
              <button
                onClick={() => setIsBulkCompletionModalOpen(false)}
                className="p-2 hover:bg-slate-100 rounded-full transition-colors"
              >
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>
            <div className="space-y-4">
              <p className="text-sm text-slate-500">
                Set completion status for <span className="font-bold text-slate-700">{selectedUserIds.length} users</span>:
              </p>

              <div className="grid grid-cols-2 gap-3">
                <div
                  onClick={() => setBulkCompletionStatus(true)}
                  className={`p-4 rounded-2xl border cursor-pointer transition-all text-center ${bulkCompletionStatus === true
                    ? "bg-[#1F5A96] text-white border-emerald-600 shadow-lg shadow-emerald-200 scale-[1.02]"
                    : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                    }`}
                >
                  <CheckCircle2 className="w-6 h-6 mx-auto mb-1.5" />
                  <p className="font-bold text-sm">Course Completed</p>
                  <p className={`text-[10px] mt-0.5 ${bulkCompletionStatus === true ? 'text-emerald-100' : 'text-slate-400'}`}>Graduated / Finished</p>
                </div>

                <div
                  onClick={() => setBulkCompletionStatus(false)}
                  className={`p-4 rounded-2xl border cursor-pointer transition-all text-center ${bulkCompletionStatus === false
                    ? "bg-[#1F5A96] text-white border-cyan-600 shadow-lg shadow-cyan-200 scale-[1.02]"
                    : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                    }`}
                >
                  <div className="w-6 h-6 rounded-full border-2 border-current mx-auto mb-1.5 flex items-center justify-center font-bold text-xs">A</div>
                  <p className="font-bold text-sm">Active Student</p>
                  <p className={`text-[10px] mt-0.5 ${bulkCompletionStatus === false ? 'text-cyan-100' : 'text-slate-400'}`}>Currently Enrolled</p>
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  disabled={isBulkSubmitting}
                  onClick={() => setIsBulkCompletionModalOpen(false)}
                  className="flex-1 py-2.5 border border-slate-200 text-slate-600 rounded-xl font-medium hover:bg-slate-50 transition-colors disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  disabled={isBulkSubmitting}
                  onClick={confirmBulkCompletionChange}
                  className="flex-1 py-2.5 bg-[#1F5A96] text-white rounded-xl font-medium hover:bg-[#164677] transition-colors flex items-center justify-center gap-2 disabled:opacity-50 shadow-sm"
                >
                  {isBulkSubmitting ? (
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    "Apply Status Change"
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Bulk Action: Delete Modal */}
      {isBulkDeleteModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl p-8 w-full max-w-md shadow-2xl animate-in zoom-in-95 duration-200 text-center">
            <div className="w-16 h-16 bg-rose-50 text-rose-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-8 h-8" />
            </div>
            <h2 className="text-xl font-bold text-slate-800">
              Bulk Delete ({selectedUserIds.length} Users)
            </h2>
            <p className="text-slate-500 mt-2">
              Are you sure you want to delete <span className="font-bold text-slate-700">{selectedUserIds.length}</span> selected users? This action cannot be undone.
            </p>
            <div className="flex gap-3 mt-8">
              <button
                disabled={isBulkSubmitting}
                onClick={() => setIsBulkDeleteModalOpen(false)}
                className="flex-1 py-3 border border-slate-200 text-slate-600 rounded-xl font-medium hover:bg-slate-50 transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                disabled={isBulkSubmitting}
                onClick={confirmBulkDelete}
                className="flex-1 py-3 bg-rose-600 text-white rounded-xl font-medium hover:bg-rose-700 shadow-lg shadow-rose-200 transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {isBulkSubmitting ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    <Trash2 className="w-4 h-4" /> Delete All
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Bulk Action: Block / Unblock Modal */}
      {isBulkBlockModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl p-6 w-full max-w-lg shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-slate-800">
                {bulkBlockAction === "block" ? `Bulk Block Users (${selectedUserIds.length})` : `Bulk Unblock Users (${selectedUserIds.length})`}
              </h2>
              <button
                onClick={() => setIsBulkBlockModalOpen(false)}
                className="p-2 hover:bg-slate-100 rounded-full transition-colors"
              >
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>
            {bulkBlockAction === "block" ? (
              <div className="space-y-4">
                <p className="text-sm text-slate-500">
                  Provide a reason for blocking <span className="font-bold text-slate-700">{selectedUserIds.length} users</span>. They will be prevented from accessing their accounts.
                </p>
                <textarea
                  value={bulkBlockReason}
                  onChange={(e) => setBulkBlockReason(e.target.value)}
                  placeholder="Enter reason for blocking..."
                  className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-rose-500 min-h-[120px]"
                />
                <div className="flex gap-3 pt-4">
                  <button
                    disabled={isBulkSubmitting}
                    onClick={() => setIsBulkBlockModalOpen(false)}
                    className="flex-1 py-2.5 border border-slate-200 text-slate-600 rounded-xl font-medium hover:bg-slate-50 transition-colors disabled:opacity-50"
                  >
                    Cancel
                  </button>
                  <button
                    disabled={isBulkSubmitting}
                    onClick={confirmBulkBlockAction}
                    className="flex-1 py-2.5 bg-rose-600 text-white rounded-xl font-medium hover:bg-rose-700 transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    {isBulkSubmitting ? (
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      "Confirm Bulk Block"
                    )}
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-4 text-center">
                <p className="text-sm text-slate-500">
                  Are you sure you want to unblock <span className="font-bold text-slate-700">{selectedUserIds.length} users</span>? They will regain full access to their accounts.
                </p>
                <div className="flex gap-3 pt-4">
                  <button
                    disabled={isBulkSubmitting}
                    onClick={() => setIsBulkBlockModalOpen(false)}
                    className="flex-1 py-2.5 border border-slate-200 text-slate-600 rounded-xl font-medium hover:bg-slate-50 transition-colors disabled:opacity-50"
                  >
                    Cancel
                  </button>
                  <button
                    disabled={isBulkSubmitting}
                    onClick={confirmBulkBlockAction}
                    className="flex-1 py-2.5 bg-[#1F5A96] text-white rounded-xl font-medium hover:bg-[#164677] transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    {isBulkSubmitting ? (
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      "Confirm Bulk Unblock"
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Bulk Action: Change Role Custom Modal */}
      {isBulkRoleModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl p-6 w-full max-w-lg shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-slate-800">
                Change Role ({selectedUserIds.length} Users)
              </h2>
              <button
                onClick={() => setIsBulkRoleModalOpen(false)}
                className="p-2 hover:bg-slate-100 rounded-full transition-colors"
              >
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>
            <div className="space-y-4">
              <p className="text-sm text-slate-500">
                Select the target role for <span className="font-bold text-slate-700">{selectedUserIds.length} users</span>:
              </p>

              {/* Custom Role Option Cards */}
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                  Target Role
                </label>
                <div className="space-y-2">
                  {[
                    { id: "student", label: "Student", desc: "Standard learning access", icon: GraduationCap },
                    { id: "teacher", label: "Teacher", desc: "Classroom instructor & evaluator", icon: UserCheck },
                    ...(userInfo.role === "superadmin"
                      ? [{ id: "admin", label: "Admin", desc: "Full administrative permissions", icon: Shield }]
                      : []),
                  ].map((role) => {
                    const isSelected = bulkTargetRole === role.id;
                    const Icon = role.icon;
                    return (
                      <div
                        key={role.id}
                        onClick={() => setBulkTargetRole(role.id)}
                        className={`p-3.5 rounded-2xl border cursor-pointer transition-all flex items-center justify-between ${isSelected
                          ? "bg-cyan-50 border-cyan-500 shadow-sm"
                          : "bg-slate-50 border-slate-200 hover:bg-slate-100"
                          }`}
                      >
                        <div className="flex items-center gap-3">
                          <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${isSelected ? 'bg-[#1F5A96] text-white' : 'bg-slate-200 text-slate-600'}`}>
                            <Icon className="w-5 h-5" />
                          </div>
                          <div>
                            <p className="font-bold text-slate-800 text-sm">{role.label}</p>
                            <p className="text-[11px] text-slate-500">{role.desc}</p>
                          </div>
                        </div>
                        {isSelected && (
                          <div className="w-5 h-5 rounded-full bg-[#1F5A96] text-white flex items-center justify-center">
                            <Check className="w-3.5 h-3.5" />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  disabled={isBulkSubmitting}
                  onClick={() => setIsBulkRoleModalOpen(false)}
                  className="flex-1 py-2.5 border border-slate-200 text-slate-600 rounded-xl font-medium hover:bg-slate-50 transition-colors disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  disabled={isBulkSubmitting}
                  onClick={confirmBulkRoleChange}
                  className="flex-1 py-2.5 bg-[#1F5A96] text-white rounded-xl font-medium hover:bg-[#164677] transition-colors flex items-center justify-center gap-2 disabled:opacity-50 shadow-sm"
                >
                  {isBulkSubmitting ? (
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    "Apply Role Change"
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-800">User Management</h1>
          <p className="text-slate-500 mt-2">
            Manage Students and Teachers in the platform.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={exportCSV}
            className="flex items-center space-x-2 bg-[#1F5A96] hover:bg-[#164677] text-white px-4 py-2.5 rounded-xl font-medium transition-colors shadow-sm"
          >
            <FileSpreadsheet className="w-5 h-5" />
            <span className="hidden sm:inline">Export CSV</span>
          </button>
          <button
            onClick={exportPDF}
            className="flex items-center space-x-2 bg-rose-600 hover:bg-rose-700 text-white px-4 py-2.5 rounded-xl font-medium transition-colors shadow-sm"
          >
            <FileText className="w-5 h-5" />
            <span className="hidden sm:inline">Export PDF</span>
          </button>
          <button
            onClick={() => navigate("/admin/users/create")}
            className="flex items-center space-x-2 bg-[#1F5A96] hover:bg-[#164677] text-white px-5 py-2.5 rounded-xl font-medium transition-colors shadow-sm"
          >
            <UserPlus className="w-5 h-5" />
            <span>Create User</span>
          </button>
        </div>
      </div>

      <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-indigo-50 text-indigo-600 rounded-xl">
              <UsersListIcon className="w-5 h-5" />
            </div>
            <h2 className="text-xl font-bold text-slate-800">All Users</h2>
          </div>
        </div>

        {/* Toast Notification */}
        {status.message && (
          <div className="fixed top-6 right-6 z-[100] animate-in slide-in-from-top-5 fade-in duration-300">
            <div
              className={`px-4 py-3 rounded-2xl shadow-xl border flex items-center space-x-3 ${status.type === "success"
                ? "bg-emerald-50 text-emerald-700 border-emerald-100 shadow-blue-100/50"
                : "bg-rose-50 text-rose-700 border-rose-100 shadow-rose-100/50"
                }`}
            >
              {status.type === "success" ? (
                <CheckCircle2 className="w-5 h-5 shrink-0" />
              ) : (
                <AlertCircle className="w-5 h-5 shrink-0" />
              )}
              <p className="text-sm font-semibold">{status.message}</p>
              <button
                onClick={() => setStatus({ type: "", message: "" })}
                className="ml-2 hover:bg-black/5 p-1 rounded-md transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Filters and Search Bar */}
        <div className="bg-slate-50/70 p-4 rounded-2xl mb-6 border border-slate-100 space-y-3">
          {/* Row 1: Search + Found Count + Clear */}
          <div className="flex items-center gap-3">
            <div className="flex-1 relative">
              <Search className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search by Name or User ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-11 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition-all outline-none shadow-sm text-sm"
              />
            </div>

            {(searchTerm ||
              roleFilter !== "all" ||
              classFilter !== "all" ||
              programFilter !== "all" ||
              statusFilter !== "all" ||
              sortBy !== "latest") && (
                <button
                  onClick={() => {
                    setSearchTerm("");
                    setRoleFilter("all");
                    setClassFilter("all");
                    setProgramFilter("all");
                    setStatusFilter("all");
                    setSortBy("latest");
                  }}
                  className="flex items-center gap-1.5 px-3 py-2.5 text-xs font-bold text-rose-600 bg-rose-50 hover:bg-rose-100 rounded-xl transition-colors border border-rose-100 whitespace-nowrap"
                  title="Clear filters"
                >
                  <X className="w-4 h-4" />
                  <span className="hidden sm:inline">Clear</span>
                </button>
              )}

            <div className="px-4 py-2.5 bg-white text-slate-600 text-sm font-bold rounded-xl border border-slate-200 shadow-sm whitespace-nowrap">
              {filteredUsers.length}{" "}
              <span className="font-normal text-slate-500">Found</span>
            </div>
          </div>

          {/* Row 2: Filter & Sort Dropdowns */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            <CustomSelect
              value={roleFilter}
              onChange={(val) => {
                setRoleFilter(val);
                if (val === "teacher") setClassFilter("all");
              }}
              options={[
                { value: "all", label: "All Roles" },
                { value: "student", label: "Student" },
                { value: "teacher", label: "Teacher" },
                ...(userInfo?.role === "superadmin"
                  ? [{ value: "admin", label: "Admin" }]
                  : []),
              ]}
              icon={Filter}
              className="w-full"
            />

            <CustomSelect
              value={classFilter}
              onChange={(val) => setClassFilter(val)}
              disabled={roleFilter === "teacher"}
              options={[
                { value: "all", label: "All Classes" },
                ...["1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "+1", "+2"].map((c) => ({
                  value: c,
                  label: `Class ${c}`,
                })),
              ]}
              icon={GraduationCap}
              className="w-full"
            />

            <CustomSelect
              value={programFilter}
              onChange={(val) => setProgramFilter(val)}
              options={[
                { value: "all", label: "All Programs" },
                { value: "PrimeOne", label: "PrimeOne" },
                { value: "Cluster", label: "Cluster" },
                { value: "PlanB", label: "PlanB" },
                { value: "E-Zone", label: "E-Zone" },
              ]}
              icon={Layers}
              className="w-full"
            />

            <CustomSelect
              value={statusFilter}
              onChange={(val) => setStatusFilter(val)}
              options={[
                { value: "all", label: "All Statuses" },
                { value: "active_student", label: "Active Students" },
                { value: "completed_student", label: "Completed Students" },
                { value: "blocked", label: "Blocked Users" },
              ]}
              icon={Filter}
              className="w-full"
            />

            <CustomSelect
              value={sortBy}
              onChange={(val) => setSortBy(val)}
              options={[
                { value: "latest", label: "Latest Created" },
                { value: "oldest", label: "First Created" },
                { value: "name_asc", label: "Name (A → Z)" },
                { value: "name_desc", label: "Name (Z → A)" },
              ]}
              icon={Filter}
              className="w-full"
            />
          </div>
        </div>

        {loading ? (
          <LottieLoader size="md" className="py-16" />
        ) : filteredUsers.length === 0 ? (
          <div className="text-center py-16 bg-slate-50 rounded-2xl border border-slate-100 border-dashed">
            <Search className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h3 className="text-slate-500 font-medium">
              No users match your filters
            </h3>
            <button
              onClick={() => {
                setSearchTerm("");
                setRoleFilter("all");
                setClassFilter("all");
              }}
              className="mt-4 text-cyan-600 hover:text-cyan-700 font-medium text-sm transition-colors"
            >
              Clear all filters
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-slate-100">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100">
                  <th className="py-3.5 px-4 w-10 text-center">
                    <input
                      type="checkbox"
                      checked={
                        paginatedUsers.length > 0 &&
                        paginatedUsers.every((u) => selectedUserIds.includes(u._id))
                      }
                      onChange={toggleSelectAll}
                      className="w-4 h-4 rounded text-cyan-600 border-slate-300 focus:ring-cyan-500 cursor-pointer"
                    />
                  </th>
                  <th className="py-3.5 px-4 text-xs font-bold text-slate-500 uppercase tracking-wider">
                    User
                  </th>
                  <th className="py-3.5 px-4 text-xs font-bold text-slate-500 uppercase tracking-wider">
                    Role & Academic
                  </th>
                  <th className="py-3.5 px-4 text-xs font-bold text-slate-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="py-3.5 px-4 text-xs font-bold text-slate-500 uppercase tracking-wider">
                    Activity
                  </th>
                  <th className="py-3.5 px-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {paginatedUsers.map((user) => {
                  const isSelected = selectedUserIds.includes(user._id);
                  const colorMap = {
                    PrimeOne: "bg-violet-50 text-violet-700 border-violet-100",
                    Cluster: "bg-blue-50 text-blue-700 border-blue-100",
                    PlanB: "bg-amber-50 text-amber-700 border-amber-100",
                    "E-Zone": "bg-emerald-50 text-emerald-700 border-emerald-100",
                    "Deep Roots": "bg-teal-50 text-teal-700 border-teal-100",
                    NEET: "bg-emerald-50 text-emerald-700 border-emerald-100",
                    JEE: "bg-cyan-50 text-cyan-700 border-cyan-100",
                    PSC: "bg-rose-50 text-rose-700 border-rose-100",
                  };

                  return (
                    <tr
                      key={user._id}
                      className={`hover:bg-slate-50/80 transition-colors group ${isSelected ? "bg-cyan-50/30" : ""
                        }`}
                    >
                      <td className="py-4 px-4 text-center">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => toggleSelectUser(user._id)}
                          className="w-4 h-4 rounded text-cyan-600 border-slate-300 focus:ring-cyan-500 cursor-pointer"
                        />
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-cyan-500 to-blue-500 flex items-center justify-center text-white font-bold text-sm shadow-sm shrink-0">
                            {user.name ? user.name.charAt(0).toUpperCase() : "U"}
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="font-bold text-slate-800 text-sm">
                                {user.name || "Unknown User"}
                              </span>
                              <span className="font-mono text-[10px] font-bold text-cyan-700 bg-cyan-50 px-2 py-0.5 rounded-md border border-cyan-100">
                                {user.uniqueId || "N/A"}
                              </span>
                            </div>
                            <div className="text-xs text-slate-400 truncate max-w-[240px]">
                              {user.email}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex items-center flex-wrap gap-1.5">
                          <span
                            className={`px-2.5 py-0.5 text-xs font-semibold rounded-md border ${user.role === "student"
                              ? "bg-blue-50 text-blue-700 border-blue-100"
                              : "bg-emerald-50 text-emerald-700 border-emerald-100"
                              }`}
                          >
                            {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
                          </span>

                          {user.programType ? (
                            <span
                              className={`px-2 py-0.5 text-[10px] font-black rounded border uppercase tracking-tight ${colorMap[user.programType] || "bg-slate-100 text-slate-700 border-slate-200"}`}
                            >
                              {user.programType === "NEET" ||
                                user.programType === "JEE" ||
                                user.programType === "PSC"
                                ? "E-Zone"
                                : user.programType}
                            </span>
                          ) : user.enrolledClassrooms?.length > 0 ? (
                            [
                              ...new Set(
                                user.enrolledClassrooms.map((c) => c.programType),
                              ),
                            ]
                              .filter(Boolean)
                              .map((prog) => (
                                <span
                                  key={prog}
                                  className={`px-2 py-0.5 text-[10px] font-black rounded border uppercase tracking-tight ${colorMap[prog] || "bg-slate-100 text-slate-700 border-slate-200"}`}
                                >
                                  {prog}
                                </span>
                              ))
                          ) : null}

                          {user.class ? (
                            <span className="text-[10px] font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded border border-slate-200 whitespace-nowrap">
                              {["NEET", "JEE", "PSC"].includes(
                                user.class?.toUpperCase?.(),
                              )
                                ? user.class
                                : `Class ${user.class}`}
                            </span>
                          ) : user.enrolledClassrooms?.length > 0 ? (
                            [
                              ...new Set(
                                user.enrolledClassrooms.map((c) => {
                                  if (!c.className || c.className === "N/A") {
                                    return c.subjects?.[0] || null;
                                  }
                                  return c.className;
                                }),
                              ),
                            ]
                              .filter(Boolean)
                              .map((cls) => (
                                <span
                                  key={cls}
                                  className="text-[10px] font-bold text-slate-600 bg-slate-100 px-2 py-0.5 rounded border border-slate-200 whitespace-nowrap"
                                >
                                  {cls}
                                </span>
                              ))
                          ) : null}
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        {user.isBlocked ? (
                          <span className="px-2.5 py-1 text-[10px] font-bold bg-rose-50 text-rose-600 border border-rose-100 rounded-full flex items-center gap-1 w-fit">
                            <Ban className="w-3 h-3" /> Blocked
                          </span>
                        ) : user.isCourseCompleted ? (
                          <span className="px-2.5 py-1 text-[10px] font-bold bg-indigo-50 text-indigo-600 border border-indigo-100 rounded-full flex items-center gap-1 w-fit">
                            <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full" />{" "}
                            Completed
                          </span>
                        ) : (
                          <span className="px-2.5 py-1 text-[10px] font-bold bg-emerald-50 text-emerald-600 border border-emerald-100 rounded-full flex items-center gap-1 w-fit">
                            <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full" />{" "}
                            Active
                          </span>
                        )}
                      </td>
                      <td className="py-4 px-4 text-xs text-slate-500 whitespace-nowrap">
                        <div className="font-semibold text-slate-700">
                          Joined {new Date(user.createdAt).toLocaleDateString()}
                        </div>
                        <div className="text-[11px] text-slate-400 mt-0.5">
                          Last: {formatLastLogin(user.lastLoginAt)}
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex items-center justify-end space-x-2">
                          <button
                            onClick={() => handleEdit(user)}
                            className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 focus:text-blue-600 focus:bg-blue-50 rounded-xl transition-colors border border-transparent hover:border-blue-100"
                            title="Edit User"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleBlockClick(user)}
                            className={`p-2 rounded-xl transition-colors border border-transparent ${user.isBlocked
                              ? "text-rose-600 bg-rose-50 border-rose-100 hover:bg-rose-100"
                              : "text-slate-400 hover:text-rose-600 hover:bg-rose-50 focus:text-rose-600 focus:bg-rose-50 hover:border-rose-100"
                              }`}
                            title={user.isBlocked ? "Unblock User" : "Block User"}
                          >
                            <Ban className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteClick(user)}
                            className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 focus:text-rose-600 focus:bg-rose-50 rounded-xl transition-colors border border-transparent hover:border-rose-100"
                            title="Delete User"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            {/* Pagination Controls */}
            <div className="flex flex-col sm:flex-row items-center justify-between px-6 py-4 bg-slate-50 border-t border-slate-100 gap-3">
              <div className="flex items-center gap-3 flex-wrap">
                <p className="text-sm text-slate-500">
                  Showing <span className="font-semibold text-slate-700">{filteredUsers.length === 0 ? 0 : (currentPage - 1) * itemsPerPage + 1}</span>–<span className="font-semibold text-slate-700">{Math.min(currentPage * itemsPerPage, filteredUsers.length)}</span> of <span className="font-semibold text-slate-700">{filteredUsers.length}</span> users
                </p>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-400 font-medium">Rows per page:</span>
                  <CustomSelect
                    value={itemsPerPage}
                    onChange={(val) => {
                      setItemsPerPage(Number(val));
                      setCurrentPage(1);
                    }}
                    options={[10, 25, 50, 100].map((n) => ({
                      value: n,
                      label: `${n}`,
                    }))}
                    className="w-20"
                  />
                </div>
              </div>
              {totalPages > 1 && (
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="p-1.5 rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <div className="flex items-center gap-1">
                    {[...Array(Math.min(5, totalPages))].map((_, idx) => {
                      let pageNum = idx + 1;
                      if (totalPages > 5) {
                        if (currentPage > 3) pageNum = currentPage - 3 + idx + 1;
                        if (currentPage + 2 > totalPages) pageNum = totalPages - 5 + idx + 1;
                      }
                      return (
                        <button
                          key={pageNum}
                          onClick={() => handlePageChange(pageNum)}
                          className={`w-8 h-8 rounded-lg text-sm font-medium transition-colors ${currentPage === pageNum
                            ? "bg-[#1F5A96] text-white shadow-sm"
                            : "border border-slate-200 text-slate-600 hover:bg-slate-100"
                            }`}
                        >
                          {pageNum}
                        </button>
                      );
                    })}
                  </div>
                  <button
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    className="p-1.5 rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Floating Ultra-Minimal Bulk Action Bar */}
      {selectedUserIds.length > 0 && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 bg-slate-900/90 text-white shadow-2xl backdrop-blur-xl px-4 py-2 rounded-full border border-slate-800 flex items-center gap-3 animate-in slide-in-from-bottom-5 duration-300">
          <div className="flex items-center gap-2 pr-3 border-r border-slate-800 shrink-0">
            <span className="w-6 h-6 rounded-full bg-cyan-500 text-white text-xs font-bold flex items-center justify-center">
              {selectedUserIds.length}
            </span>
            <span className="text-xs font-semibold hidden sm:inline">Selected</span>
            <button
              onClick={() => setSelectedUserIds([])}
              className="p-1 text-slate-400 hover:text-white transition-colors"
              title="Clear selection"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex items-center gap-2 relative">
            <button
              onClick={openBulkAssignModal}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-[#1F5A96] hover:bg-indigo-500 text-xs font-semibold rounded-full transition-colors shadow-sm"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Assign</span>
            </button>

            {/* Actions Menu Dropdown */}
            <div className="relative">
              <button
                onClick={() => setIsBulkActionsMenuOpen(!isBulkActionsMenuOpen)}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-xs font-semibold rounded-full transition-colors border border-slate-700/60"
              >
                <SlidersHorizontal className="w-3.5 h-3.5 text-cyan-400" />
                <span>Actions</span>
                <ChevronDown className="w-3 h-3 text-slate-400" />
              </button>

              {isBulkActionsMenuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setIsBulkActionsMenuOpen(false)}
                  />
                  <div className="absolute bottom-full mb-2 right-0 z-50 w-48 bg-white text-slate-800 rounded-2xl shadow-2xl border border-slate-100 py-1.5 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
                    <button
                      onClick={() => {
                        setIsBulkClassModalOpen(true);
                        setIsBulkActionsMenuOpen(false);
                      }}
                      className="w-full px-4 py-2.5 text-left text-xs font-semibold hover:bg-slate-50 flex items-center gap-2.5 transition-colors text-slate-700"
                    >
                      <GraduationCap className="w-4 h-4 text-blue-500" />
                      <span>Change Class</span>
                    </button>
                    <button
                      onClick={() => {
                        setIsBulkProgramModalOpen(true);
                        setIsBulkActionsMenuOpen(false);
                      }}
                      className="w-full px-4 py-2.5 text-left text-xs font-semibold hover:bg-slate-50 flex items-center gap-2.5 transition-colors text-slate-700"
                    >
                      <Layers className="w-4 h-4 text-violet-500" />
                      <span>Change Program</span>
                    </button>
                    <button
                      onClick={() => {
                        setIsBulkRoleModalOpen(true);
                        setIsBulkActionsMenuOpen(false);
                      }}
                      className="w-full px-4 py-2.5 text-left text-xs font-semibold hover:bg-slate-50 flex items-center gap-2.5 transition-colors text-slate-700"
                    >
                      <Shield className="w-4 h-4 text-cyan-500" />
                      <span>Change Role</span>
                    </button>
                    <button
                      onClick={() => {
                        setIsBulkCompletionModalOpen(true);
                        setIsBulkActionsMenuOpen(false);
                      }}
                      className="w-full px-4 py-2.5 text-left text-xs font-semibold hover:bg-slate-50 flex items-center gap-2.5 transition-colors border-t border-slate-100 text-slate-700"
                    >
                      <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                      <span>Course Completion</span>
                    </button>
                    <button
                      onClick={() => {
                        setBulkBlockAction("block");
                        setIsBulkBlockModalOpen(true);
                        setIsBulkActionsMenuOpen(false);
                      }}
                      className="w-full px-4 py-2.5 text-left text-xs font-semibold hover:bg-slate-50 flex items-center gap-2.5 transition-colors border-t border-slate-100 text-slate-700"
                    >
                      <Ban className="w-4 h-4 text-rose-500" />
                      <span>Block Users</span>
                    </button>
                    <button
                      onClick={() => {
                        setBulkBlockAction("unblock");
                        setIsBulkBlockModalOpen(true);
                        setIsBulkActionsMenuOpen(false);
                      }}
                      className="w-full px-4 py-2.5 text-left text-xs font-semibold hover:bg-slate-50 flex items-center gap-2.5 transition-colors text-slate-700"
                    >
                      <UserCheck className="w-4 h-4 text-emerald-500" />
                      <span>Unblock Users</span>
                    </button>
                  </div>
                </>
              )}
            </div>

            <button
              onClick={() => setIsBulkDeleteModalOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-rose-600/20 hover:bg-rose-600/30 text-rose-300 text-xs font-semibold rounded-full transition-colors border border-rose-500/30"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

const UsersListIcon = ({ className }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
    <circle cx="9" cy="7" r="4" />
    <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
  </svg>
);

export default UserManagement;
