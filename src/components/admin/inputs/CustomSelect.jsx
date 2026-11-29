/* eslint-disable react/prop-types */
import { useState, useRef, useEffect, useMemo } from "react";
import { Icon } from "@iconify-icon/react";

const CustomSelect = ({
    name,
    value,
    onChange,
    options = [],
    placeholder = "Select...",
    allowClear = true,
    searchable = false,
    placement = "bottom",
}) => {
    const [open, setOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const wrapRef = useRef(null);

    const selected = options.find((opt) => String(opt.value) === String(value));

    useEffect(() => {
        if (!open) {
            setSearchQuery("");
            return;
        }
        const onPointerDown = (e) => {
            if (wrapRef.current && !wrapRef.current.contains(e.target)) {
                setOpen(false);
            }
        };
        const onKeyDown = (e) => {
            if (e.key === "Escape") setOpen(false);
        };
        document.addEventListener("mousedown", onPointerDown);
        document.addEventListener("keydown", onKeyDown);
        return () => {
            document.removeEventListener("mousedown", onPointerDown);
            document.removeEventListener("keydown", onKeyDown);
        };
    }, [open]);

    const filteredOptions = useMemo(() => {
        if (!searchable) return options;
        const q = searchQuery.trim().toLowerCase();
        if (!q) return options;
        return options.filter((opt) => String(opt.label || "").toLowerCase().includes(q));
    }, [options, searchable, searchQuery]);

    const selectValue = (nextVal) => {
        onChange({ target: { name, value: nextVal } });
        setOpen(false);
    };

    const borderClass = open
        ? "border-additional/60 ring-4 ring-additional/15"
        : "border-stone-600/75 hover:border-white/25";

    return (
        <div ref={wrapRef} className="relative">
            {searchable ? (
                <div className={`w-full bg-stone-800/40 rounded-xl px-3.5 border outline-none transition-all text-sm flex items-center gap-2 ${borderClass}`}>
                    <input
                        type="text"
                        value={open ? searchQuery : (selected?.label || "")}
                        onFocus={() => setOpen(true)}
                        onChange={(e) => {
                            if (!open) setOpen(true);
                            setSearchQuery(e.target.value);
                        }}
                        onKeyDown={(e) => {
                            if (e.key === "Enter" && open) {
                                e.preventDefault();
                                if (filteredOptions.length > 0) {
                                    selectValue(filteredOptions[0].value);
                                }
                            }
                        }}
                        placeholder={selected ? selected.label : placeholder}
                        aria-expanded={open}
                        className={`w-full py-3.5 bg-transparent outline-none text-sm truncate ${
                            selected && !open ? "text-white font-medium" : "text-white placeholder:text-stone-400"
                        }`}
                    />
                    {allowClear && selected && (
                        <button
                            type="button"
                            onClick={() => selectValue("")}
                            aria-label="Clear selection"
                            className="p-1 rounded-md text-stone-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer shrink-0"
                        >
                            <Icon icon="lucide:x" width="14" />
                        </button>
                    )}
                    <button
                        type="button"
                        onClick={() => setOpen((o) => !o)}
                        aria-label="Toggle options"
                        className="p-0.5 text-stone-400 hover:text-white transition-colors cursor-pointer shrink-0"
                    >
                        <Icon
                            icon="solar:alt-arrow-down-linear"
                            width="16"
                            className={`transition-transform duration-200 ${open ? "rotate-180 text-additional" : ""}`}
                        />
                    </button>
                </div>
            ) : (
                <button
                    type="button"
                    onClick={() => setOpen((o) => !o)}
                    aria-expanded={open}
                    className={`w-full bg-stone-800/40 rounded-xl px-3.5 py-3.5 border outline-none transition-all text-sm flex items-center justify-between gap-2 cursor-pointer ${borderClass}`}
                >
                    <span className={`truncate ${selected ? "text-white font-medium" : "text-stone-400"}`}>
                        {selected ? selected.label : placeholder}
                    </span>
                    <Icon
                        icon="solar:alt-arrow-down-linear"
                        width="16"
                        className={`text-stone-400 shrink-0 transition-transform duration-200 ${open ? "rotate-180 text-additional" : ""}`}
                    />
                </button>
            )}

            {open && (
                <div
                    className={`custom-scrollbar absolute left-0 right-0 z-20 max-h-60 overflow-y-auto bg-stone-900 border border-white/15 rounded-2xl shadow-2xl p-1.5 animate-in fade-in duration-150 ${
                        placement === "top"
                            ? "bottom-[calc(100%+8px)] slide-in-from-bottom-1"
                            : "top-[calc(100%+8px)] slide-in-from-top-1"
                    }`}
                >
                    {allowClear && !searchable && (
                        <button
                            type="button"
                            onClick={() => selectValue("")}
                            className={`w-full text-left px-3 py-2 rounded-xl text-sm transition-colors cursor-pointer ${
                                !selected
                                    ? "bg-additional/15 text-additional font-medium"
                                    : "text-stone-400 hover:bg-white/5 hover:text-stone-200"
                            }`}
                        >
                            {placeholder}
                        </button>
                    )}
                    {filteredOptions.length === 0 ? (
                        <p className="px-3 py-2.5 text-xs text-stone-500 text-center">No matching options</p>
                    ) : (
                        filteredOptions.map((opt) => {
                            const isActive = String(opt.value) === String(value);
                            return (
                                <button
                                    key={opt.value}
                                    type="button"
                                    onClick={() => selectValue(opt.value)}
                                    className={`w-full text-left px-3 py-2 rounded-xl text-sm flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                                        isActive
                                            ? "bg-additional/15 text-additional font-medium"
                                            : "text-stone-300 hover:bg-white/5 hover:text-white"
                                    }`}
                                >
                                    <span className="truncate">{opt.label}</span>
                                    {isActive && <Icon icon="lucide:check" width="15" className="shrink-0" />}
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
