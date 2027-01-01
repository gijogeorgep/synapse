import { ChevronLeft, ChevronRight } from "lucide-react";

/**
 * Reusable pagination bar for Teacher portal grids and tables.
 */
const Pagination = ({
    currentPage,
    totalItems,
    itemsPerPage,
    onPageChange,
    itemLabel = "items",
    compact = false,
}) => {
    const totalPages = Math.ceil(totalItems / itemsPerPage);
    if (totalPages <= 1) return null;

    const start = (currentPage - 1) * itemsPerPage + 1;
    const end = Math.min(currentPage * itemsPerPage, totalItems);

    const getPageNumbers = () => {
        if (totalPages <= 5) {
            return Array.from({ length: totalPages }, (_, i) => i + 1);
        }
        let startPage = Math.max(1, currentPage - 2);
        let endPage = Math.min(totalPages, startPage + 4);
        if (endPage - startPage < 4) {
            startPage = Math.max(1, endPage - 4);
        }
        return Array.from({ length: endPage - startPage + 1 }, (_, i) => startPage + i);
    };

    return (
        <div
            className={`flex flex-col sm:flex-row items-center justify-between gap-3 ${
                compact
                    ? "px-4 py-3 border-t border-slate-100 bg-slate-50/50"
                    : "glass-panel px-5 py-3.5 rounded-2xl border-[#DCE7F5]"
            }`}
        >
            <p className="text-xs font-semibold text-[#3B4E66]">
                Showing <span className="font-bold text-[#0B1F3A]">{start}–{end}</span> of{" "}
                <span className="font-bold text-[#0B1F3A]">{totalItems}</span> {itemLabel}
            </p>

            <div className="flex items-center gap-1.5">
                <button
                    type="button"
                    onClick={() => onPageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                    aria-label="Previous page"
                    className="w-8 h-8 rounded-xl border border-[#CBE0F7] bg-white text-[#3B4E66] hover:bg-[#EEF6FF] hover:text-[#1F5A96] disabled:opacity-40 disabled:pointer-events-none flex items-center justify-center transition-colors"
                >
                    <ChevronLeft className="w-4 h-4" />
                </button>

                {getPageNumbers().map((page) => (
                    <button
                        key={page}
                        type="button"
                        onClick={() => onPageChange(page)}
                        className={`w-8 h-8 rounded-xl text-xs font-bold transition-all ${
                            currentPage === page
                                ? "bg-[#1F5A96] text-white shadow-sm"
                                : "bg-white border border-[#DCE7F5] text-[#3B4E66] hover:bg-[#EEF6FF] hover:text-[#1F5A96]"
                        }`}
                    >
                        {page}
                    </button>
                ))}

                <button
                    type="button"
                    onClick={() => onPageChange(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    aria-label="Next page"
                    className="w-8 h-8 rounded-xl border border-[#CBE0F7] bg-white text-[#3B4E66] hover:bg-[#EEF6FF] hover:text-[#1F5A96] disabled:opacity-40 disabled:pointer-events-none flex items-center justify-center transition-colors"
                >
                    <ChevronRight className="w-4 h-4" />
                </button>
            </div>
        </div>
    );
};

export default Pagination;
