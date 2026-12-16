import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";

/**
 * Custom glass-styled dropdown replacing native <select> elements.
 * Supports string/number options or { value, label } objects.
 */
const CustomSelect = ({
    value,
    onChange,
    options = [],
    placeholder = "Select an option",
    icon: LeftIcon = null,
    placement = "bottom",
    size = "md",
    disabled = false,
    className = "",
    buttonClassName = "",
}) => {
    const [open, setOpen] = useState(false);
    const containerRef = useRef(null);

    const normalizedOptions = options.map((opt) =>
        typeof opt === "object" && opt !== null
            ? { value: opt.value, label: opt.label }
            : { value: opt, label: String(opt) }
    );

    const selectedOption = normalizedOptions.find(
        (opt) => String(opt.value) === String(value)
    );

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

    const handleSelect = (optionValue) => {
        onChange(optionValue);
        setOpen(false);
    };

    const paddingClass =
        size === "sm"
            ? LeftIcon
                ? "pl-8 pr-8 py-1.5 text-xs rounded-lg"
                : "px-3 py-1.5 pr-8 text-xs rounded-lg"
            : LeftIcon
                ? "pl-10 pr-9 py-2.5 text-sm rounded-2xl"
                : "px-4 pr-9 py-2.5 text-sm rounded-2xl";

    const menuPositionClass =
        placement === "top"
            ? "bottom-full mb-2 origin-bottom"
            : "top-full mt-2 origin-top";

    return (
        <div ref={containerRef} className={`relative ${className}`}>
            <button
                type="button"
                disabled={disabled}
                onClick={() => !disabled && setOpen((prev) => !prev)}
                aria-haspopup="listbox"
                aria-expanded={open}
                className={`w-full flex items-center justify-between gap-2 border border-[#CBE0F7] bg-white/85 backdrop-blur-md text-left font-semibold transition-all focus:outline-none focus:ring-2 focus:ring-[#1F5A96]/25 focus:border-[#1F5A96] ${
                    open ? "border-[#1F5A96] ring-2 ring-[#1F5A96]/20 bg-white" : "hover:border-[#3495E6] hover:bg-white"
                } ${disabled ? "opacity-60 cursor-not-allowed" : "cursor-pointer"} ${paddingClass} ${buttonClassName}`}
            >
                {LeftIcon && (
                    <LeftIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#3D6898] pointer-events-none" />
                )}
                <span className={`truncate ${selectedOption ? "text-[#0B1F3A]" : "text-[#3B4E66]/70"}`}>
                    {selectedOption ? selectedOption.label : placeholder}
                </span>
                <ChevronDown
                    className={`w-4 h-4 text-[#1F5A96] shrink-0 transition-transform duration-200 ${
                        open ? "rotate-180" : ""
                    }`}
                />
            </button>

            {open && (
                <div
                    role="listbox"
                    className={`absolute left-0 right-0 z-[120] min-w-[160px] rounded-2xl border border-[#CBE0F7] bg-white/95 backdrop-blur-xl shadow-xl shadow-[#0D356E]/10 p-1.5 max-h-60 overflow-y-auto custom-scrollbar animate-in fade-in zoom-in-95 duration-150 ${menuPositionClass}`}
                >
                    {normalizedOptions.length === 0 ? (
                        <div className="px-3 py-2 text-xs text-[#3B4E66] text-center">
                            No options available
                        </div>
                    ) : (
                        normalizedOptions.map((opt) => {
                            const isSelected = String(opt.value) === String(value);
                            return (
                                <button
                                    key={String(opt.value)}
                                    type="button"
                                    role="option"
                                    aria-selected={isSelected}
                                    onClick={() => handleSelect(opt.value)}
                                    className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-left text-sm font-medium transition-colors ${
                                        isSelected
                                            ? "bg-[#EEF6FF] text-[#1F5A96] font-bold"
                                            : "text-[#0B1F3A] hover:bg-[#F5F9FF] hover:text-[#1F5A96]"
                                    }`}
                                >
                                    <span className="truncate">{opt.label}</span>
                                    {isSelected && <Check className="w-4 h-4 text-[#1F5A96] shrink-0" />}
                                </button>
                            );
                        })
                    )}
                </div>
            )}
        </div>
    );
};

export default CustomSelect;
