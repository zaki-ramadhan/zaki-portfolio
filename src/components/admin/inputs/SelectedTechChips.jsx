/* eslint-disable react/prop-types */
import { useState } from "react";
import { Icon } from "@iconify-icon/react";
import TechLogo from "../../TechLogo";

const SelectedTechChips = ({ currentTechs = [], removeTech, onReorderTechs }) => {
    const [dragIndex, setDragIndex] = useState(null);
    const [dragOverIndex, setDragOverIndex] = useState(null);

    if (currentTechs.length === 0) return null;

    return (
        <div className="space-y-2">
            <div className="flex flex-wrap gap-2.5 p-4 bg-stone-800/20 rounded-2xl border border-white/5 min-h-[60px]">
                {currentTechs.map((t, i) => (
                    <div
                        key={`${t.icon}-${i}`}
                        draggable={Boolean(onReorderTechs && currentTechs.length > 1)}
                        onDragStart={() => setDragIndex(i)}
                        onDragOver={(e) => {
                            if (dragIndex === null) return;
                            e.preventDefault();
                            if (dragOverIndex !== i) setDragOverIndex(i);
                        }}
                        onDrop={(e) => {
                            e.preventDefault();
                            if (dragIndex !== null && dragIndex !== i && onReorderTechs) {
                                const next = [...currentTechs];
                                const [moved] = next.splice(dragIndex, 1);
                                next.splice(i, 0, moved);
                                onReorderTechs(next);
                            }
                            setDragIndex(null);
                            setDragOverIndex(null);
                        }}
                        onDragEnd={() => {
                            setDragIndex(null);
                            setDragOverIndex(null);
                        }}
                        className={`flex items-center gap-2 bg-stone-900 border pl-2.5 pr-2 py-2 rounded-xl text-[13px] font-medium transition-all group animate-in zoom-in duration-200 ${
                            onReorderTechs && currentTechs.length > 1 ? "cursor-grab active:cursor-grabbing" : ""
                        } ${
                            dragOverIndex === i && dragIndex !== i
                                ? "border-additional ring-2 ring-additional/20 bg-additional/5"
                                : dragIndex === i
                                    ? "opacity-45 border-white/20"
                                    : "border-white/10 hover:border-additional/30"
                        }`}
                    >
                        {onReorderTechs && currentTechs.length > 1 && (
                            <Icon icon="solar:hamburger-menu-linear" width="14" className="text-stone-500 shrink-0" />
                        )}
                        <TechLogo icon={t.icon} variant="dark" className="w-5 h-5" />
                        <span className="text-stone-300 group-hover:text-white transition-colors">
                            {t.label || t.name || t.icon.split(":").pop()}
                        </span>
                        <button
                            type="button"
                            onClick={() => removeTech(i)}
                            className="w-6 h-6 flex items-center justify-center rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-white transition-all ml-1 cursor-pointer"
                        >
                            <Icon icon="lucide:x" width="16" />
                        </button>
                    </div>
                ))}
            </div>
            {onReorderTechs && currentTechs.length > 1 && (
                <p className="text-xs text-stone-500 px-1">Drag to reorder icons.</p>
            )}
        </div>
    );
};

export default SelectedTechChips;

