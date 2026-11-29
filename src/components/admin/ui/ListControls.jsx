/* eslint-disable react/prop-types */
import { useState, useRef, useEffect } from "react";
import { Icon } from "@iconify-icon/react";
import { useTranslation } from "react-i18next";

const SORT_META = {
    "date-desc":     { icon: "solar:sort-by-time-bold" },
    "date-asc":      { icon: "solar:sort-by-time-linear" },
    "name-asc":      { icon: "solar:sort-from-bottom-to-top-linear" },
    "name-desc":     { icon: "solar:sort-from-top-to-bottom-linear" },
    "category-asc":  { icon: "solar:sort-from-bottom-to-top-linear" },
    "category-desc": { icon: "solar:sort-from-top-to-bottom-linear" },
};

const ListControls = ({
    search,
    onSearch,
    sort,
    onSort,
    sortOptions,
    itemsPerPage,
    itemsPerPageOptions,
    onItemsPerPageChange,
    actions = null,
    placeholder
}) => {
    const { t } = useTranslation();
    const [localSearch, setLocalSearch] = useState(search);
    const [open, setOpen] = useState(false);
    const [showOpen, setShowOpen] = useState(false);
    const dropRef = useRef(null);
    const showRef = useRef(null);

    useEffect(() => {
        setLocalSearch(search);
    }, [search]);

    useEffect(() => {
        if (localSearch === search) return;
        const timer = setTimeout(() => onSearch(localSearch), 400);
        return () => clearTimeout(timer);
    }, [localSearch, search, onSearch]);

    const isSearching = localSearch !== search;

    useEffect(() => {
        const handler = (e) => {
            if (dropRef.current && !dropRef.current.contains(e.target)) setOpen(false);
            if (showRef.current && !showRef.current.contains(e.target)) setShowOpen(false);
        };
        document.addEventListener("mousedown", handler);
        return () => document.removeEventListener("mousedown", handler);
    }, []);

    const activeOption = sortOptions?.find((opt) => opt.value === sort);
    const activeMeta = {
        icon: SORT_META[sort]?.icon || "solar:sort-linear",
        label: activeOption?.label || t(`admin.sort.${sort}`, { defaultValue: sort }),
    };

    return (
        <div className="flex flex-col md:flex-row md:items-center gap-3 w-full">
            {/* Search — matched to public ProjectSection */}
            <div className="relative flex-1 min-w-0">
                <Icon
                    icon="solar:magnifer-broken"
                    width="20"
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400 pointer-events-none"
                />
                <input
                    type="text"
                    value={localSearch}
                    onChange={(e) => setLocalSearch(e.target.value)}
                    placeholder={placeholder || t("admin.common.search")}
                    className="w-full bg-stone-900/80 border border-white/15 rounded-xl py-3.5 pl-12 pr-10 text-[15px] md:text-base font-Archivo font-normal outline-none focus:ring-1 focus:ring-additional/50 focus:border-additional/30 transition-all placeholder:text-stone-400 placeholder:font-normal text-white"
                />
                {isSearching ? (
                    <div className="absolute right-3.5 top-1/2 -translate-y-1/2 text-additional flex items-center justify-center">
                        <Icon icon="line-md:loading-twotone-loop" width="20" />
                    </div>
                ) : localSearch && (
                    <button
                        type="button"
                        onClick={() => { setLocalSearch(""); onSearch(""); }}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-white transition-colors flex items-center justify-center font-medium"
                    >
                        <Icon icon="lucide:x" width="20" />
                    </button>
                )}
            </div>

            <div className="flex items-center justify-end gap-2 shrink-0 flex-wrap w-full sm:w-auto">
                {/* Items Per Page Dropdown */}
                {itemsPerPageOptions?.length > 0 && onItemsPerPageChange && (
                    <div className="relative shrink-0" ref={showRef}>
                        <button
                            type="button"
                            onClick={() => setShowOpen(o => !o)}
                            className={`flex items-center gap-2 px-3.5 py-3.5 rounded-xl border text-sm font-medium transition-all bg-stone-900/80 text-stone-300 cursor-pointer select-none ${showOpen ? 'border-additional/40 ring-1 ring-additional/30' : 'border-white/15 hover:border-white/25'}`}
                        >
                            <span className="text-stone-400">{t("admin.common.show")}</span>
                            <span className="text-additional font-medium">{itemsPerPage}</span>
                            <Icon
                                icon="solar:alt-arrow-down-linear"
                                width="15"
                                className={`text-stone-400 transition-transform duration-200 ${showOpen ? 'rotate-180' : ''}`}
                            />
                        </button>

                        {showOpen && (
                            <div className="absolute z-50 right-0 top-[calc(100%+6px)] w-28 bg-stone-900 border border-white/10 rounded-2xl shadow-2xl overflow-hidden animate-in fade-in slide-in-from-top-1 duration-150">
                                {itemsPerPageOptions.map((size) => {
                                    const isActive = itemsPerPage === size;
                                    return (
                                        <button
                                            key={size}
                                            type="button"
                                            onClick={() => { onItemsPerPageChange(size); setShowOpen(false); }}
                                            className={`w-full flex items-center justify-between px-4 py-2.5 text-sm transition-colors cursor-pointer ${isActive ? 'bg-additional/15 text-additional font-medium' : 'text-stone-400 hover:bg-white/5 hover:text-stone-200'}`}
                                        >
                                            <span>{size}</span>
                                        </button>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                )}

                {/* Custom Sort Dropdown */}
                <div className="relative shrink-0" ref={dropRef}>
                    <button
                        type="button"
                        onClick={() => setOpen(o => !o)}
                        className={`flex items-center gap-2 px-3.5 py-3.5 rounded-xl border text-sm font-medium transition-all bg-stone-900/80 text-stone-300 cursor-pointer select-none ${open ? 'border-additional/40 ring-1 ring-additional/30' : 'border-white/15 hover:border-white/25'}`}
                    >
                        <Icon icon={activeMeta.icon} width="18" className="text-stone-400 shrink-0" />
                        <span className="hidden sm:inline whitespace-nowrap">{activeMeta.label}</span>
                        <Icon
                            icon="solar:alt-arrow-down-linear"
                            width="15"
                            className={`text-stone-400 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
                        />
                    </button>

                {open && (
                    <div className="absolute z-50 right-0 top-[calc(100%+6px)] w-52 bg-stone-900 border border-white/10 rounded-2xl shadow-2xl overflow-hidden animate-in fade-in slide-in-from-top-1 duration-150">
                        {sortOptions.map((opt) => {
                            const meta = SORT_META[opt.value] || { icon: "solar:sort-linear" };
                            const isActive = sort === opt.value;
                            return (
                                <button
                                    key={opt.value}
                                    type="button"
                                    onClick={() => { onSort(opt.value); setOpen(false); }}
                                    className={`w-full flex items-center gap-3 px-4 py-3 text-sm transition-colors cursor-pointer ${isActive ? 'bg-additional/10 text-additional' : 'text-stone-400 hover:bg-white/5 hover:text-stone-200'}`}
                                >
                                    <Icon icon={meta.icon} width="20" className="shrink-0" />
                                    <span className="font-medium">{opt.label}</span>
                                </button>
                            );
                        })}
                    </div>
                )}
                </div>
                {actions}
            </div>
        </div>
    );
};

export default ListControls;
