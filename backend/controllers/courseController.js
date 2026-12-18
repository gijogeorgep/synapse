import Course from "../models/Course.js";
import CourseModule from "../models/CourseModule.js";
import RecordedLesson from "../models/RecordedLesson.js";
import ModuleQuiz from "../models/ModuleQuiz.js";
import CourseProgress from "../models/CourseProgress.js";
import Classroom from "../models/Classroom.js";

const buildOrderedTimeline = (mod, lessons = [], quiz = null) => {
    const itemsMap = new Map();
    lessons.forEach((l) => {
        itemsMap.set(`lesson:${l._id.toString()}`, {
            itemType: "lesson",
            itemId: l._id,
            subType: l.lessonType || "video",
            title: l.title,
            completed: Boolean(l.completed),
        });
    });
    (mod.materials || []).forEach((m) => {
        itemsMap.set(`material:${m._id.toString()}`, {
            itemType: "material",
            itemId: m._id,
            subType: m.fileType || "pdf",
            title: m.title,
            fileUrl: m.fileUrl,
        });
    });
    if (quiz && quiz._id) {
        itemsMap.set(`quiz:${quiz._id.toString()}`, {
            itemType: "quiz",
            itemId: quiz._id,
            subType: "quiz",
            title: quiz.title,
            completed: Boolean(quiz.latestAttempt?.passed),
        });
    }

    const ordered = [];
    const usedKeys = new Set();
    (mod.timelineOrder || []).forEach((entry) => {
        const key = `${entry.itemType}:${entry.itemId?.toString()}`;
        if (itemsMap.has(key) && !usedKeys.has(key)) {
            ordered.push(itemsMap.get(key));
            usedKeys.add(key);
        }
    });

    itemsMap.forEach((val, key) => {
        if (!usedKeys.has(key)) {
            ordered.push(val);
        }
    });

    return ordered;
};

const getStudentClassroomIds = async (user) => {
    const enrolledIds = (user.enrolledClassrooms || []).map((id) =>
        (id?._id || id)?.toString()
    ).filter(Boolean);
    const assigned = await Classroom.find({ students: user._id }).select("_id");
    const assignedIds = assigned.map((c) => c._id.toString());
    return [...new Set([...enrolledIds, ...assignedIds])];
};

const canStudentAccessCourse = async (user, course) => {
    if (!course || !course.isPublished) return false;
    const studentId = user._id.toString();
    if ((course.students || []).some((s) => s.toString() === studentId)) {
        return true;
    }
    const classroomIds = await getStudentClassroomIds(user);
    return (course.classrooms || []).some((c) =>
        classroomIds.includes((c?._id || c).toString())
    );
};

const recomputeModuleCompletion = async (progress, moduleId) => {
    const mod = await CourseModule.findById(moduleId).select("parentModule").lean();
    const [lessons, quiz, childSubModules] = await Promise.all([
        RecordedLesson.find({ module: moduleId }).select("_id").lean(),
        ModuleQuiz.findOne({ module: moduleId }).select("_id").lean(),
        CourseModule.find({ parentModule: moduleId }).select("_id").lean(),
    ]);

    const completedLessonSet = new Set(
        (progress.completedLessons || []).map((id) => id.toString())
    );
    const completedModuleSet = new Set(
        (progress.completedModules || []).map((id) => id.toString())
    );

    const allLessonsDone = lessons.every((l) => completedLessonSet.has(l._id.toString()));
    const allSubModulesDone = childSubModules.every((sm) =>
        completedModuleSet.has(sm._id.toString())
    );

    let quizDone = true;
    if (quiz && quiz._id) {
        const quizAttempt = (progress.quizScores || []).find(
            (q) => q.module.toString() === moduleId.toString()
        );
        quizDone = Boolean(quizAttempt && quizAttempt.passed);
    }

    const hasContent = lessons.length + childSubModules.length + (quiz ? 1 : 0) > 0;
    const modIdStr = moduleId.toString();
    const existingIdx = (progress.completedModules || []).findIndex(
        (m) => m.toString() === modIdStr
    );

    if (allLessonsDone && allSubModulesDone && quizDone && hasContent) {
        if (existingIdx === -1) {
            progress.completedModules.push(moduleId);
        }
    } else if (existingIdx !== -1) {
        progress.completedModules.splice(existingIdx, 1);
    }

    if (mod?.parentModule) {
        await recomputeModuleCompletion(progress, mod.parentModule);
    }
};

