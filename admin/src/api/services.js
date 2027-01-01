import apiClient from "./apiClient";

// Exam Services
export const getExams = () => apiClient("/exams");
export const getExamsByClassroom = (subject, classLevel, examType = "") =>
  apiClient(
    `/exams?subject=${subject}&classLevel=${classLevel}${examType ? `&examType=${examType}` : ""}`,
  );
export const getExamsBySpecificClassroom = (classroomId) =>
  apiClient(`/exams?classroomId=${classroomId}`);
export const getQuestions = (examId) => apiClient(`/exams/${examId}/questions?includeDrafts=true`);
export const submitExamResult = (examId, resultData) =>
  apiClient(`/exams/${examId}/submit`, { body: resultData });
export const createBulkExam = (examData) =>
  apiClient("/exams/bulk", { body: examData });
export const updateBulkExam = (examId, examData) =>
  apiClient(`/exams/${examId}`, { method: "PUT", body: examData });
export const transferExam = (examId, transferData) =>
  apiClient(`/exams/${examId}/transfer`, { method: "POST", body: transferData });
export const getExamDetails = (examId) => apiClient(`/exams/${examId}`);
export const getMyResults = () => apiClient("/exams/my-results");
export const resetStudentResult = (examId, studentId) =>
  apiClient(`/exams/${examId}/results/${studentId}`, { method: "DELETE" });
export const deleteExam = (examId) =>
  apiClient(`/exams/${examId}`, { method: "DELETE" });

export const saveDraftQuestion = (questionData) =>
  apiClient(`/exams/questions/draft`, { method: "POST", body: questionData });

export const getDraftQuestions = (params) => {
  const query = new URLSearchParams(params).toString();
  return apiClient(`/exams/questions/drafts?${query}`);
};

export const updateQuestion = (questionId, questionData) =>
  apiClient(`/exams/questions/${questionId}`, {
    method: "PUT",
    body: questionData,
  });

export const publishQuestion = (questionId) =>
  apiClient(`/exams/questions/${questionId}/publish`, { method: "POST" });
export const deleteQuestion = (questionId) =>
  apiClient(`/exams/questions/${questionId}`, { method: "DELETE" });

// Report Services
export const getOverallStats = () => apiClient("/reports/overall");
export const getClassroomReports = () => apiClient("/reports/classrooms");
export const getSubjectStats = () => apiClient("/reports/subjects");
export const getStudentsListForReports = () =>
  apiClient("/reports/students-list");
export const getTeachersListForReports = () =>
  apiClient("/reports/teachers-list");
export const getAdminsListForReports = () => apiClient("/reports/admins-list");

export const getStudentReport = (studentId) =>
  apiClient(`/reports/student/${studentId}`);
export const getTeacherReport = (teacherId) =>
  apiClient(`/reports/teacher/${teacherId}`);
export const getAdminReport = (adminId) =>
  apiClient(`/reports/admin/${adminId}`);

// Material Services
export const getMaterials = () => apiClient("/materials");
export const getMaterialById = (id) => apiClient(`/materials/${id}`);
export const uploadMaterial = (materialData) =>
  apiClient("/materials", { body: materialData });

// Auth Services
export const getProfile = () => apiClient("/auth/profile");
export const updateProfile = (profileData) =>
  apiClient("/auth/profile", { method: "PUT", body: profileData });
export const updatePassword = (passwordData) =>
  apiClient("/auth/profile/password", { method: "PUT", body: passwordData });

// Upload Services
export const uploadImage = (formData) => {
  // For FormData, we need to let the browser set the content-type automatically
  return apiClient("/upload/image", {
    method: "POST",
    body: formData,
    // Passing null headers for multipart to work correctly (apiClient usually sets JSON)
    headers: null,
  });
};

// Classroom Services
export const getMyClassrooms = () => apiClient("/classrooms/my-classrooms");
export const getTeacherClassrooms = () =>
  apiClient("/classrooms/my-classrooms");
export const getMyTeacherStats = () =>
  apiClient("/reports/my-teacher-stats");
