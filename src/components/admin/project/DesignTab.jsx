/* eslint-disable react/prop-types */
import { IconSelector } from "../inputs/IconSelector";
import ProjectDesignPreview from "./ProjectDesignPreview";
import ProjectColorPicker from "./ProjectColorPicker";

const DEFAULT_PRESETS = [
    { name: "Frost White", dotColor: "#1c1917", colors: { bgColor: "from-white to-slate-200", titleColor: "text-primary", overlayColor: "from-slate-200 to-slate-200/0", customBgFrom: "#ffffff", customBgTo: "#e2e8f0", customTitleHex: "#1c1917" } },
    { name: "Silver Mist", dotColor: "#1c1917", colors: { bgColor: "from-stone-100 to-stone-300", titleColor: "text-primary", overlayColor: "from-stone-300 to-stone-300/0", customBgFrom: "#f5f5f4", customBgTo: "#d6d3d1", customTitleHex: "#1c1917" } },
    { name: "Midnight", dotColor: "#ffffff", colors: { bgColor: "from-stone-900 to-black", titleColor: "text-white", overlayColor: "from-black to-transparent", customBgFrom: "#1c1917", customBgTo: "#000000", customTitleHex: "#ffffff" } },
    { name: "Luxury Gold", dotColor: "#fde68a", colors: { bgColor: "from-amber-900 to-stone-950", titleColor: "text-amber-200", overlayColor: "from-stone-950 to-transparent", customBgFrom: "#78350f", customBgTo: "#0c0a09", customTitleHex: "#fde68a" } },
    { name: "Frozen Deep", dotColor: "#c7d2fe", colors: { bgColor: "from-indigo-950 to-stone-950", titleColor: "text-indigo-200", overlayColor: "from-stone-950 to-transparent", customBgFrom: "#1e1b4b", customBgTo: "#0c0a09", customTitleHex: "#c7d2fe" } },
    { name: "Cyberpunk", dotColor: "#f0abfc", colors: { bgColor: "from-fuchsia-900 to-stone-950", titleColor: "text-fuchsia-300", overlayColor: "from-stone-950 to-transparent", customBgFrom: "#701a75", customBgTo: "#0c0a09", customTitleHex: "#f0abfc" } },
    { name: "Emerald", dotColor: "#6ee7b7", colors: { bgColor: "from-emerald-900 to-stone-950", titleColor: "text-emerald-300", overlayColor: "from-stone-950 to-transparent", customBgFrom: "#064e3b", customBgTo: "#0c0a09", customTitleHex: "#6ee7b7" } },
    { name: "Oceanic", dotColor: "#93c5fd", colors: { bgColor: "from-blue-900 to-stone-950", titleColor: "text-blue-300", overlayColor: "from-stone-950 to-transparent", customBgFrom: "#1e3a8a", customBgTo: "#0c0a09", customTitleHex: "#93c5fd" } },
    { name: "Crimson", dotColor: "#fca5a5", colors: { bgColor: "from-red-900 to-stone-950", titleColor: "text-red-300", overlayColor: "from-stone-950 to-transparent", customBgFrom: "#7f1d1d", customBgTo: "#0c0a09", customTitleHex: "#fca5a5" } },
    { name: "Amethyst", dotColor: "#c4b5fd", colors: { bgColor: "from-violet-900 to-stone-950", titleColor: "text-violet-300", overlayColor: "from-stone-950 to-transparent", customBgFrom: "#4c1d95", customBgTo: "#0c0a09", customTitleHex: "#c4b5fd" } },
    { name: "Slate Calm", dotColor: "#f1f5f9", colors: { bgColor: "from-slate-800 to-slate-950", titleColor: "text-slate-100", overlayColor: "from-slate-950/80 to-transparent", customBgFrom: "#1e293b", customBgTo: "#020617", customTitleHex: "#f1f5f9" } },
    { name: "Forest", dotColor: "#4ade80", colors: { bgColor: "from-green-950 to-black", titleColor: "text-green-400", overlayColor: "from-black to-transparent", customBgFrom: "#052e16", customBgTo: "#000000", customTitleHex: "#4ade80" } },
    { name: "Sunset", dotColor: "#fdba74", colors: { bgColor: "from-orange-950 to-stone-950", titleColor: "text-orange-300", overlayColor: "from-stone-950 to-transparent", customBgFrom: "#431407", customBgTo: "#0c0a09", customTitleHex: "#fdba74" } },
    { name: "Metallic", dotColor: "#f5f5f4", colors: { bgColor: "from-stone-700 to-stone-900", titleColor: "text-stone-100", overlayColor: "from-stone-900 to-transparent", customBgFrom: "#44403c", customBgTo: "#1c1917", customTitleHex: "#f5f5f4" } },
    { name: "Rose Wine", dotColor: "#fecdd3", colors: { bgColor: "from-rose-900 to-stone-950", titleColor: "text-rose-200", overlayColor: "from-stone-950 to-transparent", customBgFrom: "#881337", customBgTo: "#0c0a09", customTitleHex: "#fecdd3" } },
    { name: "Neon Cyan", dotColor: "#a5f3fc", colors: { bgColor: "from-cyan-900 to-stone-950", titleColor: "text-cyan-200", overlayColor: "from-stone-950 to-transparent", customBgFrom: "#164e63", customBgTo: "#0c0a09", customTitleHex: "#a5f3fc" } },
    { name: "Earth", dotColor: "#fef3c7", colors: { bgColor: "from-orange-900 to-stone-950", titleColor: "text-amber-100", overlayColor: "from-stone-950 to-transparent", customBgFrom: "#7c2d12", customBgTo: "#0c0a09", customTitleHex: "#fef3c7" } },
    { name: "Teal Deep", dotColor: "#99f6e4", colors: { bgColor: "from-teal-900 to-stone-950", titleColor: "text-teal-200", overlayColor: "from-stone-950 to-transparent", customBgFrom: "#134e4a", customBgTo: "#0c0a09", customTitleHex: "#99f6e4" } },
    { name: "Charcoal", dotColor: "#f4f4f5", colors: { bgColor: "from-zinc-900 to-black", titleColor: "text-zinc-100", overlayColor: "from-black to-transparent", customBgFrom: "#18181b", customBgTo: "#000000", customTitleHex: "#f4f4f5" } },
    { name: "Electric", dotColor: "#bfdbfe", colors: { bgColor: "from-blue-800 to-black", titleColor: "text-blue-200", overlayColor: "from-black to-transparent", customBgFrom: "#1e40af", customBgTo: "#000000", customTitleHex: "#bfdbfe" } },
    { name: "Volcanic", dotColor: "#f87171", colors: { bgColor: "from-red-950 to-black", titleColor: "text-red-400", overlayColor: "from-black to-transparent", customBgFrom: "#450a0a", customBgTo: "#000000", customTitleHex: "#f87171" } },
    { name: "Sky High", dotColor: "#bae6fd", colors: { bgColor: "from-sky-900 to-stone-950", titleColor: "text-sky-200", overlayColor: "from-stone-100/10 to-transparent", customBgFrom: "#0c4a6e", customBgTo: "#0c0a09", customTitleHex: "#bae6fd" } },
    { name: "Mizu", dotColor: "#dbeafe", colors: { bgColor: "from-blue-400 to-stone-950", titleColor: "text-blue-100", overlayColor: "from-stone-100/10 to-transparent", customBgFrom: "#60a5fa", customBgTo: "#0c0a09", customTitleHex: "#dbeafe" } },
    { name: "Sakura", dotColor: "#fce7f3", colors: { bgColor: "from-pink-900 to-stone-950", titleColor: "text-pink-100", overlayColor: "from-stone-100/10 to-transparent", customBgFrom: "#831843", customBgTo: "#0c0a09", customTitleHex: "#fce7f3" } },
    { name: "Matcha", dotColor: "#ecfccb", colors: { bgColor: "from-lime-900 to-stone-950", titleColor: "text-lime-100", overlayColor: "from-stone-100/10 to-transparent", customBgFrom: "#365314", customBgTo: "#0c0a09", customTitleHex: "#ecfccb" } },
];

const DesignTab = ({
    formData,
    previewUrl,
    galleryPreviewUrls = [],
    onInputChange,
    localHandleChange,
    suggestions,
    techInput,
    setTechInput,
    techColor,
    setTechColor,
    handleAddTech,
    removeTech,
}) => {
    const isPresetSelected = (preset) =>
        formData.styleName === preset.name ||
        (formData.colors?.bgColor === preset.colors.bgColor &&
            formData.colors?.titleColor === preset.colors.titleColor &&
            !formData.colors?.customBgFrom);

    const activePreset = DEFAULT_PRESETS.find((preset) => isPresetSelected(preset));
    const resolvedColors = activePreset
        ? { ...activePreset.colors, ...(formData.colors || {}) }
        : formData.colors;

    return (
        <div className="space-y-6 animate-in slide-in-from-right duration-300">
            <ProjectDesignPreview formData={formData} previewUrl={previewUrl} galleryPreviewUrls={galleryPreviewUrls} />

            <ProjectColorPicker
                colors={resolvedColors}
                onChange={(nextColors) => {
                    onInputChange({ target: { name: "styleName", value: "Custom" } });
                    localHandleChange({ target: { name: "colors_preset", value: nextColors } });
                }}
            />

            <div className="space-y-2">
                <label className="block text-sm text-stone-400 font-medium ml-1">Color Presets</label>
                <div className="grid grid-cols-3 sm:grid-cols-5 gap-y-5 gap-x-2 pt-2 pb-2 px-1">
                    {DEFAULT_PRESETS.map((preset, idx) => {
                        const selected = isPresetSelected(preset);
                        return (
                            <button
                                key={`p-${idx}`}
                                type="button"
                                onClick={() => {
                                    onInputChange({ target: { name: "styleName", value: preset.name } });
                                    localHandleChange({ target: { name: "colors_preset", value: preset.colors } });
                                }}
                                className="group flex flex-col items-center gap-2 cursor-pointer"
                            >
                                <div
                                    className={`w-12 h-12 rounded-xl bg-gradient-to-br ${preset.colors.bgColor} border border-white/10 flex items-center justify-center transition-all ${
                                        selected ? "ring-2 ring-emerald-500" : ""
                                    }`}
                                >
                                    <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: preset.dotColor }} />
                                </div>
                                <span
                                    className={`text-sm font-medium text-center leading-tight transition-colors ${
                                        selected ? "text-white" : "text-stone-400 group-hover:text-stone-300"
                                    }`}
                                >
                                    {preset.name}
                                </span>
                            </button>
                        );
                    })}
                </div>
            </div>

            <div className="pt-4 border-t border-white/5">
                <IconSelector
                    techInput={techInput}
                    setTechInput={setTechInput}
                    techColor={techColor}
                    setTechColor={setTechColor}
                    handleAddTech={handleAddTech}
                    usedIcons={suggestions.icons}
                    currentTechs={formData.techs}
                    removeTech={removeTech}
                    onReorderTechs={(nextTechs) => onInputChange({ target: { name: "techs", value: nextTechs } })}
                />
            </div>
        </div>
    );
};

export default DesignTab;
