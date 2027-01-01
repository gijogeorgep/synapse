import { useState, useEffect, useRef } from "react";
import { Clock } from "lucide-react";

const HOURS = Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, "0"));
const MINUTES = Array.from({ length: 12 }, (_, i) => String(i * 5).padStart(2, "0"));

const parse24h = (val) => {
  if (!val || !val.includes(":")) return { hour12: "09", minute: "00", period: "AM" };
  const [hStr, mStr] = val.split(":");
  const h24 = parseInt(hStr, 10);
  const m = parseInt(mStr, 10);
  if (Number.isNaN(h24) || Number.isNaN(m)) return { hour12: "09", minute: "00", period: "AM" };
  const period = h24 >= 12 ? "PM" : "AM";
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return {
    hour12: String(h12).padStart(2, "0"),
    minute: String(m).padStart(2, "0"),
    period,
  };
};

const to24h = (hour12, minute, period) => {
  let h = parseInt(hour12, 10);
  if (period === "AM" && h === 12) h = 0;
  if (period === "PM" && h !== 12) h += 12;
  return `${String(h).padStart(2, "0")}:${minute}`;
};

const CustomTimePicker = ({ value, onChange, placeholder = "Select time" }) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);
  const { hour12, minute, period } = parse24h(value);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    if (isOpen) document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen]);

  const updateTime = (nextH, nextM, nextP) => {
    onChange(to24h(nextH, nextM, nextP));
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-cyan-500 outline-none transition-all text-sm font-bold text-slate-700 flex items-center justify-between gap-2 hover:bg-slate-50 cursor-pointer"
      >
        <span className={value ? "text-slate-800" : "text-slate-400 font-medium"}>
          {value ? `${hour12}:${minute} ${period}` : placeholder}
        </span>
        <Clock className="w-4 h-4 text-slate-400 shrink-0" />
      </button>

      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-[110] sm:hidden"
            onClick={() => setIsOpen(false)}
          />
          <div className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[264px] sm:w-60 sm:absolute sm:left-0 sm:top-full sm:translate-x-0 sm:translate-y-0 sm:mt-1.5 bg-white border border-slate-200 rounded-2xl shadow-xl z-[120] p-3 animate-in fade-in zoom-in-95 duration-150">
          <div className="grid grid-cols-3 gap-2">
            {/* Hours */}
            <div className="max-h-44 overflow-y-auto space-y-1 pr-1">
              <p className="text-[10px] font-bold text-slate-400 uppercase text-center mb-1">Hr</p>
              {HOURS.map((h) => (
                <button
                  key={h}
                  type="button"
                  onClick={() => updateTime(h, minute, period)}
                  className={`w-full py-1.5 rounded-lg text-xs font-bold transition-colors ${
                    value && hour12 === h
                      ? "bg-cyan-600 text-white"
                      : "text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  {h}
                </button>
              ))}
            </div>

            {/* Minutes */}
            <div className="max-h-44 overflow-y-auto space-y-1 pr-1">
              <p className="text-[10px] font-bold text-slate-400 uppercase text-center mb-1">Min</p>
              {MINUTES.map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => updateTime(hour12, m, period)}
                  className={`w-full py-1.5 rounded-lg text-xs font-bold transition-colors ${
                    value && minute === m
                      ? "bg-cyan-600 text-white"
                      : "text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>

            {/* AM / PM */}
            <div className="space-y-1.5">
              <p className="text-[10px] font-bold text-slate-400 uppercase text-center mb-1">AM/PM</p>
              {["AM", "PM"].map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => updateTime(hour12, minute, p)}
                  className={`w-full py-2 rounded-lg text-xs font-bold transition-colors ${
                    value && period === p
                      ? "bg-cyan-600 text-white"
                      : "text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  {p}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="w-full py-1.5 mt-2 rounded-lg text-[11px] font-bold text-cyan-700 bg-cyan-50 hover:bg-cyan-100"
              >
                Done
              </button>
            </div>
          </div>
        </div>
        </>
      )}
    </div>
  );
};

export default CustomTimePicker;