export const getMyStudentStats = () =>
  apiClient("/reports/my-student-stats");
export const getClassroomRank = (classroomId) =>
  apiClient(`/reports/classroom-rank/${classroomId}`);
export const deleteMaterial = (id) =>
  apiClient(`/materials/${id}`, { method: "DELETE" });
export const getClassroomById = (id) => apiClient(`/classrooms/${id}`);
export const getPublicClassrooms = () => apiClient("/classrooms/public");

export const updateClassroomResources = (id, resourceData) =>
  apiClient(`/classrooms/${id}/resources`, {
    method: "PUT",
    body: resourceData,
  });

export const deleteClassroomResource = (classroomId, noteId) =>
  apiClient(`/classrooms/${classroomId}/resources/${noteId}`, { method: "DELETE" });

// Admin Services
export const getAdminClassrooms = () => apiClient("/admin/classrooms");
export const getAdminClassroomById = (id) => apiClient(`/admin/classrooms/${id}`);
export const createAdminUser = (userData) =>
  apiClient("/admin/users", { method: "POST", body: userData });
export const getAdminUsers = () => apiClient("/admin/users");
export const createAdminClassroom = (classroomData) =>
  apiClient("/admin/classrooms", { method: "POST", body: classroomData });
export const updateAdminClassroom = (id, classroomData) =>
  apiClient(`/admin/classrooms/${id}`, {
    method: "PATCH",
    body: classroomData,
  });
export const deleteAdminClassroom = (id) =>
  apiClient(`/admin/classrooms/${id}`, { method: "DELETE" });
export const assignUserToClassroom = (id, assignData) =>
  apiClient(`/admin/classrooms/${id}/assign`, {
    method: "POST",
    body: assignData,
  });
export const unassignUsersFromClassroom = (id, unassignData) =>
  apiClient(`/admin/classrooms/${id}/unassign`, {
    method: "POST",
    body: unassignData,
  });

export const getAdminAnnouncements = () => apiClient("/admin/announcements");
export const createAdminAnnouncement = (announcementData) =>
  apiClient("/admin/announcements", { method: "POST", body: announcementData });
export const deleteAdminAnnouncement = (id) =>
  apiClient(`/admin/announcements/${id}`, { method: "DELETE" });

export const getAdminExams = () => apiClient("/admin/exams");
export const submitAdminResult = (resultData) =>
  apiClient("/admin/results", { method: "POST", body: resultData });

export const updateAdminUser = (id, userData) =>
  apiClient(`/admin/users/${id}`, { method: "PATCH", body: userData });
export const deleteAdminUser = (id) =>
  apiClient(`/admin/users/${id}`, { method: "DELETE" });
export const blockAdminUser = (id, blockData) =>
  apiClient(`/admin/users/${id}/block`, { method: "PATCH", body: blockData });

// Program Services
export const getPrograms = () => apiClient("/programs");
export const getProgramById = (id) => apiClient(`/programs/${id}`);
export const getAdminPrograms = () => apiClient("/programs/admin");
export const createProgram = (programData) =>
  apiClient("/programs", { method: "POST", body: programData });
export const updateProgram = (id, programData) =>
  apiClient(`/programs/${id}`, { method: "PATCH", body: programData });
export const deleteProgram = (id) =>
  apiClient(`/programs/${id}`, { method: "DELETE" });

// Notification Services
export const getNotifications = () => apiClient("/notifications");
export const markNotificationRead = (id) =>
  apiClient(`/notifications/${id}/read`, { method: "PATCH" });
export const markAllNotificationsRead = () =>
  apiClient("/notifications/read-all", { method: "PATCH" });
export const clearAllNotifications = () =>
  apiClient("/notifications/clear-all", { method: "PATCH" });

// Assignment Services
export const getAssignments = (classroomId) =>
  apiClient(`/assignments/classroom/${classroomId}`);
export const getMyAssignments = () => apiClient("/assignments/my-assignments");
export const createAssignment = (assignmentData) =>
  apiClient("/assignments", { method: "POST", body: assignmentData });
