import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { ChevronLeft, ChevronRight, ChevronDown, Check } from 'lucide-react';

/**
 * Custom dropdown for selecting rows per page without native <select> styling
 * and without clipping inside overflow-hidden containers.
 */
const PageSizeDropdown = ({ value, options, onChange }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [menuPos, setMenuPos] = useState({ top: 0, left: 0, width: 80, openUp: true });
    const triggerRef = useRef(null);
    const menuRef = useRef(null);

    useEffect(() => {
        if (!isOpen) return;

        const updatePosition = () => {
            if (!triggerRef.current) return;
            const rect = triggerRef.current.getBoundingClientRect();
            const estimatedHeight = options.length * 36 + 12;
            const spaceBelow = window.innerHeight - rect.bottom;
            const openUp = spaceBelow < estimatedHeight + 12 && rect.top > estimatedHeight;
            setMenuPos({
                top: openUp ? rect.top - 6 : rect.bottom + 6,
                left: rect.left,
                width: Math.max(rect.width, 84),
                openUp,
            });
        };

        updatePosition();

        const handleClickOutside = (e) => {
            if (
                triggerRef.current?.contains(e.target) ||
                menuRef.current?.contains(e.target)
            ) {
                return;
            }
            setIsOpen(false);
        };

        const handleKeyDown = (e) => {
            if (e.key === 'Escape') setIsOpen(false);
        };

        document.addEventListener('mousedown', handleClickOutside);
        document.addEventListener('keydown', handleKeyDown);
        window.addEventListener('scroll', updatePosition, true);
        window.addEventListener('resize', updatePosition);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            document.removeEventListener('keydown', handleKeyDown);
            window.removeEventListener('scroll', updatePosition, true);
            window.removeEventListener('resize', updatePosition);
        };
    }, [isOpen, options.length]);

    return (
        <div className="relative">
            <button
                ref={triggerRef}
                type="button"
                onClick={() => setIsOpen((prev) => !prev)}
                aria-haspopup="listbox"
                aria-expanded={isOpen}
                className="w-20 flex items-center justify-between gap-2 px-3 py-1.5 bg-white border border-slate-200 hover:border-slate-300 rounded-xl text-slate-700 font-semibold text-xs transition-all shadow-sm outline-none focus:ring-2 focus:ring-cyan-500/20 cursor-pointer"
            >
                <span>{value}</span>
                <ChevronDown
                    className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 shrink-0 ${
                        isOpen ? 'rotate-180 text-cyan-600' : ''
                    }`}
                />
            </button>

            {isOpen &&
                createPortal(
                    <div
                        ref={menuRef}
                        role="listbox"
                        style={{
                            position: 'fixed',
                            top: menuPos.top,
                            left: menuPos.left,
                            width: menuPos.width,
                            transform: menuPos.openUp ? 'translateY(-100%)' : 'none',
                            zIndex: 9999,
                        }}
                        className="bg-white border border-slate-200 rounded-xl shadow-xl py-1.5 animate-in fade-in zoom-in-95 duration-150"
                    >
                        {options.map((n) => {
                            const isSelected = Number(n) === Number(value);
                            return (
                                <button
                                    key={n}
                                    type="button"
                                    role="option"
                                    aria-selected={isSelected}
                                    onClick={() => {
                                        onChange(Number(n));
                                        setIsOpen(false);
                                    }}
                                    className={`w-full flex items-center justify-between px-3 py-1.5 text-xs font-semibold transition-colors ${
                                        isSelected
                                            ? 'bg-cyan-50 text-cyan-700'
                                            : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                                    }`}
                                >
                                    <span>{n}</span>
                                    {isSelected && <Check className="w-3.5 h-3.5 text-cyan-600" />}
                                </button>
                            );
                        })}
                    </div>,
                    document.body
                )}
        </div>
    );
};

/**
 * Reusable pagination bar matching the Admin Portal table/card footer style.
 */
const Pagination = ({
    currentPage,
    totalItems,
    itemsPerPage,
    onPageChange,
    onItemsPerPageChange,
    itemLabel = 'items',
    pageSizeOptions = [10, 25, 50, 100],
    className = '',
}) => {
    if (!totalItems || totalItems <= 0) return null;

    const totalPages = Math.max(1, Math.ceil(totalItems / itemsPerPage));
    const safePage = Math.min(Math.max(1, currentPage), totalPages);
    const startIdx = (safePage - 1) * itemsPerPage + 1;
    const endIdx = Math.min(safePage * itemsPerPage, totalItems);

    const handlePageChange = (newPage) => {
        if (newPage >= 1 && newPage <= totalPages && newPage !== safePage) {
            onPageChange(newPage);
        }
    };

    const pageCount = Math.min(5, totalPages);
    const pageNumbers = Array.from({ length: pageCount }, (_, idx) => {
        let pageNum = idx + 1;
        if (totalPages > 5) {
            if (safePage > 3) pageNum = safePage - 3 + idx + 1;
            if (safePage + 2 > totalPages) pageNum = totalPages - 5 + idx + 1;
        }
        return pageNum;
    });

    return (
        <div
            className={`flex flex-col sm:flex-row items-center justify-between px-6 py-4 bg-slate-50 border-t border-slate-100 gap-3 ${className}`}
        >
            <div className="flex items-center gap-3 flex-wrap">
                <p className="text-sm text-slate-500">
                    Showing <span className="font-semibold text-slate-700">{startIdx}</span>–
                    <span className="font-semibold text-slate-700">{endIdx}</span> of{' '}
                    <span className="font-semibold text-slate-700">{totalItems}</span> {itemLabel}
                </p>
                {onItemsPerPageChange && (
                    <div className="flex items-center gap-2">
                        <span className="text-xs text-slate-400 font-medium">Rows per page:</span>
                        <PageSizeDropdown
                            value={itemsPerPage}
                            options={pageSizeOptions}
                            onChange={(val) => {
                                onItemsPerPageChange(val);
                                onPageChange(1);
                            }}
                        />
                    </div>
                )}
            </div>

            {totalPages > 1 && (
                <div className="flex items-center gap-2">
                    <button
                        type="button"
                        onClick={() => handlePageChange(safePage - 1)}
                        disabled={safePage === 1}
                        aria-label="Previous page"
                        className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-500 hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                        <ChevronLeft className="w-5 h-5" />
                    </button>
                    <div className="flex items-center gap-1">
                        {pageNumbers.map((pageNum) => (
                            <button
                                key={pageNum}
                                type="button"
                                onClick={() => handlePageChange(pageNum)}
                                className={`w-8 h-8 rounded-lg text-sm font-medium transition-colors ${
                                    safePage === pageNum
                                        ? 'bg-cyan-600 text-white shadow-sm'
                                        : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-100'
                                }`}
                            >
                                {pageNum}
                            </button>
                        ))}
                    </div>
                    <button
                        type="button"
                        onClick={() => handlePageChange(safePage + 1)}
                        disabled={safePage === totalPages}
                        aria-label="Next page"
                        className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-500 hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                        <ChevronRight className="w-5 h-5" />
                    </button>
                </div>
            )}
        </div>
    );
};

export default Pagination;