// ==================== ADMIN CONTROLLERS ====================

export const createCourse = async (req, res) => {
    try {
        const {
            title,
            description,
            thumbnailUrl,
            thumbnailPublicId,
            subject,
            programType,
            classrooms,
            students,
            sequentialUnlock,
            isPublished,
        } = req.body;

        if (!title || !title.trim()) {
            return res.status(400).json({ message: "Course title is required" });
        }

        const baseSlug = title
            .trim()
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/(^-|-$)/g, "");
        const slug = `${baseSlug || "course"}-${Date.now().toString(36)}`;

        const course = await Course.create({
            title: title.trim(),
            slug,
            description: description || "",
            thumbnailUrl: thumbnailUrl || "",
            thumbnailPublicId: thumbnailPublicId || "",
            subject: subject || "",
            programType: programType || "PrimeOne",
            classrooms: Array.isArray(classrooms) ? classrooms : [],
            students: Array.isArray(students) ? students : [],
            sequentialUnlock: Boolean(sequentialUnlock),
            isPublished: Boolean(isPublished),
            createdBy: req.user._id,
        });

        res.status(201).json(course);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const getAdminCourses = async (req, res) => {
    try {
        const courses = await Course.find({})
            .populate("classrooms", "name className programType")
            .populate("students", "name email")
            .sort({ createdAt: -1 })
            .lean();

        const courseIds = courses.map((c) => c._id);
        const [modules, lessons] = await Promise.all([
            CourseModule.find({ course: { $in: courseIds } }).select("course").lean(),
            RecordedLesson.find({ course: { $in: courseIds } }).select("course").lean(),
        ]);

        const moduleCountMap = {};
        modules.forEach((m) => {
            const key = m.course.toString();
            moduleCountMap[key] = (moduleCountMap[key] || 0) + 1;
        });

        const lessonCountMap = {};
        lessons.forEach((l) => {
            const key = l.course.toString();
            lessonCountMap[key] = (lessonCountMap[key] || 0) + 1;
        });

        const enriched = courses.map((c) => ({
            ...c,
            moduleCount: moduleCountMap[c._id.toString()] || 0,
            lessonCount: lessonCountMap[c._id.toString()] || 0,
        }));

        res.json(enriched);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const getAdminCourseById = async (req, res) => {
    try {
        const course = await Course.findById(req.params.id)
            .populate("classrooms", "name className programType")
            .populate("students", "name email")
            .lean();

        if (!course) {
            return res.status(404).json({ message: "Course not found" });
        }

        const [modules, lessons, quizzes] = await Promise.all([
            CourseModule.find({ course: course._id }).sort({ order: 1, createdAt: 1 }).lean(),
            RecordedLesson.find({ course: course._id }).sort({ order: 1, createdAt: 1 }).lean(),
            ModuleQuiz.find({ course: course._id }).lean(),
        ]);

        const lessonsByModule = {};
        lessons.forEach((l) => {
            const key = l.module.toString();
            if (!lessonsByModule[key]) lessonsByModule[key] = [];
            lessonsByModule[key].push(l);
        });

        const quizByModule = {};
        quizzes.forEach((q) => {
            quizByModule[q.module.toString()] = q;
        });

        const enrichModule = (m) => {
            const modLessons = lessonsByModule[m._id.toString()] || [];
            const modQuiz = quizByModule[m._id.toString()] || null;
            return {
                ...m,
                lessons: modLessons,
                quiz: modQuiz,
                timeline: buildOrderedTimeline(m, modLessons, modQuiz),
            };
        };

        const subModulesByParent = {};
        modules
            .filter((m) => m.parentModule)
            .forEach((sm) => {
                const pKey = sm.parentModule.toString();
                if (!subModulesByParent[pKey]) subModulesByParent[pKey] = [];
                subModulesByParent[pKey].push(enrichModule(sm));
            });

        const structuredModules = modules
            .filter((m) => !m.parentModule)
            .map((m) => ({
                ...enrichModule(m),
                subModules: subModulesByParent[m._id.toString()] || [],
            }));

        res.json({ ...course, modules: structuredModules });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const updateCourse = async (req, res) => {
    try {
        const course = await Course.findById(req.params.id);
        if (!course) {
            return res.status(404).json({ message: "Course not found" });
        }

        const fields = [
            "title",
            "description",
            "thumbnailUrl",
            "thumbnailPublicId",
            "subject",
            "programType",
            "classrooms",
            "students",
            "sequentialUnlock",
            "isPublished",
        ];

        fields.forEach((f) => {
            if (req.body[f] !== undefined) {
                course[f] = req.body[f];
            }
        });

        const updated = await course.save();
        res.json(updated);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const deleteCourse = async (req, res) => {
    try {
        const course = await Course.findById(req.params.id);
        if (!course) {
            return res.status(404).json({ message: "Course not found" });
        }

        await Promise.all([
            CourseModule.deleteMany({ course: course._id }),
            RecordedLesson.deleteMany({ course: course._id }),
            ModuleQuiz.deleteMany({ course: course._id }),
            CourseProgress.deleteMany({ course: course._id }),
            Course.deleteOne({ _id: course._id }),
        ]);

        res.json({ message: "Course and all related modules deleted" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ==================== MODULE CONTROLLERS ====================

export const createModule = async (req, res) => {
    try {
        const { courseId } = req.params;
        const { title, description, isPublished, parentModule } = req.body;

        const course = await Course.findById(courseId);
        if (!course) {
            return res.status(404).json({ message: "Course not found" });
        }
        if (!title || !title.trim()) {
            return res.status(400).json({ message: "Module title is required" });
        }

        if (parentModule) {
            const parent = await CourseModule.findOne({ _id: parentModule, course: courseId });
            if (!parent) {
                return res.status(404).json({ message: "Parent module not found" });
            }
        }

        const count = await CourseModule.countDocuments({
            course: courseId,
            parentModule: parentModule || null,
        });
        const mod = await CourseModule.create({
            course: courseId,
            parentModule: parentModule || null,
            title: title.trim(),
            description: description || "",
            order: count,
            isPublished: isPublished !== undefined ? Boolean(isPublished) : true,
        });

        res.status(201).json(mod);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const updateModule = async (req, res) => {
    try {
        const mod = await CourseModule.findById(req.params.moduleId);
        if (!mod) {
            return res.status(404).json({ message: "Module not found" });
        }

        if (req.body.title !== undefined) mod.title = req.body.title.trim();
        if (req.body.description !== undefined) mod.description = req.body.description;
        if (req.body.order !== undefined) mod.order = req.body.order;
        if (req.body.isPublished !== undefined) mod.isPublished = Boolean(req.body.isPublished);

        const updated = await mod.save();
        res.json(updated);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const deleteModule = async (req, res) => {
    try {
        const mod = await CourseModule.findById(req.params.moduleId);
        if (!mod) {
            return res.status(404).json({ message: "Module not found" });
        }

        const childModules = await CourseModule.find({ parentModule: mod._id }).select("_id");
        const allModuleIds = [mod._id, ...childModules.map((c) => c._id)];

        await Promise.all([
            RecordedLesson.deleteMany({ module: { $in: allModuleIds } }),
            ModuleQuiz.deleteMany({ module: { $in: allModuleIds } }),
            CourseModule.deleteMany({ _id: { $in: allModuleIds } }),
        ]);

        res.json({ message: "Module deleted" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const reorderModules = async (req, res) => {
    try {
        const { courseId } = req.params;
        const { moduleOrders } = req.body; // [{ id, order }]

        if (!Array.isArray(moduleOrders)) {
            return res.status(400).json({ message: "moduleOrders array is required" });
        }

        await Promise.all(
            moduleOrders.map((item) =>
                CourseModule.updateOne(
                    { _id: item.id, course: courseId },
                    { $set: { order: item.order } }
                )
            )
        );

        res.json({ message: "Modules reordered" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const updateModuleTimeline = async (req, res) => {
    try {
        const { moduleId } = req.params;
        const { timelineOrder } = req.body;

        if (!Array.isArray(timelineOrder)) {
            return res.status(400).json({ message: "timelineOrder array is required" });
        }

        const mod = await CourseModule.findById(moduleId);
        if (!mod) {
            return res.status(404).json({ message: "Module not found" });
        }

        mod.timelineOrder = timelineOrder.map((t) => ({
            itemType: t.itemType,
            itemId: t.itemId,
        }));
        await mod.save();

        res.json({ message: "Module timeline updated", timelineOrder: mod.timelineOrder });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ==================== LESSON CONTROLLERS ====================

export const createLesson = async (req, res) => {
    try {
        const { moduleId } = req.params;
        const {
            title,
            description,
            lessonType = "video",
            textContent,
            videoUrl,
            videoProvider,
            public_id,
            durationSeconds,
            thumbnailUrl,
        } = req.body;

        const mod = await CourseModule.findById(moduleId);
        if (!mod) {
            return res.status(404).json({ message: "Module not found" });
        }
        if (!title || !title.trim()) {
            return res.status(400).json({ message: "Lesson title is required" });
        }
        if (lessonType === "video" && (!videoUrl || !videoUrl.trim())) {
            return res.status(400).json({ message: "videoUrl is required for video lessons" });
        }
        if (lessonType === "text" && (!textContent || !textContent.trim())) {
            return res.status(400).json({ message: "textContent is required for text lessons" });
        }

        const count = await RecordedLesson.countDocuments({ module: moduleId });
        const lesson = await RecordedLesson.create({
            course: mod.course,
            module: mod._id,
            title: title.trim(),
            description: description || "",
            order: count,
            lessonType,
            textContent: lessonType === "text" ? textContent : "",
            videoUrl: lessonType === "video" ? videoUrl.trim() : "",
            videoProvider: lessonType === "video" ? (videoProvider || "cloudinary") : "other",
            public_id: lessonType === "video" ? (public_id || "") : "",
            durationSeconds: lessonType === "video" ? (Number(durationSeconds) || 0) : 0,
            thumbnailUrl: thumbnailUrl || "",
        });

        mod.timelineOrder = [...(mod.timelineOrder || []), { itemType: "lesson", itemId: lesson._id }];
        await mod.save();

        res.status(201).json(lesson);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const updateLesson = async (req, res) => {
    try {
        const lesson = await RecordedLesson.findById(req.params.lessonId);
        if (!lesson) {
            return res.status(404).json({ message: "Lesson not found" });
        }

        const fields = ["title", "description", "order", "lessonType", "textContent", "videoUrl", "videoProvider", "public_id", "durationSeconds", "thumbnailUrl"];
        fields.forEach((f) => {
            if (req.body[f] !== undefined) {
                lesson[f] = f === "durationSeconds" ? Number(req.body[f]) || 0 : req.body[f];
            }
        });

        const updated = await lesson.save();
        res.json(updated);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const deleteLesson = async (req, res) => {
    try {
        const lesson = await RecordedLesson.findById(req.params.lessonId);
        if (!lesson) {
            return res.status(404).json({ message: "Lesson not found" });
        }
        await RecordedLesson.deleteOne({ _id: lesson._id });
        await CourseModule.updateOne(
            { _id: lesson.module },
            { $pull: { timelineOrder: { itemType: "lesson", itemId: lesson._id } } }
        );
        res.json({ message: "Lesson deleted" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ==================== MODULE MATERIAL CONTROLLERS ====================

export const addModuleMaterial = async (req, res) => {
    try {
        const { moduleId } = req.params;
        const { title, fileType, fileUrl, public_id } = req.body;

        const mod = await CourseModule.findById(moduleId);
        if (!mod) {
            return res.status(404).json({ message: "Module not found" });
        }
        if (!title || !fileUrl) {
            return res.status(400).json({ message: "Material title and fileUrl are required" });
        }

        mod.materials.push({
            title: title.trim(),
            fileType: fileType || "pdf",
            fileUrl,
            public_id: public_id || "",
        });

        const newMat = mod.materials[mod.materials.length - 1];
        mod.timelineOrder = [...(mod.timelineOrder || []), { itemType: "material", itemId: newMat._id }];
        const updated = await mod.save();
        res.status(201).json(updated.materials[updated.materials.length - 1]);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const deleteModuleMaterial = async (req, res) => {
    try {
        const { moduleId, materialId } = req.params;
        const mod = await CourseModule.findById(moduleId);
        if (!mod) {
            return res.status(404).json({ message: "Module not found" });
        }

        mod.materials = mod.materials.filter((m) => m._id.toString() !== materialId);
        mod.timelineOrder = (mod.timelineOrder || []).filter(
            (t) => !(t.itemType === "material" && t.itemId.toString() === materialId)
        );
        await mod.save();
        res.json({ message: "Material removed from module" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ==================== MODULE QUIZ CONTROLLERS ====================

export const upsertModuleQuiz = async (req, res) => {
    try {
        const { moduleId } = req.params;
        const { title, description, passingPercentage, questions } = req.body;

        const mod = await CourseModule.findById(moduleId);
        if (!mod) {
            return res.status(404).json({ message: "Module not found" });
        }
        if (!Array.isArray(questions) || questions.length === 0) {
            return res.status(400).json({ message: "At least one MCQ question is required" });
        }

        const quiz = await ModuleQuiz.findOneAndUpdate(
            { module: mod._id },
            {
                course: mod.course,
                module: mod._id,
                title: title?.trim() || `${mod.title} - Quiz`,
                description: description || "",
                passingPercentage: passingPercentage !== undefined ? Number(passingPercentage) : 50,
                questions,
            },
            { new: true, upsert: true, runValidators: true }
        );

        const alreadyInTimeline = (mod.timelineOrder || []).some(
            (t) => t.itemType === "quiz" && t.itemId.toString() === quiz._id.toString()
        );
        if (!alreadyInTimeline) {
            mod.timelineOrder = [...(mod.timelineOrder || []), { itemType: "quiz", itemId: quiz._id }];
            await mod.save();
        }

        res.json(quiz);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const deleteModuleQuiz = async (req, res) => {
    try {
        await ModuleQuiz.deleteOne({ module: req.params.moduleId });
        await CourseModule.updateOne(
            { _id: req.params.moduleId },
            { $pull: { timelineOrder: { itemType: "quiz" } } }
        );
        res.json({ message: "Module quiz deleted" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ==================== STUDENT CONTROLLERS ====================

export const getMyCourses = async (req, res) => {
    try {
        const classroomIds = await getStudentClassroomIds(req.user);

        const courses = await Course.find({
            isPublished: true,
            $or: [
                { students: req.user._id },
                ...(classroomIds.length > 0 ? [{ classrooms: { $in: classroomIds } }] : []),
            ],
        })
            .populate("classrooms", "name className")
            .sort({ createdAt: -1 })
            .lean();

        const courseIds = courses.map((c) => c._id);
        const [modules, lessons, progresses] = await Promise.all([
            CourseModule.find({ course: { $in: courseIds }, isPublished: true }).select("course").lean(),
            RecordedLesson.find({ course: { $in: courseIds } }).select("course durationSeconds").lean(),
            CourseProgress.find({ student: req.user._id, course: { $in: courseIds } }).lean(),
        ]);

        const progressMap = {};
        progresses.forEach((p) => {
            progressMap[p.course.toString()] = p;
        });

        const enriched = courses.map((c) => {
            const cId = c._id.toString();
            const courseModules = modules.filter((m) => m.course.toString() === cId);
            const courseLessons = lessons.filter((l) => l.course.toString() === cId);
            const prog = progressMap[cId];
            const completedCount = prog ? prog.completedLessons.length : 0;
            const totalLessons = courseLessons.length;
            const progressPercent = totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;
            const totalDurationSeconds = courseLessons.reduce((acc, l) => acc + (l.durationSeconds || 0), 0);

            return {
                ...c,
                moduleCount: courseModules.length,
                lessonCount: totalLessons,
                completedLessonsCount: completedCount,
                progressPercent,
                totalDurationSeconds,
            };
        });

        res.json(enriched);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const getCourseCurriculum = async (req, res) => {
    try {
        const course = await Course.findById(req.params.courseId)
            .populate("classrooms", "name className")
            .lean();

        if (!course) {
            return res.status(404).json({ message: "Course not found" });
        }

        if (req.user.role === "student") {
            const allowed = await canStudentAccessCourse(req.user, course);
            if (!allowed) {
                return res.status(403).json({ message: "You do not have access to this course" });
            }
        }

        const [modules, lessons, quizzes, progress] = await Promise.all([
            CourseModule.find({ course: course._id, isPublished: true }).sort({ order: 1, createdAt: 1 }).lean(),
            RecordedLesson.find({ course: course._id }).sort({ order: 1, createdAt: 1 }).lean(),
            ModuleQuiz.find({ course: course._id }).lean(),
            CourseProgress.findOne({ student: req.user._id, course: course._id }).lean(),
        ]);

        const completedLessonSet = new Set(
            (progress?.completedLessons || []).map((id) => id.toString())
        );
        const completedModuleSet = new Set(
            (progress?.completedModules || []).map((id) => id.toString())
        );
        const positionMap = {};
        (progress?.lessonPositions || []).forEach((pos) => {
            positionMap[pos.lesson.toString()] = pos.watchedSeconds;
        });
        const quizScoreMap = {};
        (progress?.quizScores || []).forEach((qs) => {
            quizScoreMap[qs.module.toString()] = qs;
        });

        const buildUnitData = (m, isLocked) => {
            const mId = m._id.toString();
            const modLessons = lessons
                .filter((l) => l.module.toString() === mId)
                .map((l) => ({
                    ...l,
                    completed: completedLessonSet.has(l._id.toString()),
                    watchedSeconds: positionMap[l._id.toString()] || 0,
                }));

            const rawQuiz = quizzes.find((q) => q.module.toString() === mId);
            const latestScore = quizScoreMap[mId] || null;
            const sanitizedQuiz = rawQuiz
                ? {
                      _id: rawQuiz._id,
                      title: rawQuiz.title,
                      description: rawQuiz.description,
                      passingPercentage: rawQuiz.passingPercentage,
                      questionCount: rawQuiz.questions.length,
                      questions: rawQuiz.questions.map((q) => ({
                          _id: q._id,
                          questionText: q.questionText,
                          options: q.options,
                      })),
                      latestAttempt: latestScore,
                  }
                : null;

            return {
                ...m,
                isLocked,
                isCompleted: completedModuleSet.has(mId),
                lessons: isLocked ? [] : modLessons,
                lessonCount: modLessons.length,
                materials: isLocked ? [] : m.materials || [],
                timeline: isLocked ? [] : buildOrderedTimeline(m, modLessons, sanitizedQuiz),
                quiz: isLocked
                    ? sanitizedQuiz
                        ? {
                              _id: sanitizedQuiz._id,
                              title: sanitizedQuiz.title,
                              questionCount: sanitizedQuiz.questionCount,
                          }
                        : null
                    : sanitizedQuiz,
            };
        };

        const topModules = modules.filter((m) => !m.parentModule);
        const subModulesByParent = {};
        modules
            .filter((m) => m.parentModule)
            .forEach((sm) => {
                const pKey = sm.parentModule.toString();
                if (!subModulesByParent[pKey]) subModulesByParent[pKey] = [];
                subModulesByParent[pKey].push(sm);
            });

        const structuredModules = topModules.map((m, idx) => {
            const isParentLocked =
                course.sequentialUnlock &&
                idx > 0 &&
                !completedModuleSet.has(topModules[idx - 1]._id.toString());

            const rawSubs = subModulesByParent[m._id.toString()] || [];
            const structuredSubs = rawSubs.map((sm, sIdx) => {
                const isSubLocked =
                    isParentLocked ||
                    (course.sequentialUnlock &&
                        sIdx > 0 &&
                        !completedModuleSet.has(rawSubs[sIdx - 1]._id.toString()));
                return buildUnitData(sm, isSubLocked);
            });

            return {
                ...buildUnitData(m, isParentLocked),
                subModules: structuredSubs,
            };
        });

        res.json({
            course,
            modules: structuredModules,
            progress: {
                completedLessons: progress?.completedLessons || [],
                completedModules: progress?.completedModules || [],
                lastAccessedLesson: progress?.lastAccessedLesson || null,
            },
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const updateLessonProgress = async (req, res) => {
    try {
        const { courseId } = req.params;
        const { lessonId, watchedSeconds, completed } = req.body;

        const course = await Course.findById(courseId);
        const allowed = await canStudentAccessCourse(req.user, course);
        if (!allowed) {
            return res.status(403).json({ message: "Access denied" });
        }

        const lesson = await RecordedLesson.findOne({ _id: lessonId, course: courseId });
        if (!lesson) {
            return res.status(404).json({ message: "Lesson not found" });
        }

        let progress = await CourseProgress.findOne({
            student: req.user._id,
            course: courseId,
        });

        if (!progress) {
            progress = new CourseProgress({
                student: req.user._id,
                course: courseId,
            });
        }

        progress.lastAccessedLesson = lesson._id;

        if (watchedSeconds !== undefined) {
            const existingPos = progress.lessonPositions.find(
                (p) => p.lesson.toString() === lessonId
            );
            if (existingPos) {
                existingPos.watchedSeconds = Number(watchedSeconds) || 0;
                existingPos.updatedAt = new Date();
            } else {
                progress.lessonPositions.push({
                    lesson: lesson._id,
                    watchedSeconds: Number(watchedSeconds) || 0,
                });
            }
        }

        if (completed === true) {
            const alreadyDone = progress.completedLessons.some(
                (id) => id.toString() === lessonId
            );
            if (!alreadyDone) {
                progress.completedLessons.push(lesson._id);
            }
            await recomputeModuleCompletion(progress, lesson.module);
        }

        await progress.save();
        res.json({
            completedLessons: progress.completedLessons,
            completedModules: progress.completedModules,
            lastAccessedLesson: progress.lastAccessedLesson,
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const submitModuleQuiz = async (req, res) => {
    try {
        const { courseId, moduleId } = req.params;
        const { answers } = req.body; // array of selected option indices

        const course = await Course.findById(courseId);
        const allowed = await canStudentAccessCourse(req.user, course);
        if (!allowed) {
            return res.status(403).json({ message: "Access denied" });
        }

        const quiz = await ModuleQuiz.findOne({ course: courseId, module: moduleId });
        if (!quiz) {
            return res.status(404).json({ message: "Module quiz not found" });
        }

        const userAnswers = Array.isArray(answers) ? answers : [];
        let score = 0;
        const detailedResults = quiz.questions.map((q, idx) => {
            const selected = userAnswers[idx] !== undefined ? Number(userAnswers[idx]) : -1;
            const isCorrect = selected === q.correctOptionIndex;
            if (isCorrect) score += 1;
            return {
                questionText: q.questionText,
                options: q.options,
                selectedOptionIndex: selected,
                correctOptionIndex: q.correctOptionIndex,
                isCorrect,
                explanation: q.explanation || "",
            };
        });

        const total = quiz.questions.length;
        const percentage = total > 0 ? Math.round((score / total) * 100) : 0;
        const passed = percentage >= (quiz.passingPercentage || 50);

        let progress = await CourseProgress.findOne({
            student: req.user._id,
            course: courseId,
        });
        if (!progress) {
            progress = new CourseProgress({
                student: req.user._id,
                course: courseId,
            });
        }

        const attemptData = {
            module: moduleId,
            quiz: quiz._id,
            score,
            total,
            percentage,
            passed,
            answers: userAnswers,
            attemptedAt: new Date(),
        };

        const existingIdx = progress.quizScores.findIndex(
            (qs) => qs.module.toString() === moduleId
        );
        if (existingIdx !== -1) {
            progress.quizScores[existingIdx] = attemptData;
        } else {
            progress.quizScores.push(attemptData);
        }

        await recomputeModuleCompletion(progress, moduleId);
        await progress.save();

        res.json({
            score,
            total,
            percentage,
            passed,
            passingPercentage: quiz.passingPercentage,
            results: detailedResults,
            completedModules: progress.completedModules,
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