export const deleteAssignment = (assignmentId) =>
  apiClient(`/assignments/${assignmentId}`, { method: "DELETE" });
export const getAssignmentSubmissions = (assignmentId) =>
  apiClient(`/assignments/${assignmentId}/submissions`);
export const submitHomework = (assignmentId, submissionData) =>
  apiClient(`/assignments/${assignmentId}/submit`, {
    method: "POST",
    body: submissionData,
  });
export const gradeHomework = (submissionId, gradeData) =>
  apiClient(`/assignments/submissions/${submissionId}/grade`, {
    method: "PUT",
    body: gradeData,
  });

// Upload Services (File / PDF)
export const uploadFile = (formData) =>
  apiClient("/upload/file", {
    method: "POST",
    body: formData,
    headers: null, // let browser set multipart/form-data boundary
  });

// Contact Services
export const submitContactForm = (contactData) =>
  apiClient("/contact", { method: "POST", body: contactData });

// Promotion Services
export const promoteClassroom = (promoteData) =>
  apiClient("/admin/promote", { method: "POST", body: promoteData });

// Audit Log Services
export const getAuditLogs = (params = {}) => {
  const qs = new URLSearchParams();
  if (params.page !== undefined) qs.set("page", params.page);
  if (params.limit !== undefined) qs.set("limit", params.limit);
  if (params.search) qs.set("search", params.search);
  const query = qs.toString();
  return apiClient(`/admin/audit-logs${query ? `?${query}` : ""}`);
};

// Admin Resource (Library) Services
export const getAdminResources = () => apiClient("/admin/resources");
export const createAdminResource = (resourceData) =>
  apiClient("/admin/resources", { method: "POST", body: resourceData });
export const updateAdminResource = (id, resourceData) =>
  apiClient(`/admin/resources/${id}`, { method: "PUT", body: resourceData });
export const deleteAdminResource = (id) =>
  apiClient(`/admin/resources/${id}`, { method: "DELETE" });

// Student Enrollment Services
export const enrollInClassroom = (classroomId) =>
  apiClient(`/classrooms/${classroomId}/enroll`, { method: "POST" });

// Banner Services
export const getBanners = () => apiClient("/banners");
export const getAdminBanners = () => apiClient("/banners/admin");
export const createBanner = (bannerData) =>
  apiClient("/banners", { method: "POST", body: bannerData });
export const updateBanner = (id, bannerData) =>
  apiClient(`/banners/${id}`, { method: "PATCH", body: bannerData });
export const deleteBanner = (id) =>
  apiClient(`/banners/${id}`, { method: "DELETE" });

// Global Settings Services
export const getSettings = () => apiClient("/settings");
export const updateSettings = (settingsData) =>
  apiClient("/settings", { method: "PATCH", body: settingsData });

// Event Services
export const getEvents = () => apiClient("/events");
export const createEvent = (eventData) => apiClient("/events", { method: "POST", body: eventData });
export const updateEvent = (id, eventData) => apiClient(`/events/${id}`, { method: "PUT", body: eventData });
export const deleteEvent = (id) => apiClient(`/events/${id}`, { method: "DELETE" });

// Lesson Report Services
export const getLessonStats = () => apiClient("/lesson-reports/stats");

// Enquiry Form Services
export const getEnquiryForms = () => apiClient("/enquiry/forms");
export const getEnquiryFormById = (id) => apiClient(`/enquiry/forms/${id}`);
export const createEnquiryForm = (formData) =>
  apiClient("/enquiry/forms", { method: "POST", body: formData });
export const updateEnquiryForm = (id, formData) =>
  apiClient(`/enquiry/forms/${id}`, { method: "PATCH", body: formData });
export const deleteEnquiryForm = (id) =>
  apiClient(`/enquiry/forms/${id}`, { method: "DELETE" });
export const getEnquiryResponses = (id) =>
  apiClient(`/enquiry/forms/${id}/responses`);
