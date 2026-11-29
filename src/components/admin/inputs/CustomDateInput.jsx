/* eslint-disable react/prop-types */
import { useState, useRef, useEffect } from "react";
import { Icon } from "@iconify-icon/react";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

const parseYMD = (value) => {
    if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
    const [y, m, d] = value.split("-").map(Number);
    return new Date(y, m - 1, d);
};

const toYMD = (year, month, day) =>
    `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

const formatDisplayDate = (value) => {
    const dt = parseYMD(value);
    if (!dt) return "";
    return `${dt.getDate()} ${MONTHS[dt.getMonth()]} ${dt.getFullYear()}`;
};

const CustomDateInput = ({ value = "", onChange, placeholder = "Select date" }) => {
    const initial = parseYMD(value) || new Date();
    const [open, setOpen] = useState(false);
    const [openUpward, setOpenUpward] = useState(false);
    const [viewYear, setViewYear] = useState(initial.getFullYear());
    const [viewMonth, setViewMonth] = useState(initial.getMonth());
    const wrapRef = useRef(null);

    useEffect(() => {
        const parsed = parseYMD(value);
        if (parsed) {
            setViewYear(parsed.getFullYear());
            setViewMonth(parsed.getMonth());
        }
    }, [value]);

    useEffect(() => {
        if (!open) return;
        const onDown = (e) => {
            if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
        };
        const onKey = (e) => {
            if (e.key === "Escape") setOpen(false);
        };
        document.addEventListener("mousedown", onDown);
        window.addEventListener("keydown", onKey);
        return () => {
            document.removeEventListener("mousedown", onDown);
            window.removeEventListener("keydown", onKey);
        };
    }, [open]);

    const firstDay = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const todayYMD = (() => {
        const t = new Date();
        return toYMD(t.getFullYear(), t.getMonth(), t.getDate());
    })();

    const shiftMonth = (delta) => {
        const next = new Date(viewYear, viewMonth + delta, 1);
        setViewYear(next.getFullYear());
        setViewMonth(next.getMonth());
    };

    const pickDay = (day) => {
        onChange(toYMD(viewYear, viewMonth, day));
        setOpen(false);
    };

    const toggleOpen = () => {
        if (!open && wrapRef.current) {
            const rect = wrapRef.current.getBoundingClientRect();
            const spaceBelow = window.innerHeight - rect.bottom - 72;
            setOpenUpward(spaceBelow < 310 && rect.top > 310);
        }
        setOpen((o) => !o);
    };

    const displayText = formatDisplayDate(value);

    return (
        <div className="relative flex-1 min-w-0" ref={wrapRef}>
            <button
                type="button"
                onClick={toggleOpen}
                className={`w-full bg-stone-800/40 rounded-xl px-3.5 py-3 border text-sm flex items-center justify-between gap-2 outline-none transition-all cursor-pointer ${
                    open
                        ? "border-additional/60 ring-4 ring-additional/15 text-white"
                        : "border-stone-600/75 hover:border-stone-500 text-white"
                }`}
            >
                <span className={displayText ? "text-white truncate" : "text-stone-400 truncate"}>
                    {displayText || placeholder}
                </span>
                <Icon icon="solar:calendar-bold" width="18" className="text-stone-400 shrink-0" />
            </button>

            {open && (
                <div
                    className={`absolute left-0 z-20 w-80 bg-stone-900 border border-white/10 rounded-2xl shadow-2xl p-4 animate-in fade-in duration-150 ${
                        openUpward
                            ? "bottom-[calc(100%+6px)] slide-in-from-bottom-1"
                            : "top-[calc(100%+6px)] slide-in-from-top-1"
                    }`}
                >
                    <div className="flex items-center justify-between gap-1 mb-3">
                        <div className="flex items-center gap-1">
                            <button
                                type="button"
                                onClick={() => setViewYear((y) => y - 1)}
                                title="Previous year"
                                className="w-8 h-8 rounded-lg bg-white/5 hover:bg-white/10 text-stone-400 hover:text-white flex items-center justify-center cursor-pointer"
                            >
                                <Icon icon="solar:double-alt-arrow-left-linear" width="15" />
                            </button>
                            <button
                                type="button"
                                onClick={() => shiftMonth(-1)}
                                title="Previous month"
                                className="w-8 h-8 rounded-lg bg-white/5 hover:bg-white/10 text-stone-400 hover:text-white flex items-center justify-center cursor-pointer"
                            >
                                <Icon icon="solar:alt-arrow-left-linear" width="15" />
                            </button>
                        </div>

                        <span className="text-sm font-medium text-white select-none">
                            {MONTHS[viewMonth]} {viewYear}
                        </span>

                        <div className="flex items-center gap-1">
                            <button
                                type="button"
                                onClick={() => shiftMonth(1)}
                                title="Next month"
                                className="w-8 h-8 rounded-lg bg-white/5 hover:bg-white/10 text-stone-400 hover:text-white flex items-center justify-center cursor-pointer"
                            >
                                <Icon icon="solar:alt-arrow-right-linear" width="15" />
                            </button>
                            <button
                                type="button"
                                onClick={() => setViewYear((y) => y + 1)}
                                title="Next year"
                                className="w-8 h-8 rounded-lg bg-white/5 hover:bg-white/10 text-stone-400 hover:text-white flex items-center justify-center cursor-pointer"
                            >
                                <Icon icon="solar:double-alt-arrow-right-linear" width="15" />
                            </button>
                        </div>
                    </div>

                    <div className="grid grid-cols-7 gap-1 mb-1.5">
                        {WEEKDAYS.map((w) => (
                            <span key={w} className="text-xs font-medium text-stone-400 text-center py-1">
                                {w}
                            </span>
                        ))}
                    </div>

                    <div className="grid grid-cols-7 gap-1">
                        {Array.from({ length: firstDay }).map((_, idx) => (
                            <span key={`empty-${idx}`} />
                        ))}
                        {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((day) => {
                            const ymd = toYMD(viewYear, viewMonth, day);
                            const isSelected = value === ymd;
                            const isToday = todayYMD === ymd;
                            return (
                                <button
                                    key={day}
                                    type="button"
                                    onClick={() => pickDay(day)}
                                    className={`h-9 rounded-lg text-sm font-medium transition-all cursor-pointer ${
                                        isSelected
                                            ? "bg-additional text-stone-950"
                                            : isToday
                                                ? "border border-additional/50 text-additional hover:bg-white/5"
                                                : "text-stone-200 hover:bg-white/10 hover:text-white"
                                    }`}
                                >
                                    {day}
                                </button>
                            );
                        })}
                    </div>

                    <div className="flex items-center justify-between pt-3 mt-3 border-t border-white/10">
                        <button
                            type="button"
                            onClick={() => {
                                onChange(todayYMD);
                                setOpen(false);
                            }}
                            className="text-xs sm:text-sm font-medium text-additional hover:opacity-80 cursor-pointer"
                        >
                            Today
                        </button>
                        <button
                            type="button"
                            onClick={() => setOpen(false)}
                            className="text-xs sm:text-sm text-stone-400 hover:text-white cursor-pointer"
                        >
                            Close
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default CustomDateInput;

