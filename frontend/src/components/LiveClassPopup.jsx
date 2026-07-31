import React, { useState, useEffect } from "react";
import { Video, ExternalLink, X, Radio, Clock, Sparkles, User, Mail, Phone, CheckCircle2, ShieldCheck, ArrowLeft } from "lucide-react";
import { getActiveLiveClass, submitContactForm, recordLiveClassAttendee } from "../api/services";
import { useAuth } from "../context/AuthContext";

const LiveClassPopup = () => {
    const { user } = useAuth();
    const [liveClasses, setLiveClasses] = useState([]);
    const [selectedClassIndex, setSelectedClassIndex] = useState(0);
    const [isOpen, setIsOpen] = useState(false);
    const [isMinimized, setIsMinimized] = useState(false);

    // Target class for lead submission
    const [targetClass, setTargetClass] = useState(null);

    // Registration Form State for Guest/Outside Users
    const [showRegisterForm, setShowRegisterForm] = useState(false);
    const [guestData, setGuestData] = useState(() => {
        try {
            const savedGuest = localStorage.getItem("liveclass_guest_registered");
            if (savedGuest) {
                const parsed = JSON.parse(savedGuest);
                return {
                    name: parsed.name || "",
                    email: parsed.email || "",
                    phoneNumber: parsed.phoneNumber || ""
                };
            }
        } catch (_) {}
        return {
            name: "",
            email: "",
            phoneNumber: ""
        };
    });
    const [submitting, setSubmitting] = useState(false);
    const [formError, setFormError] = useState("");

    useEffect(() => {
        if (user) {
            setGuestData({
                name: user.name || "",
                email: user.email || "",
                phoneNumber: user.phoneNumber || ""
            });
        }
    }, [user]);

    const liveClass = liveClasses[selectedClassIndex] || liveClasses[0] || null;

    const [hasTriggeredOnScroll, setHasTriggeredOnScroll] = useState(false);

    // Keep it false or unused so we always present the details prompt to capture attendance/verification info
    const isAlreadyRegistered = false;

    useEffect(() => {
        let isMounted = true;

        const checkLiveClass = async () => {
            try {
                const res = await getActiveLiveClass();
                if (isMounted) {
                    if (res && res.active && (res.liveClasses?.length > 0 || res.liveClass)) {
                        const activeList = res.liveClasses && res.liveClasses.length > 0
                            ? res.liveClasses
                            : [res.liveClass];
                        
                        setLiveClasses(activeList);
                        
                        // Check if student dismissed it earlier in session
                        const firstId = activeList[0]?._id || 'active';
                        const dismissed = sessionStorage.getItem(`dismissed_live_${firstId}`);
                        if (dismissed) {
                            setIsMinimized(true);
                            setIsOpen(false);
                        }
                    } else {
                        setLiveClasses([]);
                        setIsOpen(false);
                        setIsMinimized(false);
                    }
                }
            } catch (error) {
                console.error("Failed to check active live class:", error);
            }
        };

        checkLiveClass();

        // Poll every 30 seconds to catch live class turned ON by admin while student is on page
        const interval = setInterval(checkLiveClass, 30000);

        return () => {
            isMounted = false;
            clearInterval(interval);
        };
    }, []);

    // Scroll trigger: Open modal after user scrolls down a little bit (e.g. >250px)
    useEffect(() => {
        if (liveClasses.length === 0 || hasTriggeredOnScroll) return;

        const handleScroll = () => {
            if (window.scrollY > 250) {
                const firstId = liveClasses[0]?._id || 'active';
                const dismissed = sessionStorage.getItem(`dismissed_live_${firstId}`);
                if (!dismissed) {
                    setIsOpen(true);
                    setIsMinimized(false);
                }
                setHasTriggeredOnScroll(true);
            }
        };

        // Check if page is already scrolled down on initial load/refresh
        handleScroll();

        window.addEventListener("scroll", handleScroll, { passive: true });
        return () => window.removeEventListener("scroll", handleScroll);
    }, [liveClasses, hasTriggeredOnScroll]);

    const handleDismiss = () => {
        setIsOpen(false);
        setIsMinimized(true);
        if (liveClass) {
            sessionStorage.setItem(`dismissed_live_${liveClass._id || 'active'}`, 'true');
        }
    };

    const handleReopen = () => {
        setIsMinimized(false);
        setIsOpen(true);
    };

    const handleJoinClick = (clsToJoin = null, e = null) => {
        if (e && typeof e.preventDefault === 'function') e.preventDefault();
        
        // Detect if 1st param is a React SyntheticEvent
        const isEvent = clsToJoin && (clsToJoin.nativeEvent || typeof clsToJoin.preventDefault === 'function');
        const targetObj = isEvent ? null : clsToJoin;
        const activeTarget = targetObj || liveClass || liveClasses[0];

        setTargetClass(activeTarget);

        if (isAlreadyRegistered) {
            // Already logged in or registered guest -> open meeting link directly
            let link = activeTarget?.meetingLink || liveClass?.meetingLink || "https://meet.google.com";
            if (link) {
                if (!link.startsWith("http://") && !link.startsWith("https://")) {
                    link = `https://${link}`;
                }
                window.open(link, "_blank", "noopener,noreferrer");
            }
            handleDismiss();
        } else {
            // Prompt registration form for outside users in full blurred modal
            setShowRegisterForm(true);
            setIsOpen(true);
            setIsMinimized(false);
        }
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setGuestData(prev => ({ ...prev, [name]: value }));
        if (formError) setFormError("");
    };

    const handleRegisterSubmit = async (e) => {
        e.preventDefault();
        
        const activeTarget = targetClass || liveClass || liveClasses[0];

        if (!guestData.name.trim() || !guestData.email.trim() || !guestData.phoneNumber.trim()) {
            setFormError("Please enter your Full Name, Email Address, and Phone Number.");
            return;
        }

        if (!guestData.email.includes("@")) {
            setFormError("Please enter a valid Gmail / Email address.");
            return;
        }

        try {
            setSubmitting(true);
            setFormError("");

            // Record attendee lead in Live Class Attendees database for target class
            try {
                await recordLiveClassAttendee({
                    name: guestData.name.trim() || "Guest Student",
                    email: guestData.email.trim(),
                    phoneNumber: guestData.phoneNumber.trim(),
                    liveClassId: activeTarget?._id,
                    liveClassTitle: activeTarget?.title || "Live Stream Session"
                });
            } catch (apiErr) {
                console.warn("Attendee lead recording warning:", apiErr);
                try {
                    await submitContactForm({
                        name: guestData.name.trim() || "Guest Student",
                        email: guestData.email.trim(),
                        phone: guestData.phoneNumber.trim(),
                        subject: `Live Class Registration - ${activeTarget?.title || 'Live Stream'}`,
                        message: `Joined Live Class: ${activeTarget?.title || 'Broadcast'}`
                    });
                } catch (_) {}
            }

            // Save registration locally so returning guest doesn't have to fill it again
            localStorage.setItem("liveclass_guest_registered", JSON.stringify({
                name: guestData.name.trim(),
                email: guestData.email.trim(),
                phoneNumber: guestData.phoneNumber.trim(),
                registeredAt: new Date().toISOString()
            }));

            // Immediately open Live Class URL for target class
            let link = activeTarget?.meetingLink || liveClass?.meetingLink || "https://meet.google.com";
            if (!link.startsWith("http://") && !link.startsWith("https://")) {
                link = `https://${link}`;
            }
            window.open(link, "_blank", "noopener,noreferrer");

            handleDismiss();
        } catch (error) {
            console.error("Registration error:", error);
            setFormError("Failed to register. Please try again.");
        } finally {
            setSubmitting(false);
        }
    };

    if (!liveClass || (!isOpen && !isMinimized)) {
        return null;
    }

    return (
        <>
            {/* Minimized Floating Live Pill (shown when user closes modal but live class is still active) */}
            {isMinimized && !isOpen && (
                <div className="fixed bottom-24 sm:bottom-28 right-5 sm:right-6 z-50 animate-bounce">
                    <button
                        onClick={handleReopen}
                        className="group flex items-center gap-3 px-4 py-2.5 rounded-full bg-white text-slate-800 border border-slate-200 shadow-2xl backdrop-blur-xl hover:bg-slate-50 transition-all duration-300"
                    >
                        <span className="relative flex h-2.5 w-2.5">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500"></span>
                        </span>
                        <div className="text-left">
                            <div className="text-[10px] uppercase tracking-wider font-bold text-teal-600 flex items-center gap-1">
                                <Radio className="w-3 h-3 text-red-500 animate-pulse" />
                                Live Stream
                            </div>
                            <div className="text-xs font-bold text-slate-900 line-clamp-1 max-w-[150px]">
                                {liveClass.title || "Join Live Class"}
                            </div>
                        </div>
                        <span className="px-2.5 py-1 rounded-full bg-teal-600 text-[10px] font-bold text-white uppercase group-hover:bg-teal-700 transition-colors shadow-sm">
                            Join
                        </span>
                    </button>
                </div>
            )}

            {/* Full Popup Modal Overlay */}
            {isOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center pt-24 md:pt-28 pb-6 px-4 sm:px-6 bg-slate-900/60 backdrop-blur-md animate-fadeIn">
                    <div className="relative w-full max-w-2xl lg:max-w-3xl max-h-[78vh] md:max-h-[80vh] my-auto overflow-y-auto rounded-3xl bg-white border border-slate-200/90 shadow-2xl text-slate-800 transform transition-all duration-300 scale-100 scrollbar-thin">
                        {/* Dismiss Close Button */}
                        <button
                            onClick={handleDismiss}
                            className="absolute top-3 right-3 sm:top-4 sm:right-4 p-2 rounded-full bg-slate-100 text-slate-500 hover:text-slate-900 hover:bg-slate-200 border border-slate-200 transition-all z-40 shadow-sm"
                            aria-label="Close popup"
                            title="Close popup"
                        >
                            <X className="w-4 h-4 sm:w-5 sm:h-5" />
                        </button>

                        <div className="flex flex-col-reverse md:flex-row items-stretch min-h-0 md:min-h-[380px]">
                            {/* --- LEFT COLUMN: DETAILS & CTA / LEAD FORM --- */}
                            <div className="w-full md:w-7/12 p-5 sm:p-6 md:p-7 space-y-4 flex flex-col justify-between bg-white">
                                {!showRegisterForm ? (
                                    /* --- STEP 1: POSTER DETAILS & JOIN NOW CTA --- */
                                    <div className="space-y-4">
                                        {/* Multi-Class Tab Selector if Admin activated multiple live classes */}
                                        {liveClasses.length > 1 && (
                                            <div className="space-y-1.5 pb-1">
                                                <span className="text-[10px] font-bold uppercase tracking-widest text-teal-600 block">
                                                    Active Live Sessions ({liveClasses.length})
                                                </span>
                                                <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-thin">
                                                    {liveClasses.map((cls, idx) => (
                                                        <button
                                                            key={cls._id || idx}
                                                            type="button"
                                                            onClick={() => setSelectedClassIndex(idx)}
                                                            className={`px-3 py-1 rounded-lg text-xs font-bold transition-all shrink-0 flex items-center gap-1.5 border ${
                                                                selectedClassIndex === idx
                                                                    ? "bg-teal-600 border-teal-600 text-white shadow-sm"
                                                                    : "bg-slate-100 border-slate-200 text-slate-600 hover:bg-slate-200 hover:text-slate-900"
                                                            }`}
                                                        >
                                                            <Radio className="w-3 h-3 text-red-500 animate-pulse" />
                                                            <span className="truncate max-w-[120px]">{cls.title || `Class ${idx + 1}`}</span>
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>
                                        )}

                                        <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-red-50 border border-red-200 text-red-600 text-xs font-bold uppercase tracking-wider">
                                            <Radio className="w-3 h-3 text-red-600 animate-pulse" />
                                            {liveClass.badgeText || "LIVE NOW"}
                                        </div>

                                        {/* Class Title & Description */}
                                        <div className="space-y-1">
                                            <h3 className="text-lg sm:text-xl font-extrabold text-slate-900 leading-snug tracking-tight">
                                                {liveClass.title || "Special Live Session"}
                                            </h3>
                                            {liveClass.description && (
                                                <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">
                                                    {liveClass.description}
                                                </p>
                                            )}
                                        </div>

                                        {/* Teacher Info Avatar Card */}
                                        <div className="flex items-center gap-3 bg-slate-50 p-2.5 rounded-2xl border border-slate-200/80">
                                            <div className="relative shrink-0">
                                                <div className="w-10 h-10 rounded-full p-0.5 bg-gradient-to-tr from-teal-500 to-cyan-500 shadow-sm">
                                                    <img
                                                        src={liveClass.teacherPhotoUrl || "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=300"}
                                                        alt={liveClass.teacherName || "Teacher"}
                                                        className="w-full h-full object-cover rounded-full bg-white"
                                                    />
                                                </div>
                                            </div>
                                            <div className="space-y-0.5">
                                                <span className="text-[10px] font-bold uppercase tracking-widest text-teal-600">
                                                    Faculty Host
                                                </span>
                                                <h4 className="font-extrabold text-xs sm:text-sm text-slate-900">
                                                    {liveClass.teacherName || "Senior Faculty"}
                                                </h4>
                                                <p className="text-[11px] text-slate-500 font-medium">
                                                    {liveClass.teacherSubject || "Subject Expert"}
                                                </p>
                                            </div>
                                        </div>

                                        {/* Schedule info */}
                                        {(liveClass.scheduledDate || liveClass.scheduledTime || liveClass.scheduledTimeText) && (
                                            <div className="flex items-center gap-2 text-xs font-semibold text-teal-800 bg-teal-50 border border-teal-200/80 px-3 py-1.5 rounded-lg">
                                                <Clock className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                                                <span>
                                                    {liveClass.scheduledDate ? new Date(liveClass.scheduledDate).toLocaleDateString() : ""}
                                                    {liveClass.scheduledDate && liveClass.scheduledTime ? " @ " : ""}
                                                    {liveClass.scheduledTime ? liveClass.scheduledTime : ""}
                                                    {(!liveClass.scheduledDate && !liveClass.scheduledTime) ? liveClass.scheduledTimeText : ""}
                                                </span>
                                            </div>
                                        )}

                                        {/* Join CTA Button */}
                                        <div className="pt-1 space-y-2">
                                            <button
                                                type="button"
                                                onClick={() => handleJoinClick(liveClass)}
                                                className="w-full py-3.5 px-6 rounded-xl bg-gradient-to-r from-cyan-500 to-sky-500 hover:from-cyan-600 hover:to-sky-600 text-white font-black text-sm sm:text-base flex items-center justify-center gap-2 shadow-[0_14px_30px_rgba(14,165,233,0.28)] hover:shadow-[0_18px_34px_rgba(14,165,233,0.34)] hover:scale-[1.01] active:scale-[0.99] transition-all"
                                            >
                                                <Video className="w-4 h-4 sm:w-5 sm:h-5 animate-pulse" />
                                                JOIN LIVE CLASS NOW
                                                <ExternalLink className="w-3.5 h-3.5 ml-0.5" />
                                            </button>

                                            {!isAlreadyRegistered && (
                                                <p className="text-[11px] text-center text-slate-500 font-medium flex items-center justify-center gap-1.5">
                                                    <ShieldCheck className="w-3.5 h-3.5 text-cyan-600 inline" />
                                                    Quick Email & Phone verification required to join
                                                </p>
                                            )}
                                        </div>

                                        <div className="text-center">
                                            <button
                                                onClick={handleDismiss}
                                                className="text-xs text-slate-400 hover:text-slate-700 transition-colors font-medium"
                                            >
                                                Dismiss for now
                                            </button>
                                        </div>
                                    </div>
                                ) : (
                                    /* --- STEP 2: UNREGISTERED USER PROMPT (EMAIL & PHONE) --- */
                                    <div className="space-y-4">
                                        <div className="flex items-center justify-between bg-slate-50 p-3 rounded-2xl border border-slate-200">
                                            <div className="min-w-0 flex-1 pr-2">
                                                <span className="text-[9px] font-black uppercase tracking-widest text-teal-600 block mb-0.5">Joining Live Class</span>
                                                <h4 className="font-extrabold text-xs text-slate-900 truncate">{liveClass.title}</h4>
                                                {(liveClass.scheduledDate || liveClass.scheduledTime) ? (
                                                    <p className="text-[10px] text-slate-500 font-semibold mt-0.5 flex items-center gap-1">
                                                        <Clock className="w-3 h-3 text-teal-600" />
                                                        {liveClass.scheduledDate ? new Date(liveClass.scheduledDate).toLocaleDateString() : ""}
                                                        {liveClass.scheduledDate && liveClass.scheduledTime ? " @ " : ""}
                                                        {liveClass.scheduledTime || ""}
                                                    </p>
                                                ) : (
                                                    liveClass.scheduledTimeText && (
                                                        <p className="text-[10px] text-slate-500 font-semibold mt-0.5 flex items-center gap-1">
                                                            <Clock className="w-3 h-3 text-teal-600" />
                                                            {liveClass.scheduledTimeText}
                                                        </p>
                                                    )
                                                )}
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => setShowRegisterForm(false)}
                                                className="px-2.5 py-1.5 rounded-xl bg-slate-200/80 text-slate-700 hover:bg-slate-300 transition-all text-[11px] font-bold flex items-center gap-1 shrink-0"
                                                title="Back to class info"
                                            >
                                                <ArrowLeft className="w-3.5 h-3.5" />
                                                Back
                                            </button>
                                        </div>

                                        {/* Class Details summary inside step 2 */}
                                        <div className="px-1 space-y-1.5 border-b border-slate-100 pb-3">
                                            {liveClass.description && (
                                                <p className="text-[11px] text-slate-600 leading-relaxed font-medium line-clamp-2">
                                                    {liveClass.description}
                                                </p>
                                            )}
                                            {liveClass.teacherName && (
                                                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">
                                                    🎓 Host: <span className="text-slate-800">{liveClass.teacherName}</span> {liveClass.teacherSubject && `• ${liveClass.teacherSubject}`}
                                                </p>
                                            )}
                                        </div>

                                        {formError && (
                                            <div className="p-2.5 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">
                                                {formError}
                                            </div>
                                        )}

                                        <form onSubmit={handleRegisterSubmit} className="space-y-3">
                                            {/* Full Name (Required) */}
                                            <div>
                                                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-700 mb-1">
                                                    Full Name <span className="text-red-500">*</span>
                                                </label>
                                                <div className="relative">
                                                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                                                        <User className="w-3.5 h-3.5" />
                                                    </div>
                                                    <input
                                                        type="text"
                                                        name="name"
                                                        required
                                                        value={guestData.name}
                                                        onChange={handleInputChange}
                                                        placeholder="e.g. Rahul Sharma"
                                                        className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-900 placeholder-slate-400 focus:bg-white focus:border-cyan-600 focus:ring-1 focus:ring-cyan-600 transition-all"
                                                    />
                                                </div>
                                            </div>

                                            {/* Gmail / Email (Required) */}
                                            <div>
                                                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-700 mb-1">
                                                    Gmail / Email Address <span className="text-red-500">*</span>
                                                </label>
                                                <div className="relative">
                                                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                                                        <Mail className="w-3.5 h-3.5" />
                                                    </div>
                                                    <input
                                                        type="email"
                                                        name="email"
                                                        required
                                                        value={guestData.email}
                                                        onChange={handleInputChange}
                                                        placeholder="yourname@gmail.com"
                                                        className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-900 placeholder-slate-400 focus:bg-white focus:border-cyan-600 focus:ring-1 focus:ring-cyan-600 transition-all"
                                                    />
                                                </div>
                                            </div>

                                            {/* Phone Number (Required) */}
                                            <div>
                                                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-700 mb-1">
                                                    Mobile / Phone Number <span className="text-red-500">*</span>
                                                </label>
                                                <div className="relative">
                                                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                                                        <Phone className="w-3.5 h-3.5" />
                                                    </div>
                                                    <input
                                                        type="tel"
                                                        name="phoneNumber"
                                                        required
                                                        value={guestData.phoneNumber}
                                                        onChange={handleInputChange}
                                                        placeholder="+91 9876543210"
                                                        className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-900 placeholder-slate-400 focus:bg-white focus:border-cyan-600 focus:ring-1 focus:ring-cyan-600 transition-all"
                                                    />
                                                </div>
                                            </div>

                                            {/* Submit Button */}
                                            <button
                                                type="submit"
                                                disabled={submitting}
                                                className="w-full py-3.5 px-6 rounded-xl bg-gradient-to-r from-cyan-500 to-sky-500 hover:from-cyan-600 hover:to-sky-600 text-white font-black text-xs sm:text-sm flex items-center justify-center gap-2 shadow-[0_14px_30px_rgba(14,165,233,0.28)] hover:shadow-[0_18px_34px_rgba(14,165,233,0.34)] hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50 transition-all"
                                            >
                                                {submitting ? (
                                                    <>
                                                        <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                                        Connecting...
                                                    </>
                                                ) : (
                                                    <>
                                                        <Video className="w-3.5 h-3.5 animate-pulse" />
                                                        JOIN NOW
                                                        <ExternalLink className="w-3.5 h-3.5 ml-0.5" />
                                                    </>
                                                )}
                                            </button>
                                        </form>

                                        <div className="text-center">
                                            <button
                                                onClick={handleDismiss}
                                                className="text-xs text-slate-400 hover:text-slate-700 transition-colors font-medium"
                                            >
                                                Dismiss for now
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* --- RIGHT COLUMN: FULL CRISP VISIBLE POSTER IMAGE --- */}
                            <div className="w-full md:w-5/12 h-64 sm:h-80 md:h-auto min-h-[260px] md:min-h-[400px] relative bg-slate-50 overflow-hidden flex items-center justify-center group shrink-0 border-b md:border-b-0 md:border-l border-slate-200">
                                {liveClass.bannerImageUrl ? (
                                    <img
                                        src={liveClass.bannerImageUrl}
                                        alt="Live Class Poster"
                                        className="w-full h-full object-contain transition-transform duration-500 group-hover:scale-[1.02]"
                                    />
                                ) : (
                                    <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center text-slate-400 space-y-2">
                                        <Video className="w-10 h-10 text-teal-600/40" />
                                        <p className="text-xs font-bold text-slate-600">{liveClass.title}</p>
                                    </div>
                                )}
                                <div className="absolute top-3 left-3 sm:top-4 sm:left-4 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/90 text-slate-800 text-[10px] font-bold uppercase tracking-wider backdrop-blur-md border border-slate-200 shadow-sm">
                                    <Radio className="w-3 h-3 text-red-500 animate-pulse" />
                                    Live Stream
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

export default LiveClassPopup;

