/* eslint-disable react/prop-types */
import { useState, useRef, useEffect, useMemo } from "react";
import { Icon } from "@iconify-icon/react";
import TechLogo from "../../TechLogo";
import SelectedTechChips from "./SelectedTechChips";
import { TECH_STACK_ICON_NAMES } from "../../../utils/techStackIconsList";

export const IconSelector = ({ techInput, setTechInput, techColor, handleAddTech, currentTechs = [], removeTech, onReorderTechs }) => {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [activeIndex, setActiveIndex] = useState(-1);
    const dropdownRef = useRef(null);
    const inputRef = useRef(null);
    const itemRefs = useRef([]);

    const selectedIconSet = useMemo(
        () =>
            new Set(
                (currentTechs || [])
                    .map((t) => (typeof t === "string" ? t : t?.icon || ""))
                    .map((icon) => icon.trim().toLowerCase())
                    .filter(Boolean)
            ),
        [currentTechs]
    );

    const filteredIcons = useMemo(() => {
        const q = techInput.trim().toLowerCase();
        const available = TECH_STACK_ICON_NAMES.filter((icon) => !selectedIconSet.has(icon.toLowerCase()));
        if (!q) return available.slice(0, 8);
        return available
            .filter((icon) => icon.toLowerCase().includes(q))
            .sort((a, b) => {
                const aStarts = a.toLowerCase().startsWith(q);
                const bStarts = b.toLowerCase().startsWith(q);
                if (aStarts !== bStarts) return aStarts ? -1 : 1;
                return a.localeCompare(b);
            })
            .slice(0, 12);
    }, [techInput, selectedIconSet]);

    const trimmedInput = techInput.trim();
    const isAlreadySelected = selectedIconSet.has(trimmedInput.toLowerCase());
    const isValidIcon = TECH_STACK_ICON_NAMES.includes(trimmedInput) && !isAlreadySelected;
    const isIconifyInput = trimmedInput.includes(":");

    useEffect(() => {
        setActiveIndex(-1);
    }, [techInput]);

    useEffect(() => {
        if (activeIndex >= 0 && itemRefs.current[activeIndex]) {
            itemRefs.current[activeIndex].scrollIntoView({ block: "nearest" });
        }
    }, [activeIndex]);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsMenuOpen(false);
                setActiveIndex(-1);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const focusInput = () => {
        requestAnimationFrame(() => {
            inputRef.current?.focus();
        });
    };

    const addSelectedIcon = (iconName) => {
        const trimmed = iconName.trim();
        if (
            !trimmed ||
            !TECH_STACK_ICON_NAMES.includes(trimmed) ||
            selectedIconSet.has(trimmed.toLowerCase()) ||
            currentTechs.length >= 7
        ) {
            return;
        }
        handleAddTech(trimmed, techColor);
        setIsMenuOpen(false);
        setActiveIndex(-1);
        focusInput();
    };

    const handleKeyDown = (e) => {
        if (currentTechs.length >= 7) return;

        if (e.key === "ArrowDown" || (e.key === "Tab" && !e.shiftKey)) {
            if (filteredIcons.length > 0) {
                e.preventDefault();
                setIsMenuOpen(true);
                setActiveIndex((prev) => (prev + 1) % filteredIcons.length);
            }
            return;
        }

        if (e.key === "ArrowUp" || (e.key === "Tab" && e.shiftKey)) {
            if (isMenuOpen && activeIndex >= 0) {
                e.preventDefault();
                setActiveIndex((prev) => (prev <= 0 ? -1 : prev - 1));
            }
            return;
        }

        if (e.key === "Escape") {
            setIsMenuOpen(false);
            setActiveIndex(-1);
            return;
        }

        if (e.key === "Enter") {
            e.preventDefault();
            if (isMenuOpen && activeIndex >= 0 && filteredIcons[activeIndex]) {
                addSelectedIcon(filteredIcons[activeIndex]);
            } else if (isValidIcon) {
                addSelectedIcon(trimmedInput);
            }
        }
    };

    return (
        <div className="space-y-4">
            <div className="space-y-2 relative" ref={dropdownRef}>
                <div className="flex justify-between items-center px-1">
                    <label className="text-sm text-stone-400 font-medium ml-1">Tech Stack Icons</label>
                    <a
                        href="https://www.tech-stack-icons.com/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm text-additional/60 hover:text-additional transition-colors flex items-center gap-1.5 font-medium cursor-pointer"
                    >
                        Browse Icons <Icon icon="solar:arrow-right-up-linear" width="14" />
                    </a>
                </div>

                <div className="flex gap-2">
                    <div className="relative flex-1 group">
                        <input
                            ref={inputRef}
                            value={techInput}
                            onChange={(e) => {
                                setTechInput(e.target.value);
                                setIsMenuOpen(true);
                            }}
                            onFocus={() => setIsMenuOpen(filteredIcons.length > 0)}
                            onKeyDown={handleKeyDown}
                            disabled={currentTechs.length >= 7}
                            placeholder={currentTechs.length >= 7 ? "Maximum 7 icons reached" : "Search tech icon (e.g. react, laravel)"}
                            className={`w-full bg-stone-900 rounded-xl p-3.5 pr-11 border outline-none focus:ring-4 transition-all text-sm ${
                                currentTechs.length >= 7
                                    ? "border-white/5 opacity-50 cursor-not-allowed"
                                    : "border-white/10 focus:border-additional/40 focus:ring-additional/5"
                            }`}
                        />
                        <div className="absolute right-3.5 top-1/2 -translate-y-1/2 text-stone-500 group-focus-within:text-additional transition-colors flex items-center justify-center">
                            {isValidIcon ? (
                                <TechLogo icon={trimmedInput} variant="dark" className="w-5 h-5" />
                            ) : (
                                <Icon icon={currentTechs.length >= 7 ? "solar:lock-bold" : "solar:magnifer-linear"} width="18" />
                            )}
                        </div>

                        {isMenuOpen && currentTechs.length < 7 && filteredIcons.length > 0 && (
                            <div className="custom-scrollbar absolute z-50 top-[110%] left-0 w-full bg-stone-900 border border-white/10 rounded-2xl shadow-2xl py-2 max-h-60 overflow-y-auto animate-in fade-in slide-in-from-top-2 duration-200">
                                <div className="px-3 py-1 text-sm text-stone-400 font-medium">Tech Stack Icons</div>
                                {filteredIcons.map((icon, idx) => (
                                    <button
                                        key={icon}
                                        ref={(el) => { itemRefs.current[idx] = el; }}
                                        type="button"
                                        onMouseEnter={() => setActiveIndex(idx)}
                                        onClick={() => addSelectedIcon(icon)}
                                        className={`w-full text-left px-4 py-2 text-sm transition-colors flex items-center gap-3 cursor-pointer ${
                                            activeIndex === idx
                                                ? "bg-white/10 text-white"
                                                : "text-stone-300 hover:bg-white/5 hover:text-white"
                                        }`}
                                    >
                                        <TechLogo icon={icon} variant="dark" className="w-5 h-5" />
                                        <span className="font-mono text-sm">{icon}</span>
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                    <button
                        type="button"
                        disabled={!isValidIcon || currentTechs.length >= 7}
                        onClick={() => addSelectedIcon(techInput)}
                        className="bg-additional/10 text-additional hover:bg-additional/20 px-6 rounded-xl transition-all font-medium text-sm border border-additional/10 active:scale-95 cursor-pointer disabled:opacity-30 disabled:grayscale disabled:cursor-not-allowed whitespace-nowrap"
                    >
                        {currentTechs.length >= 7 ? "Full" : "Add"}
                    </button>
                </div>

                {isIconifyInput && (
                    <p className="text-sm text-red-400 font-medium px-1">
                        Iconify format is no longer supported. Pick a valid name from tech-stack-icons.
                    </p>
                )}

                {currentTechs.length >= 7 && (
                    <div className="bg-amber-500/10 border border-amber-500/20 p-3 rounded-xl flex items-center gap-3 text-amber-500 text-sm font-medium animate-in zoom-in duration-300">
                        <Icon icon="solar:info-circle-bold" width="16" />
                        <span>You can only add up to 7 icons per project. Remove one to add a new one.</span>
                    </div>
                )}
            </div>

            <SelectedTechChips
                currentTechs={currentTechs}
                removeTech={removeTech}
                onReorderTechs={onReorderTechs}
            />
        </div>
    );
};
