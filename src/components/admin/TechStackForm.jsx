import { useEffect, useState } from "react";
import { Icon } from "@iconify-icon/react";
import ComboInput from "./inputs/ComboInput";

const PRESET_COLORS = [
    "#61DAFB", "#F7DF1E", "#3178C6", "#41B883", "#F06529", 
    "#264DE4", "#764ABC", "#38BDF8", "#FF3E00", "#007ACC",
    "#EA4335", "#4285F4", "#FBBC05", "#34A853", "#10B981",
    "#8B5CF6", "#F43F5E", "#F59E0B"
];

const TechStackForm = ({
    formData,
    onInputChange,
    handleSubmit,
    uploading,
    setFormData,
    techStacks = []
}) => {
    const [localErrors, setLocalErrors] = useState({});
    const [activeTab, setActiveTab] = useState("content");
    const [keyInput, setKeyInput] = useState("");

    // Sync searchKeys input helper for editing mode
    useEffect(() => {
        if (formData.id) {
            let parsedKeys = [];
            if (Array.isArray(formData.searchKeys)) {
                parsedKeys = formData.searchKeys;
            } else if (typeof formData.searchKeys === "string") {
                parsedKeys = formData.searchKeys.split(",").map(k => k.trim().toLowerCase()).filter(Boolean);
            }
            setFormData(prev => ({
                ...prev,
                searchKeys: parsedKeys
            }));
        }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [formData.id]);

    // Dynamic suggestions based on active categories in database
    const categorySuggestions = Array.from(new Set(techStacks.map(t => t.category).filter(Boolean)));

    // Safely extract searchKeys list as array
    const searchKeysList = Array.isArray(formData.searchKeys)
        ? formData.searchKeys
        : typeof formData.searchKeys === "string"
            ? formData.searchKeys.split(",").map(k => k.trim().toLowerCase()).filter(Boolean)
            : [];

    // Local submit validation for interactive shake errors
    const handleLocalSubmit = (e) => {
        e.preventDefault();
        const newErrors = {};
        if (!formData.name?.trim()) {
            newErrors.name = "Technology name is required";
        } else {
            const nameLower = formData.name.trim().toLowerCase();
            const isDuplicate = techStacks.some(tech => {
                if (formData.id && tech.id === formData.id) return false;
                return tech.name?.trim().toLowerCase() === nameLower;
            });
            if (isDuplicate) {
                newErrors.name = "This technology name already exists!";
            }
        }
        if (!formData.icon?.trim()) newErrors.icon = "Iconify string is required";
        if (!formData.category?.trim()) newErrors.category = "Category is required";

        if (Object.keys(newErrors).length > 0) {
            setLocalErrors(newErrors);
            setTimeout(() => setLocalErrors({}), 4000);
            return;
        }
        setLocalErrors({});
        handleSubmit(e);
    };

    // Helper to sync color value changes
    const setColor = (val) => {
        onInputChange({ target: { name: "color", value: val } });
    };

    // Scan Firestore data dynamically to find unique active colors previously used
    const historyColors = Array.from(new Set(techStacks.map(t => t.color).filter(Boolean)))
        .slice(0, 7);

    // Dynamic clean helper to check if current color is matching HEX format for native picker
    const getHexColor = (col) => {
        if (col && col.startsWith("#")) return col;
        // If RGBA, extract hex or fallback to standard color
        if (col && col.startsWith("rgba")) {
            const match = col.match(/\d+/g);
            if (match && match.length >= 3) {
                const r = parseInt(match[0]).toString(16).padStart(2, '0');
                const g = parseInt(match[1]).toString(16).padStart(2, '0');
                const b = parseInt(match[2]).toString(16).padStart(2, '0');
                return `#${r}${g}${b}`;
            }
        }
        return "#61DAFB";
    };

    // Handler to append search key tag
    const handleKeyKeyDown = (e) => {
        if (e.key === "Enter" || e.key === ",") {
            e.preventDefault();
            const trimmed = keyInput.trim().toLowerCase();
            if (!trimmed) return;
            if (searchKeysList.includes(trimmed)) {
                setKeyInput("");
                return;
            }
            
            onInputChange({
                target: {
                    name: "searchKeys",
                    value: [...searchKeysList, trimmed]
                }
            });
            setKeyInput("");
        }
    };

    // Handler to remove search key tag
    const removeSearchKey = (idx) => {
        onInputChange({
            target: {
                name: "searchKeys",
                value: searchKeysList.filter((_, i) => i !== idx)
            }
        });
    };

    return (
        <form onSubmit={handleLocalSubmit} className="w-full min-w-0 max-w-full bg-stone-900/50 backdrop-blur-xl p-0 overflow-hidden rounded-3xl border border-white/10 lg:sticky top-8 animate-in fade-in duration-500 h-fit">
            {/* Header / Tabs */}
            <div className="p-6 border-b border-white/5 bg-stone-900/30">
                <h2 className="text-xl font-semibold mb-4 text-stone-200">
                    {formData.id ? 'Edit Tech Stack' : 'Add Tech Stack'}
                </h2>
                <div className="flex p-1 bg-black/40 rounded-2xl w-full border border-white/5">
                    {[
                        { id: 'content', icon: 'solar:document-text-bold', label: 'Content' },
                        { id: 'design', icon: 'solar:palette-bold', label: 'Design' }
                    ].map(tab => (
                        <button
                            key={tab.id}
                            type="button"
                            onClick={() => setActiveTab(tab.id)}
                            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-bold transition-all duration-300 ${activeTab === tab.id ? 'bg-stone-800 text-white shadow-lg ring-1 ring-white/10' : 'text-stone-500 hover:text-stone-300'}`}
                        >
                            <Icon icon={tab.icon} width="18" />
                            <span>{tab.label}</span>
                        </button>
                    ))}
                </div>
            </div>

            {/* Form Fields */}
            <div className="p-6 flex-1 space-y-6">
                {activeTab === 'content' && (
                    <div className="space-y-6 animate-in slide-in-from-left duration-300">
                        {/* Tech Stack Name */}
                        <div className="space-y-2">
                            <label className="text-sm text-stone-400 font-semibold ml-1">
                                Technology Name<span className="text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                name="name"
                                value={formData.name || ""}
                                onChange={onInputChange}
                                placeholder="e.g., React, Laravel"
                                className={`w-full bg-stone-800/40 rounded-xl p-3.5 border focus:ring-4 outline-none transition-all text-sm placeholder:text-stone-600 text-white ${
                                    localErrors.name ? 'border-red-500/50 ring-red-500/10 animate-shake' : 'border-white/10 focus:border-additional/30 focus:ring-additional/5'
                                }`}
                            />
                            {localErrors.name && (
                                <p className="text-xs font-bold text-red-400 pl-1">{localErrors.name}</p>
                            )}
                        </div>

                        {/* Category Dropdown (ComboInput) */}
                        <ComboInput
                            label="Category"
                            name="category"
                            value={formData.category || ""}
                            onChange={onInputChange}
                            options={categorySuggestions.length ? categorySuggestions : ["Frontend", "Backend", "Mobile", "Tools"]}
                            placeholder="e.g., Frontend"
                            required
                            error={localErrors.category}
                        />

                        {/* Search / Matching Keys (Interactive tag list similar to certificate skills) */}
                        <div className="space-y-2 relative">
                            <label className="text-sm text-stone-400 font-semibold ml-1">
                                Scanning / Search Keys
                            </label>
                            <div className="relative">
                                <input
                                    type="text"
                                    value={keyInput}
                                    onChange={(e) => setKeyInput(e.target.value)}
                                    onKeyDown={handleKeyKeyDown}
                                    placeholder="Type search key and press Enter…"
                                    className="w-full bg-stone-800/40 rounded-xl p-3.5 pr-10 border border-white/10 focus:border-additional/40 focus:ring-4 focus:ring-additional/5 outline-none transition-all text-sm text-white placeholder:text-stone-600"
                                    autoComplete="off"
                                />
                                <div className="absolute right-3.5 top-1/2 -translate-y-1/2 text-stone-600">
                                    <Icon icon="solar:tag-linear" width="18" />
                                </div>
                            </div>
                            <p className="text-xs text-stone-500 font-medium pl-1 leading-normal">
                                Press Enter or comma to add. Used to auto-detect this tech in project lists and certificate skill tags.
                            </p>

                            {searchKeysList.length > 0 && (
                                <div className="flex flex-wrap gap-2 pt-1">
                                    {searchKeysList.map((key, i) => (
                                        <span
                                            key={i}
                                            className="flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-xl bg-stone-850 border border-white/5 text-stone-300 animate-in zoom-in duration-200"
                                        >
                                            {key}
                                            <button
                                                type="button"
                                                onClick={() => removeSearchKey(i)}
                                                className="text-stone-500 hover:text-red-400 transition-colors mt-0.5"
                                            >
                                                <Icon icon="solar:close-circle-bold" width="14" />
                                            </button>
                                        </span>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {activeTab === 'design' && (
                    <div className="space-y-6 animate-in slide-in-from-right duration-300">
                        {/* Iconify Icon Key */}
                        <div className="space-y-2">
                            <div className="flex justify-between items-center px-1">
                                <label className="text-sm text-stone-400 font-semibold ml-1">
                                    Iconify Icon String<span className="text-red-500">*</span>
                                </label>
                                <a
                                    href="https://icon-sets.iconify.design"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-xs text-additional/60 hover:text-additional transition-colors flex items-center gap-1 font-bold"
                                >
                                    Browse <Icon icon="solar:arrow-right-up-linear" width="12" />
                                </a>
                            </div>
                            <div className="relative">
                                <input
                                    type="text"
                                    name="icon"
                                    value={formData.icon || ""}
                                    onChange={onInputChange}
                                    placeholder="e.g., logos:react, logos:laravel"
                                    className={`w-full bg-stone-800/40 rounded-xl p-3.5 pr-12 border focus:ring-4 outline-none transition-all text-sm font-mono placeholder:font-sans placeholder:text-stone-600 text-white ${
                                        localErrors.icon ? 'border-red-500/50 ring-red-500/10 animate-shake' : 'border-white/10 focus:border-additional/30 focus:ring-additional/5'
                                    }`}
                                />
                                {formData.icon && (
                                    <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center justify-center text-stone-300">
                                        <Icon icon={formData.icon} width="22" />
                                    </div>
                                )}
                            </div>
                            {localErrors.icon && (
                                <p className="text-xs font-bold text-red-400 pl-1">{localErrors.icon}</p>
                            )}
                        </div>

                        {/* Accent Glow Color Picker */}
                        <div className="space-y-6">
                            <div className="flex justify-between items-center px-1">
                                <label className="text-sm text-stone-400 font-semibold ml-1">
                                    Accent Glow Color
                                </label>
                                <div className="flex items-center gap-4">
                                    <div className="flex flex-col items-end">
                                        <span className="text-xs text-stone-500 font-semibold tracking-wide mb-1">Color value</span>
                                        <input 
                                            type="text"
                                            name="color"
                                            value={formData.color || ""}
                                            onChange={onInputChange}
                                            className="bg-transparent border-none outline-none text-right text-sm font-mono text-white p-0 w-20 focus:text-additional transition-colors"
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

                            {/* Recently Used Colors */}
                            {historyColors.length > 0 && (
                                <div>
                                    <label className="text-sm text-stone-400 font-semibold ml-1 block mb-2">Recently used</label>
                                    <div className="flex flex-wrap gap-2.5 px-1">
                                        {historyColors.map((col, i) => (
                                            <button
                                                key={`hist-${i}`}
                                                type="button"
                                                onClick={() => setColor(col)}
                                                className={`w-8 h-8 rounded-lg border transition-all hover:scale-110 active:scale-95 ${formData.color === col ? 'border-white ring-2 ring-emerald-500/50' : 'border-white/5'}`}
                                                style={{ backgroundColor: col }}
                                                title={col}
                                            />
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Preset Palettes */}
                            <div>
                                <label className="text-sm text-stone-400 font-semibold ml-1 block mb-2">Preset palettes</label>
                                <div className="grid grid-cols-6 sm:grid-cols-9 gap-2.5 px-1">
                                    {PRESET_COLORS.map((hex, i) => (
                                        <button
                                            key={`preset-${i}`}
                                            type="button"
                                            onClick={() => setColor(hex)}
                                            className={`aspect-square rounded-lg border transition-all hover:scale-110 active:scale-95 ${formData.color === hex ? 'border-white ring-2 ring-emerald-500/50 scale-110' : 'border-white/5'}`}
                                            style={{ backgroundColor: hex }}
                                            title={hex}
                                        />
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Footer Actions */}
            <div className="p-6 border-t border-white/5 bg-stone-900/30 space-y-3">
                <button
                    type="submit"
                    disabled={uploading}
                    className={`group relative overflow-hidden w-full py-4 rounded-2xl font-semibold transition-all duration-500 border border-additional/15 ${uploading ? 'cursor-not-allowed bg-stone-800 text-stone-500' : 'bg-stone-950 text-white hover:border-additional/30 active:scale-95'}`}
                >
                    <span className="relative z-10 flex items-center justify-center gap-3 text-sm">
                        {uploading ? (
                            <>
                                <div className="w-5 h-5 border-2 border-additional/30 border-t-additional rounded-full animate-spin"></div>
                                <span>Saving...</span>
                            </>
                        ) : (
                            <>
                                <Icon icon="solar:diskette-bold" width="20" />
                                <span>{formData.id ? 'Update Tech' : 'Add Tech'}</span>
                            </>
                        )}
                    </span>
                    {!uploading && (
                        <div className="absolute inset-0 bg-radial-[at_50%_150%] from-additional/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                    )}
                </button>

                {formData.id && (
                    <button
                        type="button"
                        onClick={() => setFormData({
                            name: "",
                            icon: "",
                            category: "Frontend",
                            color: "rgba(196, 177, 172, 0.3)",
                            searchKeys: []
                        })}
                        className="w-full py-4 rounded-2xl bg-stone-800/10 hover:bg-red-500/10 text-stone-500 hover:text-red-400 font-semibold transition-all border border-white/5 hover:border-red-500/20 active:scale-95 flex items-center justify-center gap-3 cursor-pointer text-sm"
                    >
                        <Icon icon="solar:undo-left-round-bold" width="20" />
                        <span>Cancel Edit Mode</span>
                    </button>
                )}
            </div>
        </form>
    );
};

export default TechStackForm;
