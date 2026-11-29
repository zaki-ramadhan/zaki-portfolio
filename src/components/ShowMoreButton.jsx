/* eslint-disable react/prop-types */
import { Icon } from "@iconify-icon/react";

const ShowMoreButton = ({ label, isExpanded = false, onClick, className = "" }) => (
    <div className={`flex justify-center ${className}`}>
        <div className="group relative inline-flex overflow-hidden rounded-xl p-[1.5px] bg-white/10 group-hover:bg-white/20 active:scale-95 transition-all">
            {/* Looping Rotating Border Beam */}
            <span
                aria-hidden="true"
                className="pointer-events-none absolute left-1/2 top-1/2 aspect-square w-[220%] -translate-x-1/2 -translate-y-1/2 animate-[spin_3.5s_linear_infinite]"
                style={{
                    background:
                        "conic-gradient(from 0deg, transparent 0deg 260deg, rgba(196, 177, 172, 0.35) 305deg, #c4b1ac 340deg, #ffffff 355deg, transparent 360deg)",
                }}
            />

            <button
                type="button"
                onClick={onClick}
                className="relative z-10 px-6 py-3 rounded-[10.5px] text-sm font-medium transition-colors bg-stone-900 group-hover:bg-stone-800 text-white flex items-center justify-center gap-2 cursor-pointer"
            >
                <span>{label}</span>
                <Icon
                    icon="solar:alt-arrow-down-linear"
                    className={`transition-transform duration-300 ${
                        isExpanded ? "rotate-180 text-additional" : "group-hover:translate-y-0.5"
                    }`}
                    width="16"
                />
            </button>
        </div>
    </div>
);

export default ShowMoreButton;
