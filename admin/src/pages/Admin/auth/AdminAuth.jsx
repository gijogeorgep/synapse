import { useState } from "react";
import { useAuth } from "../../../context/AuthContext";
import { Mail, Lock, Loader2, ArrowLeft, ShieldCheck, Eye, EyeOff } from "lucide-react";
import { useNavigate } from "react-router-dom";
import apiClient from "../../../api/apiClient";
import { toast } from "react-hot-toast";

const AdminAuth = () => {
    const { login, updateUser } = useAuth();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState("");
    const [formData, setFormData] = useState({
        email: "",
        password: "",
    });

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
        if (error) setError("");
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
        <div className="relative min-h-screen bg-[#030712] bg-gradient-to-b from-[#030712] via-[#0b1528] to-[#030712] flex items-center justify-center px-4 font-['Outfit',sans-serif] overflow-hidden">
            {/* Ambient Deep Blue Glows */}
            <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-[#1F5A96]/10 blur-[120px] rounded-full pointer-events-none" />
            <div className="absolute bottom-1/4 left-1/3 w-[300px] h-[300px] bg-cyan-500/5 blur-[100px] rounded-full pointer-events-none" />

            <div className="w-full max-w-sm relative z-10">


                {/* Glassmorphism Card Container */}
                <div className="backdrop-blur-xl bg-white/[0.02] border border-white/[0.08] rounded-3xl p-8 shadow-[0_8px_32px_0_rgba(0,0,0,0.5)] shadow-blue-950/20 relative before:absolute before:inset-0 before:rounded-3xl before:bg-gradient-to-b before:from-white/[0.04] before:to-transparent before:pointer-events-none">

                    {/* Header/Logo */}
                    <div className="text-center mb-8">
                        {/* Logo Block */}
                        <div className="flex items-center justify-center mb-5 group">
                            <img
                                src="/y-admin-512.png"
                                alt="Synapse Logo"
                                className="w-12 h-12 object-contain opacity-90 group-hover:scale-105 transition-transform duration-300 filter drop-shadow-[0_0_15px_rgba(59,130,246,0.3)]"
                                onError={(e) => {
                                    // Fallback if image isn't found
                                    e.target.style.display = 'none';
                                    e.target.nextSibling.style.display = 'block';
                                }}
                            />
                            <ShieldCheck className="w-12 h-12 text-blue-400 hidden drop-shadow-[0_0_15px_rgba(59,130,246,0.3)]" />
                        </div>

                        <h1 className="text-2xl font-semibold tracking-tight bg-gradient-to-b from-white to-slate-300 bg-clip-text text-transparent">
                            Synapse Edu Hub
                        </h1>

                        <p className="text-xs text-blue-400/70 font-medium tracking-wider uppercase mt-2">
                            Administrator Access
                        </p>
                    </div>

                    {/* Error Box */}
                    {error && (
                        <div className="mb-5 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm text-center backdrop-blur-md animate-in fade-in zoom-in-95 duration-200">
                            {error}
                        </div>
                    )}

                    {/* Form */}
                    <form onSubmit={handleSubmit} className="space-y-5">
                        {/* Email Input */}
                        <div>
                            <label className="block text-xs text-slate-400 font-medium mb-2 pl-1">
                                Email Address
                            </label>

                            <div className="relative group">
                                <Mail
                                    size={18}
                                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-blue-400 transition-colors"
                                />

                                <input
                                    type="email"
                                    name="email"
                                    placeholder="admin@synapse.com"
                                    required
                                    disabled={loading}
                                    value={formData.email}
                                    onChange={handleChange}
                                    className="w-full h-12 pl-11 pr-4 bg-white/[0.03] border border-white/[0.08] rounded-xl text-white placeholder:text-slate-600 focus:outline-none focus:border-blue-500/40 focus:bg-blue-950/[0.15] focus:shadow-[0_0_15px_rgba(59,130,246,0.1)] transition-all duration-300 disabled:opacity-50"
                                />
                            </div>
                        </div>

                        {/* Password Input */}
                        <div>
                            <label className="block text-xs text-slate-400 font-medium mb-2 pl-1">
                                Password
                            </label>

                            <div className="relative group">
                                <Lock
                                    size={18}
                                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-blue-400 transition-colors"
                                />

                                <input
                                    type={showPassword ? "text" : "password"}
                                    name="password"
                                    placeholder="••••••••"
                                    required
                                    disabled={loading}
                                    value={formData.password}
                                    onChange={handleChange}
                                    className="w-full h-12 pl-11 pr-11 bg-white/[0.03] border border-white/[0.08] rounded-xl text-white placeholder:text-slate-600 focus:outline-none focus:border-blue-500/40 focus:bg-blue-950/[0.15] focus:shadow-[0_0_15px_rgba(59,130,246,0.1)] transition-all duration-300 disabled:opacity-50"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword((prev) => !prev)}
                                    disabled={loading}
                                    aria-label={showPassword ? "Hide password" : "Show password"}
                                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors focus:outline-none disabled:opacity-50"
                                >
                                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                            </div>
                        </div>

                        {/* Submit Button */}
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full h-12 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-medium hover:from-blue-500 hover:to-indigo-500 focus:ring-2 focus:ring-blue-500/20 active:scale-[0.99] transition-all duration-200 disabled:opacity-50 disabled:pointer-events-none flex items-center justify-center shadow-lg shadow-blue-600/20"
                        >
                            {loading ? (
                                <Loader2 className="w-5 h-5 animate-spin" />
                            ) : (
                                "Authenticate"
                            )}
                        </button>
                    </form>

                    {/* Footer Guard */}
                    <div className="mt-6 text-center">
                        <p className="text-[10px] text-slate-500 tracking-widest uppercase flex items-center justify-center gap-1.5">
                            <span className="w-1 h-1 rounded-full bg-emerald-500 animate-pulse"></span>
                            Secure • Encrypted Connection
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminAuth;