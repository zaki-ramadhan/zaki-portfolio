/* eslint-disable react/prop-types */
import TechLogo from "../../TechLogo";
import DotGridReveal from "../../ui/DotGridReveal";
import { handleSpotlightMove, getSpotlightColor } from "../../../utils/spotlight";

const getHexColor = (col) => {
    if (col && col.startsWith("#")) return col;
    if (col && col.startsWith("rgba")) {
        const match = col.match(/\d+/g);
        if (match && match.length >= 3) {
            const toHex = (n) => parseInt(n, 10).toString(16).padStart(2, "0");
            return `#${toHex(match[0])}${toHex(match[1])}${toHex(match[2])}`;
        }
    }
    return "#61DAFB";
};

const TechStackDesignTab = ({ formData, onInputChange, setColor, historyColors = [] }) => {
    const glowColor = formData.color || "rgba(196, 177, 172, 0.3)";

    return (
        <div className="space-y-6 animate-in slide-in-from-right duration-300">
            {/* Live Card Preview */}
            <div className="space-y-2">
                <label className="block text-sm text-stone-400 font-medium ml-1">Live Card Preview</label>
                <div
                    onMouseMove={handleSpotlightMove}
                    className="group/item relative flex flex-col p-4 rounded-3xl bg-stone-900/40 border border-white/10 overflow-hidden transition-all duration-300 select-none"
                >
                    <DotGridReveal groupClass="group-hover/item:opacity-100" />
                    <div
                        className="pointer-events-none absolute inset-0 opacity-0 group-hover/item:opacity-100 transition-opacity duration-300 z-0"
                        style={{
                            background: `radial-gradient(220px circle at var(--spot-x, 50%) var(--spot-y, 50%), ${getSpotlightColor(glowColor, 0.22)}, transparent 75%)`,
                        }}
                    />
                    <div
                        className="absolute -bottom-10 -right-10 w-24 h-24 rounded-full blur-2xl opacity-35 pointer-events-none"
                        style={{ backgroundColor: glowColor }}
                    />

                    <div className="flex items-center gap-3 relative z-10">
                        <div className="w-11 h-11 rounded-xl bg-white/5 flex items-center justify-center shrink-0 border border-white/10">
                            <TechLogo icon={formData.icon} variant="dark" className="w-[26px] h-[26px]" />
                        </div>
                        <div className="flex flex-col gap-0.5 min-w-0">
                            <h3 className="font-Archivo text-base font-medium text-stone-200 truncate">
                                {formData.name || "Technology Name"}
                            </h3>
                            <p className="text-sm font-medium font-Archivo text-stone-400 truncate">
                                {formData.category || "Category"}
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            <div className="space-y-6">
                <div className="flex justify-between items-center px-1">
                    <label className="text-sm text-stone-400 font-medium ml-1">Accent Glow Color</label>
                    <div className="flex items-center gap-4">
                        <div className="flex flex-col items-end">
                            <span className="text-xs text-stone-500 font-medium mb-1">Color value</span>
                            <input
                                type="text"
                                name="color"
                                value={formData.color || ""}
                                onChange={onInputChange}
                                className="bg-transparent border-none outline-none text-right text-sm font-mono text-white p-0 w-24 focus:text-additional transition-colors"
                            />
                        </div>
                        <div className="w-11 h-11 rounded-xl border border-white/10 shadow-inner relative overflow-hidden">
                            <input
                                type="color"
                                value={getHexColor(formData.color)}
                                onChange={(e) => setColor(e.target.value)}
                                className="absolute inset-[-50%] w-[200%] h-[200%] cursor-pointer"
                            />
                        </div>
                    </div>
                </div>

                {historyColors.length > 0 && (
                    <div>
                        <label className="text-sm text-stone-400 font-medium ml-1 block mb-2">Recently used</label>
                        <div className="flex flex-wrap gap-2.5 px-1">
                            {historyColors.map((col, i) => (
                                <button
                                    key={`hist-${i}`}
                                    type="button"
                                    onClick={() => setColor(col)}
                                    className={`w-8 h-8 rounded-lg border transition-all hover:scale-110 active:scale-95 cursor-pointer ${
                                        formData.color === col ? "border-white ring-2 ring-emerald-500/50" : "border-white/5"
                                    }`}
                                    style={{ backgroundColor: col }}
                                />
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default TechStackDesignTab;