export const getPublicForm = (slug) => apiClient(`/enquiry/public/${slug}`);
export const submitEnquiryResponse = (slug, responseData) =>
  apiClient(`/enquiry/public/${slug}/submit`, {
    method: "POST",
    body: { responses: responseData },
  });

// Admin Payment & Subscription Services
export const getAdminPayments = (params) => {
  const query = new URLSearchParams(params).toString();
  return apiClient(`/admin/payments?${query}`);
};
export const createManualPayment = (paymentData) =>
  apiClient("/admin/payments/manual", { method: "POST", body: paymentData });
export const deleteAdminPayment = (id) =>
  apiClient(`/admin/payments/${id}`, { method: "DELETE" });
export const getAdminPaymentStats = () => apiClient("/admin/payments/stats");
export const getAdminSubscriptions = (params) => {
  const query = new URLSearchParams(params).toString();
  return apiClient(`/admin/subscriptions?${query}`);
};
export const createAdminSubscription = (subscriptionData) =>
  apiClient("/admin/subscriptions", { method: "POST", body: subscriptionData });
export const cancelAdminSubscription = (id) =>
  apiClient(`/admin/subscriptions/${id}`, { method: "DELETE" });

// Admin Expense Services
export const getAdminExpenses = (params) => {
  const query = new URLSearchParams(params).toString();
  return apiClient(`/admin/expenses?${query}`);
};
export const createAdminExpense = (expenseData) =>
  apiClient("/admin/expenses", { method: "POST", body: expenseData });
export const deleteAdminExpense = (id) =>
  apiClient(`/admin/expenses/${id}`, { method: "DELETE" });
export const updateAdminExpense = (id, expenseData) =>
  apiClient(`/admin/expenses/${id}`, { method: "PUT", body: expenseData });


// Careers Services
export const getAdminVacancies = () => apiClient("/careers/admin/vacancies");
export const createVacancy = (vacancyData) =>
  apiClient("/careers/admin/vacancies", { method: "POST", body: vacancyData });
export const updateVacancy = (id, vacancyData) =>
  apiClient(`/careers/admin/vacancies/${id}`, { method: "PATCH", body: vacancyData });
export const deleteVacancy = (id) =>
  apiClient(`/careers/admin/vacancies/${id}`, { method: "DELETE" });

export const getApplications = () => apiClient("/careers/admin/applications");
export const updateApplicationStatus = (id, statusData) =>
  apiClient(`/careers/admin/applications/${id}`, { method: "PATCH", body: statusData });
export const deleteApplication = (id) =>
  apiClient(`/careers/admin/applications/${id}`, { method: "DELETE" });

// Live Class Services & Multi-link management
export const getAdminLiveClass = () => apiClient("/live-class/admin");
export const getAdminLiveClasses = () => apiClient("/live-class/admin/all");
export const createAdminLiveClass = (data) =>
  apiClient("/live-class/admin/create", { method: "POST", body: data });
export const updateAdminLiveClassById = (id, data) =>
  apiClient(`/live-class/admin/${id}`, { method: "PUT", body: data });
export const toggleAdminLiveClassById = (id, isActive) =>
  apiClient(`/live-class/admin/${id}/toggle`, { method: "PATCH", body: { isActive } });
export const deleteAdminLiveClassById = (id) =>
  apiClient(`/live-class/admin/${id}`, { method: "DELETE" });
export const updateAdminLiveClass = (liveClassData) =>
  apiClient("/live-class/admin", { method: "PUT", body: liveClassData });
export const toggleAdminLiveClass = (isActive) =>
  apiClient("/live-class/admin/toggle", { method: "PATCH", body: { isActive } });

// Live Class Attendees Leads
export const getAdminLiveClassAttendees = () => apiClient("/live-class/admin/attendees");
export const updateAdminLiveClassAttendee = (id, data) =>
  apiClient(`/live-class/admin/attendees/${id}`, { method: "PATCH", body: data });
export const deleteAdminLiveClassAttendee = (id) =>
  apiClient(`/live-class/admin/attendees/${id}`, { method: "DELETE" });

