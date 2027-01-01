import { useState } from "react";
import { useAuth } from "../../../context/AuthContext";
import { Mail, Lock, Loader2, ShieldCheck, Eye, EyeOff, GraduationCap, BookOpen, BarChart3 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import apiClient from "../../../api/apiClient";
import { toast } from "react-hot-toast";

const AdminAuth = () => {
    const { login, updateUser } = useAuth();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState("");
    const [successMsg, setSuccessMsg] = useState("");
    const [resetMode, setResetMode] = useState(null); // null | 'forgot' | 'verify-otp' | 'reset'
    const [resetData, setResetData] = useState({
        email: "",
        otp: "",
        newPassword: "",
        confirmPassword: "",
    });
    const [formData, setFormData] = useState({
        email: "",
        password: "",
    });

    const handleSendResetOtp = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError("");
        try {
            await apiClient("/auth/forgot-password", {
                method: "POST",
                body: { email: resetData.email },
            });
            toast.success("Reset OTP sent to your email!");
            setResetMode("verify-otp");
        } catch (err) {
            const msg = typeof err === "string" ? err : err?.message || "Failed to send reset OTP";
            setError(msg);
            toast.error(msg);
        } finally {
            setLoading(false);
        }
    };

    const handleVerifyResetOtp = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError("");
        try {
            await apiClient("/auth/verify-reset-otp", {
                method: "POST",
                body: { email: resetData.email, otp: resetData.otp },
            });
            toast.success("OTP verified! Now set your new password.");
            setResetMode("reset");
        } catch (err) {
            const msg = typeof err === "string" ? err : err?.message || "Invalid or expired OTP";
            setError(msg);
            toast.error(msg);
        } finally {
            setLoading(false);
        }
    };

    const handleResetPassword = async (e) => {
        e.preventDefault();
        if (resetData.newPassword !== resetData.confirmPassword) {
            const msg = "Passwords do not match";
            setError(msg);
            toast.error(msg);
            return;
        }
        const passwordRegex = /^(?=.*[A-Za-z])(?=.*\d).{8,}$/;
        if (!passwordRegex.test(resetData.newPassword)) {
            const msg = "Password must be at least 8 characters and contain both letters and numbers";
            setError(msg);
            toast.error(msg);
            return;
        }
        setLoading(true);
        setError("");
        try {
            const res = await apiClient("/auth/reset-password", {
                method: "POST",
                body: {
                    email: resetData.email,
                    otp: resetData.otp,
                    newPassword: resetData.newPassword,
                },
            });
            const msg = res?.message || "Password reset successful. You can now sign in with your new password.";
            toast.success(msg);
            setSuccessMsg(msg);
            setResetMode(null);
            setResetData({ email: "", otp: "", newPassword: "", confirmPassword: "" });
        } catch (err) {
            const msg = typeof err === "string" ? err : err?.message || "Invalid or expired OTP";
            setError(msg);
            toast.error(msg);
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
        if (error) setError("");
        if (successMsg) setSuccessMsg("");
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError("");

        try {
            console.log("[ADMIN_AUTH] Attempting login for:", formData.email);
            const data = await apiClient("/auth/admin/login", {
                method: "POST",
                body: formData,
            });

            console.log("[ADMIN_AUTH] Login Response Data:", data);

            if (!data || typeof data !== 'object') {
                throw new Error("Invalid response structure from server");
            }

            if (!data || typeof data.role !== 'string') {
                console.error("[ADMIN_AUTH] Invalid role received:", data?.role);
                throw new Error("Invalid login response: Role must be a string");
            }

            console.log("[ADMIN_AUTH] Successful login, role:", data.role);
            toast.success(`Welcome Master Dashboard! Authenticated as ${data.role}`);
            updateUser(data);
            navigate("/admin/dashboard");
        } catch (err) {
            console.error("[ADMIN_AUTH] Login Error:", err);
            const msg = err.message || "Failed to login. Please check your credentials.";
            setError(msg);
            toast.error(msg);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-slate-50 font-['Outfit',sans-serif]">
            {/* Left Column — Synapse Brand Panel */}
            <div className="hidden lg:flex flex-col justify-between p-12 bg-gradient-to-br from-[#0B1F3A] via-[#13386B] to-[#1F5A96] text-white relative overflow-hidden">
                {/* Subtle Ambient Glows */}
                <div className="absolute -top-24 -left-24 w-96 h-96 bg-blue-400/15 rounded-full blur-3xl pointer-events-none" />
                <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-cyan-400/10 rounded-full blur-3xl pointer-events-none" />

                {/* Top Brand */}
                <div className="relative z-10 flex items-center gap-3.5">
                    <img src="/y-admin-192.png" alt="Synapse Admin" className="w-12 h-12 object-contain shrink-0" />
                    <div>
                        <p className="text-lg font-bold tracking-tight">Synapse Edu Hub</p>
                        <p className="text-xs text-blue-200 uppercase tracking-widest font-semibold">Admin Command Center</p>
                    </div>
                </div>

                {/* Middle Headline & Highlights */}
                <div className="relative z-10 max-w-md space-y-6">
                    <h2 className="text-4xl font-extrabold leading-tight tracking-tight">
                        Manage your entire learning ecosystem in one place.
                    </h2>
                    <p className="text-blue-100/85 text-sm leading-relaxed">
                        Create classrooms, publish module-wise recorded courses, schedule exams, and track student progress securely.
                    </p>

                    <div className="space-y-3 pt-2">
                        {[
                            { icon: GraduationCap, title: "Classrooms & Batches", desc: "Assign students, teachers & live classes" },
                            { icon: BookOpen, title: "Recorded Courses", desc: "Module-wise videos, PDFs, notes & mini-MCQs" },
                            { icon: BarChart3, title: "Exams & Analytics", desc: "Global tests, reports & audit logs" },
                        ].map((item) => (
                            <div
                                key={item.title}
                                className="flex items-center gap-3.5 p-3.5 rounded-2xl bg-white/10 border border-white/15 backdrop-blur-sm"
                            >
                                <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
                                    <item.icon className="w-4 h-4 text-blue-100" />
                                </div>
                                <div>
                                    <p className="text-sm font-bold text-white">{item.title}</p>
                                    <p className="text-xs text-blue-100/80">{item.desc}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Bottom Footer */}
                <div className="relative z-10 flex items-center justify-between text-xs text-blue-200/75">
                    <span>© {new Date().getFullYear()} Synapse Edu Hub</span>
                    <span className="flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                        Protected Admin Portal
                    </span>
                </div>
            </div>

            {/* Right Column — Login Form */}
            <div className="flex items-center justify-center p-6 sm:p-10 bg-slate-50">
                <div className="w-full max-w-md bg-white rounded-3xl border border-[#CBE0F7]/80 shadow-xl shadow-slate-200/60 p-8 sm:p-10">
                    {/* Mobile Brand Header */}
                    <div className="flex flex-col items-center text-center mb-8">
                        <div className="lg:hidden w-16 h-16 rounded-2xl bg-[#EEF6FF] border border-[#CBE0F7] flex items-center justify-center p-2.5 mb-4">
                            <img
                                src="/y-admin-192.png"
                                alt="Synapse Logo"
                                className="w-full h-full object-contain"
                                onError={(e) => {
                                    e.target.style.display = "none";
                                    e.target.nextSibling.style.display = "block";
                                }}
                            />
                            <ShieldCheck className="w-8 h-8 text-[#1F5A96] hidden" />
                        </div>
                        <span className="px-3 py-1 rounded-full bg-[#EEF6FF] border border-[#CBE0F7] text-[#1F5A96] text-[11px] font-bold uppercase tracking-wider mb-3">
                            Administrator Access
                        </span>
                        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0B1F3A] tracking-tight">
                            {resetMode === "forgot"
                                ? "Forgot Password"
                                : resetMode === "verify-otp"
                                    ? "Verify Reset OTP"
                                    : resetMode === "reset"
                                        ? "Set New Password"
                                        : "Welcome back"}
                        </h1>
                        <p className="text-sm text-slate-500 mt-1.5">
                            {resetMode === "forgot"
                                ? "Enter your admin email to receive a 6-digit reset OTP."
                                : resetMode === "verify-otp"
                                    ? `Enter the 6-digit OTP sent to ${resetData.email}`
                                    : resetMode === "reset"
                                        ? "Create a strong new password for your admin account."
                                        : "Sign in with your admin credentials to continue."}
                        </p>
                    </div>

                    {/* Success Box */}
                    {successMsg && (
                        <div className="mb-5 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm text-center font-medium">
                            {successMsg}
                        </div>
                    )}

                    {/* Error Box */}
                    {error && (
                        <div className="mb-5 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm text-center font-medium">
                            {error}
                        </div>
                    )}

                    {/* Form */}
                    {resetMode === "forgot" ? (
                        <form onSubmit={handleSendResetOtp} className="space-y-5">
                            <div>
                                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
                                    Email Address
                                </label>
                                <div className="relative">
                                    <Mail size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                                    <input
                                        type="email"
                                        required
                                        disabled={loading}
                                        placeholder="admin@synapseeduhub.com"
                                        value={resetData.email}
                                        onChange={(e) => setResetData({ ...resetData, email: e.target.value })}
                                        className="w-full h-12 pl-11 pr-4 bg-slate-50 border border-slate-200 rounded-xl text-sm text-[#0B1F3A] focus:outline-none focus:bg-white focus:border-[#1F5A96] focus:ring-2 focus:ring-[#1F5A96]/20"
                                    />
                                </div>
                            </div>
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full h-12 rounded-xl bg-[#1F5A96] text-white text-sm font-bold hover:bg-[#164677] flex items-center justify-center shadow-md shadow-blue-100 disabled:opacity-50"
                            >
                                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Send Reset OTP"}
                            </button>
                            <div className="text-center">
                                <button
                                    type="button"
                                    onClick={() => { setError(""); setResetMode(null); }}
                                    className="text-xs font-semibold text-[#1F5A96] hover:underline"
                                >
                                    Back to Sign In
                                </button>
                            </div>
                        </form>
                    ) : resetMode === "verify-otp" ? (
                        <form onSubmit={handleVerifyResetOtp} className="space-y-4">
                            <div>
                                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                                    6-Digit OTP
                                </label>
                                <input
                                    type="text"
                                    required
                                    maxLength={6}
                                    disabled={loading}
                                    placeholder="000000"
                                    value={resetData.otp}
                                    onChange={(e) => setResetData({ ...resetData, otp: e.target.value })}
                                    className="w-full h-12 px-4 bg-slate-50 border border-slate-200 rounded-xl text-center text-lg font-bold tracking-widest text-[#0B1F3A] focus:outline-none focus:bg-white focus:border-[#1F5A96]"
                                />
                            </div>
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full h-12 rounded-xl bg-[#1F5A96] text-white text-sm font-bold hover:bg-[#164677] flex items-center justify-center shadow-md shadow-blue-100 disabled:opacity-50"
                            >
                                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Verify OTP"}
                            </button>
                            <div className="text-center">
                                <button
                                    type="button"
                                    onClick={() => { setError(""); setResetMode(null); }}
                                    className="text-xs font-semibold text-[#1F5A96] hover:underline"
                                >
                                    Back to Sign In
                                </button>
                            </div>
                        </form>
                    ) : resetMode === "reset" ? (
                        <form onSubmit={handleResetPassword} className="space-y-4">
                            <div>
                                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                                    New Password
                                </label>
                                <input
                                    type="password"
                                    required
                                    disabled={loading}
                                    placeholder="Min 8 chars, letters & numbers"
                                    value={resetData.newPassword}
                                    onChange={(e) => setResetData({ ...resetData, newPassword: e.target.value })}
                                    className="w-full h-12 px-4 bg-slate-50 border border-slate-200 rounded-xl text-sm text-[#0B1F3A] focus:outline-none focus:bg-white focus:border-[#1F5A96]"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                                    Confirm New Password
                                </label>
                                <input
                                    type="password"
                                    required
                                    disabled={loading}
                                    placeholder="Repeat new password"
                                    value={resetData.confirmPassword}
                                    onChange={(e) => setResetData({ ...resetData, confirmPassword: e.target.value })}
                                    className="w-full h-12 px-4 bg-slate-50 border border-slate-200 rounded-xl text-sm text-[#0B1F3A] focus:outline-none focus:bg-white focus:border-[#1F5A96]"
                                />
                            </div>
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full h-12 rounded-xl bg-[#1F5A96] text-white text-sm font-bold hover:bg-[#164677] flex items-center justify-center shadow-md shadow-blue-100 disabled:opacity-50"
                            >
                                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Reset Password"}
                            </button>
                            <div className="text-center">
                                <button
                                    type="button"
                                    onClick={() => { setError(""); setResetMode(null); }}
                                    className="text-xs font-semibold text-[#1F5A96] hover:underline"
                                >
                                    Back to Sign In
                                </button>
                            </div>
                        </form>
                    ) : (
                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
                                Email Address
                            </label>
                            <div className="relative">
                                <Mail
                                    size={18}
                                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                                />
                                <input
                                    type="email"
                                    name="email"
                                    placeholder="admin@synapseeduhub.com"
                                    required
                                    disabled={loading}
                                    value={formData.email}
                                    onChange={handleChange}
                                    className="w-full h-12 pl-11 pr-4 bg-slate-50 border border-slate-200 rounded-xl text-sm text-[#0B1F3A] placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#1F5A96] focus:ring-2 focus:ring-[#1F5A96]/20 transition-all disabled:opacity-50"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
                                Password
                            </label>
                            <div className="relative">
                                <Lock
                                    size={18}
                                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                                />
                                <input
                                    type={showPassword ? "text" : "password"}
                                    name="password"
                                    placeholder="••••••••"
                                    required
                                    disabled={loading}
                                    value={formData.password}
                                    onChange={handleChange}
                                    className="w-full h-12 pl-11 pr-11 bg-slate-50 border border-slate-200 rounded-xl text-sm text-[#0B1F3A] placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#1F5A96] focus:ring-2 focus:ring-[#1F5A96]/20 transition-all disabled:opacity-50"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword((prev) => !prev)}
                                    disabled={loading}
                                    aria-label={showPassword ? "Hide password" : "Show password"}
                                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#1F5A96] transition-colors focus:outline-none disabled:opacity-50"
                                >
                                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                            </div>
                        </div>

                        <div className="flex justify-end -mt-2">
                            <button
                                type="button"
                                disabled={loading}
                                onClick={() => {
                                    setError("");
                                    setResetData((prev) => ({ ...prev, email: formData.email || "" }));
                                    setResetMode("forgot");
                                }}
                                className="text-xs font-semibold text-[#1F5A96] hover:underline"
                            >
                                Forgot Password?
                            </button>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full h-12 rounded-xl bg-[#1F5A96] text-white text-sm font-bold hover:bg-[#164677] focus:ring-4 focus:ring-[#1F5A96]/20 active:scale-[0.99] transition-all disabled:opacity-50 disabled:pointer-events-none flex items-center justify-center shadow-md shadow-blue-100"
                        >
                            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Sign In to Admin Portal"}
                        </button>
                    </form>
                    )}

                    <div className="mt-6 pt-5 border-t border-slate-100 text-center">
                        <p className="text-[11px] text-slate-400 tracking-wider uppercase flex items-center justify-center gap-1.5 font-semibold">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                            Secure • Encrypted Connection
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminAuth;