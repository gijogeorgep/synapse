import { useEffect, useRef, useState } from "react";
import { Clock } from "lucide-react";

/**
 * Custom frosted-glass 12-hour time picker that reads/writes "HH:mm" (24-hour) strings.
 */
const CustomTimePicker = ({
    value = "",
    onChange,
    placeholder = "Select time",
    required = false,
    className = "",
}) => {
    const [open, setOpen] = useState(false);
    const containerRef = useRef(null);

    const parse24h = (val) => {
        if (!val || !val.includes(":")) {
            return { hour12: 9, minute: 0, period: "AM" };
        }
        const [hStr, mStr] = val.split(":");
        const h24 = parseInt(hStr, 10);
        const minute = parseInt(mStr, 10);
        if (Number.isNaN(h24) || Number.isNaN(minute)) {
            return { hour12: 9, minute: 0, period: "AM" };
        }
        const period = h24 >= 12 ? "PM" : "AM";
        const hour12 = h24 % 12 || 12;
        return { hour12, minute, period };
    };

    const to24h = (hour12, minute, period) => {
        let h24 = hour12 % 12;
        if (period === "PM") h24 += 12;
        return `${String(h24).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
    };

    const formatDisplay = (val) => {
        if (!val || !val.includes(":")) return "";
        const { hour12, minute, period } = parse24h(val);
        return `${String(hour12).padStart(2, "0")}:${String(minute).padStart(2, "0")} ${period}`;
    };

    const { hour12, minute, period } = parse24h(value);

    useEffect(() => {
        if (!open) return;

        const handleClickOutside = (event) => {
            if (containerRef.current && !containerRef.current.contains(event.target)) {
                setOpen(false);
            }
        };

        const handleKeyDown = (event) => {
            if (event.key === "Escape") {
                setOpen(false);
            }
        };

        document.addEventListener("mousedown", handleClickOutside);
        document.addEventListener("keydown", handleKeyDown);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
            document.removeEventListener("keydown", handleKeyDown);
        };
    }, [open]);

    const hours = [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
    const minutes = Array.from({ length: 60 }, (_, i) => i);

    const updateTime = (nextH, nextM, nextP) => {
        onChange(to24h(nextH, nextM, nextP));
    };

    return (
        <div ref={containerRef} className={`relative ${className}`}>
            {required && (
                <input
                    type="text"
                    required
                    value={value}
                    onChange={() => {}}
                    className="sr-only"
                    tabIndex={-1}
                    aria-hidden="true"
                />
            )}
            <button
                type="button"
                onClick={() => setOpen((prev) => !prev)}
                className={`w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl border border-[#CBE0F7] bg-white/85 backdrop-blur-md text-sm font-semibold transition-all focus:outline-none focus:ring-2 focus:ring-[#1F5A96]/25 focus:border-[#1F5A96] ${
                    open ? "border-[#1F5A96] ring-2 ring-[#1F5A96]/20 bg-white" : "hover:border-[#3495E6] hover:bg-white"
                }`}
            >
                <span className={value ? "text-[#0B1F3A]" : "text-[#3B4E66]/70"}>
                    {value ? formatDisplay(value) : placeholder}
                </span>
                <Clock className="w-4 h-4 text-[#1F5A96] shrink-0" />
            </button>

            {open && (
                <>
                    <div
                        className="fixed inset-0 z-[110] sm:hidden"
                        onClick={() => setOpen(false)}
                    />
                    <div className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[270px] sm:w-[240px] sm:absolute sm:left-0 sm:top-full sm:translate-x-0 sm:translate-y-0 sm:mt-2 z-[120] rounded-2xl border border-[#CBE0F7] bg-white/95 backdrop-blur-xl shadow-xl shadow-[#0D356E]/10 p-3 animate-in fade-in zoom-in-95 duration-150">
                    <div className="grid grid-cols-3 gap-1.5 text-center mb-2">
                        <span className="text-[10px] font-black text-[#3D6898] uppercase tracking-wider">Hr</span>
                        <span className="text-[10px] font-black text-[#3D6898] uppercase tracking-wider">Min</span>
                        <span className="text-[10px] font-black text-[#3D6898] uppercase tracking-wider">AM/PM</span>
                    </div>

                    <div className="grid grid-cols-3 gap-1.5">
                        {/* Hours */}
                        <div className="h-44 overflow-y-auto custom-scrollbar pr-0.5 space-y-1">
                            {hours.map((h) => {
                                const active = value && hour12 === h;
                                return (
                                    <button
                                        key={h}
                                        type="button"
                                        onClick={() => updateTime(h, minute, period)}
                                        className={`w-full py-1.5 rounded-lg text-xs font-bold transition-colors ${
                                            active
                                                ? "bg-[#1F5A96] text-white shadow-sm"
                                                : "text-[#0B1F3A] hover:bg-[#EEF6FF] hover:text-[#1F5A96]"
                                        }`}
                                    >
                                        {String(h).padStart(2, "0")}
                                    </button>
                                );
                            })}
                        </div>

                        {/* Minutes */}
                        <div className="h-44 overflow-y-auto custom-scrollbar pr-0.5 space-y-1">
                            {minutes.map((m) => {
                                const active = value && minute === m;
                                return (
                                    <button
                                        key={m}
                                        type="button"
                                        onClick={() => updateTime(hour12, m, period)}
                                        className={`w-full py-1.5 rounded-lg text-xs font-bold transition-colors ${
                                            active
                                                ? "bg-[#1F5A96] text-white shadow-sm"
                                                : "text-[#0B1F3A] hover:bg-[#EEF6FF] hover:text-[#1F5A96]"
                                        }`}
                                    >
                                        {String(m).padStart(2, "0")}
                                    </button>
                                );
                            })}
                        </div>

                        {/* AM / PM */}
                        <div className="space-y-1.5">
                            {["AM", "PM"].map((p) => {
                                const active = value && period === p;
                                return (
                                    <button
                                        key={p}
                                        type="button"
                                        onClick={() => updateTime(hour12, minute, p)}
                                        className={`w-full py-2.5 rounded-lg text-xs font-black transition-colors ${
                                            active
                                                ? "bg-[#1F5A96] text-white shadow-sm"
                                                : "bg-[#F5F9FF] text-[#0B1F3A] hover:bg-[#EEF6FF] hover:text-[#1F5A96]"
                                        }`}
                                    >
                                        {p}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    <div className="mt-3 pt-2 border-t border-[#DCE7F5] flex justify-end">
                        <button
                            type="button"
                            onClick={() => {
                                if (!value) updateTime(hour12, minute, period);
                                setOpen(false);
                            }}
                            className="px-3.5 py-1.5 rounded-lg bg-[#EEF6FF] text-[#1F5A96] text-xs font-bold hover:bg-[#E1EEFD] transition-colors"
                        >
                            Done
                        </button>
                    </div>
                </div>
                </>
            )}
        </div>
    );
};

export default CustomTimePicker;
