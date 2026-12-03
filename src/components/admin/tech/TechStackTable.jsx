/* eslint-disable react/prop-types */
import { Icon } from "@iconify-icon/react";
import TechLogo from "../../TechLogo";
import LastUpdatedBadge from "../ui/LastUpdatedBadge";
import { getSpotlightColor, handleSpotlightMove } from "../../../utils/spotlight";

const getTransparentBg = (color) => {
    if (!color) return "rgba(196, 177, 172, 0.12)";
    if (color.startsWith("#")) return `${color}1A`;
    if (color.startsWith("rgba")) return color.replace(/[\d.]+\)$/g, "0.12)");
    return color;
};

const TechStackTable = ({ items, latestUpdatedId = null, onEdit, onDelete }) => (
    <table className="w-full text-left border-collapse min-w-[600px]">
        <thead>
            <tr className="border-b border-white/5 text-sm font-medium text-stone-500">
                <th className="pb-3 pl-4 pr-3">Technology</th>
                <th className="pb-3 px-3 text-center">Category</th>
                <th className="pb-3 px-3">Matching Keys</th>
                <th className="pb-3 pl-3 pr-4 text-right">Actions</th>
            </tr>
        </thead>
        <tbody>
            {items.map((tech) => {
                const searchKeysText = Array.isArray(tech.searchKeys)
                    ? tech.searchKeys.join(", ")
                    : tech.searchKeys;

                const isLastUpdated = tech.id === latestUpdatedId;
                const softTint = getSpotlightColor(tech.color, 0.09);
                const hoverTint = getSpotlightColor(tech.color, 0.18);

                return (
                    <tr
                        key={tech.id}
                        onMouseMove={handleSpotlightMove}
                        style={{
                            backgroundImage: isLastUpdated
                                ? undefined
                                : `linear-gradient(90deg, ${softTint} 0%, transparent 45%), radial-gradient(240px circle at var(--spot-x, -200px) var(--spot-y, 50%), ${hoverTint}, transparent 75%)`,
                        }}
                        className={`border-b border-white/5 text-stone-300 text-sm transition-colors ${
                            isLastUpdated ? "bg-additional/5 hover:bg-additional/10" : "hover:bg-white/[0.02]"
                        }`}
                    >
                        <td className="py-3.5 pl-4 pr-3 font-medium text-stone-200 max-w-64">
                            <div className="flex items-center gap-3 min-w-0">
                                <div
                                    className="w-10 h-10 rounded-xl border border-white/10 flex items-center justify-center shrink-0"
                                    style={{ backgroundColor: getTransparentBg(tech.color) }}
                                >
                                    <TechLogo icon={tech.icon} variant="dark" className="w-[22px] h-[22px]" />
                                </div>
                                <span className="truncate">{tech.name}</span>
                                {isLastUpdated && <LastUpdatedBadge />}
                            </div>
                        </td>
                        <td className="py-3.5 px-3 text-center">
                            <span className="inline-block max-w-36 truncate align-middle px-2.5 py-1 rounded-lg text-sm font-medium bg-white/5 border border-white/5 text-stone-400">
                                {tech.category}
                            </span>
                        </td>
                        <td className="py-3.5 px-3 font-mono text-stone-400 max-w-48 truncate">
                            {searchKeysText || "-"}
                        </td>
                        <td className="py-3.5 pl-3 pr-4 text-right">
                            <div className="flex items-center justify-end gap-2">
                                <button
                                    type="button"
                                    onClick={() => onEdit(tech)}
                                    className="w-9 h-9 rounded-xl flex items-center justify-center transition-all cursor-pointer bg-white/5 text-stone-400 hover:text-white border border-white/5"
                                    aria-label="Edit"
                                >
                                    <Icon icon="solar:pen-bold" width="16" />
                                </button>
                                <button
                                    type="button"
                                    onClick={() => onDelete(tech.id)}
                                    className="w-9 h-9 rounded-xl bg-stone-800 text-stone-400 hover:bg-red-500 hover:text-white transition-all flex items-center justify-center shadow-xl active:scale-90 cursor-pointer"
                                    aria-label="Delete"
                                >
                                    <Icon icon="solar:trash-bin-minimalistic-bold" width="16" className="pointer-events-none" />
                                </button>
                            </div>
                        </td>
                    </tr>
                );
            })}
        </tbody>
    </table>
);

export default TechStackTable;

