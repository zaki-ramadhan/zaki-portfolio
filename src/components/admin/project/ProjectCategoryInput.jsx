/* eslint-disable react/prop-types */
import { useState, useRef, useEffect } from "react";
import { Icon } from "@iconify-icon/react";
import { MAX_PROJECT_CATEGORIES } from "../../../utils/projectCategories";

const ProjectCategoryInput = ({ categories = [], suggestions = [], onChange, error }) => {
    const [inputVal, setInputVal] = useState("");
    const [isOpen, setIsOpen] = useState(false);
    const [activeIdx, setActiveIdx] = useState(0);
    const dropdownRef = useRef(null);

    const filtered = suggestions.filter(
        (opt) =>
            opt.toLowerCase().includes(inputVal.trim().toLowerCase()) &&
            !categories.some((c) => c.toLowerCase() === opt.toLowerCase())
    );
    const trimmed = inputVal.trim();
    const isDuplicate = Boolean(trimmed) && categories.some((c) => c.toLowerCase() === trimmed.toLowerCase());
    const showCreate = Boolean(trimmed) && !isDuplicate && !suggestions.some((s) => s.toLowerCase() === trimmed.toLowerCase());

    useEffect(() => {
        const handleOutside = (e) => {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target)) setIsOpen(false);
        };
        document.addEventListener("mousedown", handleOutside);
        return () => document.removeEventListener("mousedown", handleOutside);
    }, []);

    const addCategory = (raw) => {
        const formatted = String(raw || "").trim();
        if (!formatted || categories.length >= MAX_PROJECT_CATEGORIES) return;
        if (categories.some((c) => c.toLowerCase() === formatted.toLowerCase())) {
            setInputVal("");
            return;
        }
        onChange([...categories, formatted]);
        setInputVal("");
        setIsOpen(false);
    };

    const removeCategory = (idx) => {
        onChange(categories.filter((_, i) => i !== idx));
    };

    const handleKeyDown = (e) => {
        if (e.key === "Enter" || e.key === ",") {
            e.preventDefault();
            if (showCreate && activeIdx === 0) {
                addCategory(trimmed);
            } else if (filtered.length > 0) {
                const idx = showCreate ? activeIdx - 1 : activeIdx;
                if (filtered[idx]) addCategory(filtered[idx]);
                else if (trimmed) addCategory(trimmed);
            } else if (trimmed) {
                addCategory(trimmed);
            }
        } else if (e.key === "ArrowDown" && isOpen) {
            e.preventDefault();
            const total = (showCreate ? 1 : 0) + filtered.length;
            setActiveIdx((prev) => (prev < total - 1 ? prev + 1 : prev));
        } else if (e.key === "ArrowUp" && isOpen) {
            e.preventDefault();
            setActiveIdx((prev) => (prev > 0 ? prev - 1 : 0));
        } else if (e.key === "Escape") {
            setIsOpen(false);
        }
    };

    return (
        <div className="space-y-2 relative" ref={dropdownRef}>
            <div className="flex justify-between items-center px-1">
                <label className="text-sm text-stone-400 font-medium">
                    Categories ({categories.length}/{MAX_PROJECT_CATEGORIES})<span className="text-red-500">*</span>
                </label>
                {isDuplicate && (
                    <span className="text-xs font-medium text-amber-400 flex items-center gap-1">
                        <Icon icon="solar:danger-triangle-bold" width="12" /> Already added
                    </span>
                )}
            </div>

            <div className="relative">
                <input
                    value={inputVal}
                    disabled={categories.length >= MAX_PROJECT_CATEGORIES}
                    onChange={(e) => { setInputVal(e.target.value); setIsOpen(true); setActiveIdx(0); }}
                    onFocus={() => setIsOpen(true)}
                    onKeyDown={handleKeyDown}
                    placeholder={categories.length >= MAX_PROJECT_CATEGORIES ? "Max categories reached" : "Type or pick category and press Enter…"}
                    autoComplete="off"
                    className={`w-full bg-stone-800/40 rounded-xl p-3.5 pr-10 border outline-none transition-all text-sm placeholder:text-stone-400 text-white disabled:opacity-50 ${
                        error
                            ? "border-red-500/50 ring-4 ring-red-500/10 animate-shake"
                            : "border-stone-600/75 focus:border-additional/60 focus:ring-4 focus:ring-additional/15"
                    }`}
                />
                <div className="absolute right-3.5 top-1/2 -translate-y-1/2 text-stone-400 pointer-events-none">
                    <Icon icon="solar:tag-linear" width="18" />
                </div>

                {isOpen && (showCreate || filtered.length > 0) && categories.length < MAX_PROJECT_CATEGORIES && (
                    <div className="absolute z-50 top-[110%] left-0 w-full bg-stone-900 border border-white/10 rounded-xl shadow-2xl overflow-hidden">
                        <div className="max-h-48 overflow-y-auto scrollbar-hide">
                            {showCreate && (
                                <button
                                    type="button"
                                    onClick={() => addCategory(trimmed)}
                                    className={`w-full text-left px-4 py-2.5 text-sm flex items-center gap-2.5 transition-colors cursor-pointer ${
                                        activeIdx === 0 ? "bg-additional/10 text-additional" : "text-stone-300"
                                    }`}
                                >
                                    <Icon icon="lucide:plus" className="text-additional shrink-0" width="16" />
                                    <span>Add &quot;{trimmed}&quot;</span>
                                </button>
                            )}
                            {filtered.map((opt, idx) => {
                                const displayIdx = showCreate ? idx + 1 : idx;
                                return (
                                    <button
                                        key={opt}
                                        type="button"
                                        onClick={() => addCategory(opt)}
                                        className={`w-full text-left px-4 py-2.5 text-sm flex items-center justify-between transition-colors cursor-pointer ${
                                            displayIdx === activeIdx ? "bg-white/5 text-white" : "text-stone-300"
                                        }`}
                                    >
                                        <span>{opt}</span>
                                        <Icon icon="lucide:plus" width="14" className="text-stone-500" />
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                )}
            </div>

            {categories.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-1">
                    {categories.map((cat, idx) => (
                        <span
                            key={cat}
                            className="inline-flex items-center gap-1.5 text-xs font-medium leading-none px-3 py-1.5 rounded-xl bg-stone-800 border border-white/10 text-stone-200"
                        >
                            <span>{cat}</span>
                            <button
                                type="button"
                                onClick={() => removeCategory(idx)}
                                className="inline-flex items-center justify-center shrink-0 text-stone-400 hover:text-red-400 transition-colors cursor-pointer"
                                aria-label={`Remove ${cat}`}
                            >
                                <Icon icon="lucide:x" width="13" className="block" />
                            </button>
                        </span>
                    ))}
                </div>
            )}
        </div>
    );
};

export default ProjectCategoryInput;

