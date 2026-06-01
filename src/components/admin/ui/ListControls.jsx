/* eslint-disable react/prop-types */
import { useState, useRef, useEffect } from "react";
import { Icon } from "@iconify-icon/react";

const SORT_META = {
    "date-desc":     { icon: "solar:sort-by-time-bold",               label: "Newest First" },
    "date-asc":      { icon: "solar:sort-by-time-linear",             label: "Oldest First" },
    "name-asc":      { icon: "solar:sort-from-bottom-to-top-linear",  label: "Name A→Z" },
    "name-desc":     { icon: "solar:sort-from-top-to-bottom-linear",  label: "Name Z→A" },
    "category-asc":  { icon: "solar:sort-from-bottom-to-top-linear",  label: "Category A→Z" },
    "category-desc": { icon: "solar:sort-from-top-to-bottom-linear",  label: "Category Z→A" },
};

const ListControls = ({ search, onSearch, sort, onSort, sortOptions, placeholder = "Search…" }) => {
    const [open, setOpen] = useState(false);
    const dropRef = useRef(null);

    useEffect(() => {
        const handler = (e) => { if (dropRef.current && !dropRef.current.contains(e.target)) setOpen(false); };
        document.addEventListener("mousedown", handler);
        return () => document.removeEventListener("mousedown", handler);
    }, []);

    const activeMeta = SORT_META[sort] || { icon: "solar:sort-linear", label: sort };

    return (
        <div className="flex flex-col sm:flex-row gap-2 w-full">
            {/* Search */}
            <div className="relative flex-1">
                <Icon
                    icon="solar:magnifer-linear"
                    width="16"
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-500 pointer-events-none"
                />
                <input
                    type="text"
                    value={search}
                    onChange={(e) => onSearch(e.target.value)}
                    placeholder={placeholder}
                    className="w-full bg-stone-900/60 border border-white/8 rounded-xl pl-9 pr-9 py-2.5 text-sm outline-none focus:border-additional/40 focus:ring-2 focus:ring-additional/8 transition-all placeholder:text-stone-600"
                />
                {search && (
                    <button
                        type="button"
                        onClick={() => onSearch("")}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-500 hover:text-stone-200 transition-colors flex items-center"
                    >
                        <Icon icon="solar:close-circle-bold" width="16" />
                    </button>
                )}
            </div>

            {/* Custom Sort Dropdown */}
            <div className="relative shrink-0" ref={dropRef}>
                <button
                    type="button"
                    onClick={() => setOpen(o => !o)}
                    className={`flex items-center gap-2 px-3.5 py-2.5 rounded-xl border text-sm font-semibold transition-all bg-stone-900/60 text-stone-300 cursor-pointer select-none ${open ? 'border-additional/40 ring-2 ring-additional/8' : 'border-white/8 hover:border-white/15'}`}
                >
                    <Icon icon={activeMeta.icon} width="18" className="text-stone-400 shrink-0" />
                    <span className="hidden sm:inline whitespace-nowrap">{activeMeta.label}</span>
                    <Icon
                        icon="solar:alt-arrow-down-linear"
                        width="15"
                        className={`text-stone-500 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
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
                                    <span className="font-semibold">{opt.label}</span>
                                    {isActive && <Icon icon="solar:check-read-linear" width="18" className="ml-auto shrink-0" />}
                                </button>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
};

export default ListControls;