// Recorded Courses Services
export const getAdminCourses = () => apiClient("/courses/admin");
export const getAdminCourseById = (id) => apiClient(`/courses/admin/${id}`);
export const createCourse = (data) => apiClient("/courses", { method: "POST", body: data });
export const updateCourse = (id, data) => apiClient(`/courses/${id}`, { method: "PUT", body: data });
export const deleteCourse = (id) => apiClient(`/courses/${id}`, { method: "DELETE" });

export const createCourseModule = (courseId, data) =>
  apiClient(`/courses/${courseId}/modules`, { method: "POST", body: data });
export const updateCourseModule = (moduleId, data) =>
  apiClient(`/courses/modules/${moduleId}`, { method: "PUT", body: data });
export const deleteCourseModule = (moduleId) =>
  apiClient(`/courses/modules/${moduleId}`, { method: "DELETE" });
export const reorderCourseModules = (courseId, moduleOrders) =>
  apiClient(`/courses/${courseId}/modules/reorder`, { method: "PATCH", body: { moduleOrders } });
export const updateModuleTimeline = (moduleId, timelineOrder) =>
  apiClient(`/courses/modules/${moduleId}/timeline`, { method: "PATCH", body: { timelineOrder } });

export const createModuleLesson = (moduleId, data) =>
  apiClient(`/courses/modules/${moduleId}/lessons`, { method: "POST", body: data });
export const updateModuleLesson = (lessonId, data) =>
  apiClient(`/courses/lessons/${lessonId}`, { method: "PUT", body: data });
export const deleteModuleLesson = (lessonId) =>
  apiClient(`/courses/lessons/${lessonId}`, { method: "DELETE" });

export const addModuleMaterial = (moduleId, data) =>
  apiClient(`/courses/modules/${moduleId}/materials`, { method: "POST", body: data });
export const deleteModuleMaterial = (moduleId, materialId) =>
  apiClient(`/courses/modules/${moduleId}/materials/${materialId}`, { method: "DELETE" });

export const upsertModuleQuiz = (moduleId, data) =>
  apiClient(`/courses/modules/${moduleId}/quiz`, { method: "PUT", body: data });
export const deleteModuleQuiz = (moduleId) =>
  apiClient(`/courses/modules/${moduleId}/quiz`, { method: "DELETE" });

export const uploadDocumentFile = (formData) =>
  apiClient("/upload/file", { method: "POST", body: formData });

export const getVideoUploadSignature = () => apiClient("/upload/video-signature");

export const uploadVideoDirectToCloudinary = async (file, onProgress) => {
  const sig = await getVideoUploadSignature();
  const formData = new FormData();
  formData.append("file", file);
  formData.append("api_key", sig.apiKey);
  formData.append("timestamp", sig.timestamp);
  formData.append("signature", sig.signature);
  formData.append("folder", sig.folder);

  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", `https://api.cloudinary.com/v1_1/${sig.cloudName}/video/upload`);
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable && typeof onProgress === "function") {
        onProgress(Math.round((e.loaded / e.total) * 100));
      }
    };
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        const res = JSON.parse(xhr.responseText);
        resolve({
          url: res.secure_url,
          public_id: res.public_id,
          durationSeconds: Math.round(res.duration || 0),
        });
      } else {
        reject(new Error("Video upload failed"));
      }
    };
    xhr.onerror = () => reject(new Error("Network error during video upload"));
    xhr.send(formData);
  });
};

// Email Campaign Services
export const getEmailCampaignRecipients = () =>
  apiClient("/admin/email-campaigns/recipients");

export const previewEmailCampaign = (payload) =>
  apiClient("/admin/email-campaigns/preview", { method: "POST", body: payload });

export const sendTestEmailCampaign = (payload) =>
  apiClient("/admin/email-campaigns/test", { method: "POST", body: payload });

export const sendBulkEmailCampaign = (payload) =>
  apiClient("/admin/email-campaigns/send", { method: "POST", body: payload });
