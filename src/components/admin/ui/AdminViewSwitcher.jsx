/* eslint-disable react/prop-types */
import { useRef, useLayoutEffect, useState, useCallback } from "react";
import { Icon } from "@iconify-icon/react";

const AdminViewSwitcher = ({ views, activeView, onChange }) => {
    const containerRef = useRef(null);
    const btnRefs = useRef({});
    const [pill, setPill] = useState({ left: 0, width: 0, ready: false });

    const measure = useCallback(() => {
        const el = btnRefs.current[activeView];
        if (!el) return;
        setPill({ left: el.offsetLeft, width: el.offsetWidth, ready: true });
    }, [activeView]);

    useLayoutEffect(() => {
        measure();
        const el = btnRefs.current[activeView];
        el?.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });

        let cancelled = false;
        document.fonts?.ready?.then(() => {
            if (!cancelled) measure();
        });

        const observer = typeof ResizeObserver !== "undefined" ? new ResizeObserver(measure) : null;
        if (observer) {
            if (el) observer.observe(el);
            if (containerRef.current) observer.observe(containerRef.current);
        }

        window.addEventListener("resize", measure);
        return () => {
            cancelled = true;
            observer?.disconnect();
            window.removeEventListener("resize", measure);
        };
    }, [activeView, measure]);

    return (
        <div className="flex justify-center w-full mb-6">
            <div
                ref={containerRef}
                className="relative flex items-center gap-1.5 md:gap-2 bg-black/40 p-1.5 rounded-[22px] md:rounded-[28px] max-w-full overflow-x-auto scrollbar-none border border-white/5"
            >
                {pill.ready && (
                    <span
                        aria-hidden="true"
                        className="absolute top-1.5 bottom-1.5 rounded-[18px] md:rounded-[22px] overflow-hidden p-[1.5px] transition-all duration-300 ease-out pointer-events-none shadow-xl"
                        style={{ left: pill.left, width: pill.width }}
                    >
                        <span
                            className="pointer-events-none absolute left-1/2 top-1/2 aspect-square w-[260%] -translate-x-1/2 -translate-y-1/2 animate-[spin_3.5s_linear_infinite]"
                            style={{
                                background:
                                    "conic-gradient(from 0deg, transparent 0deg 260deg, rgba(196, 177, 172, 0.35) 305deg, #c4b1ac 340deg, #ffffff 355deg, transparent 360deg)",
                            }}
                        />
                        <span className="relative block w-full h-full rounded-[16.5px] md:rounded-[20.5px] bg-stone-800" />
                    </span>
                )}

                {views.map((view) => {
                    const isActive = activeView === view.id;
                    return (
                        <button
                            key={view.id}
                            ref={(node) => { btnRefs.current[view.id] = node; }}
                            type="button"
                            onClick={() => onChange(view.id)}
                            className={`relative z-10 px-3.5 md:px-7 py-2.5 md:py-3 rounded-[18px] md:rounded-[22px] text-xs sm:text-sm font-medium transition-colors duration-200 flex items-center justify-center gap-1.5 md:gap-2.5 shrink-0 cursor-pointer ${
                                isActive ? "text-white" : "text-stone-400 hover:text-stone-200"
                            }`}
                        >
                            <Icon icon={view.icon} className="text-base md:text-xl w-4 h-4 md:w-5 md:h-5 shrink-0" />
                            <span className="whitespace-nowrap">{view.label}</span>
                        </button>
                    );
                })}
            </div>
        </div>
    );
};

export default AdminViewSwitcher;

