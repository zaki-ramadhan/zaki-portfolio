/* eslint-disable react/prop-types */
import { useState } from "react";
import { Icon } from "@iconify-icon/react";
import ComboInput from "../inputs/ComboInput";
import TechLogo from "../../TechLogo";
import { suggestTechCategoryWithAI } from "../../../utils/techCategorySuggest";

const TechStackContentTab = ({
    formData,
    onInputChange,
    localErrors,
    categorySuggestions,
    keyInput,
    setKeyInput,
    handleKeyKeyDown,
    searchKeysList,
    removeSearchKey,
    showNotify,
}) => {
    const [aiSuggesting, setAiSuggesting] = useState(false);

    const handleAiCategory = async () => {
        if (aiSuggesting) return;
        setAiSuggesting(true);
        try {
            const result = await suggestTechCategoryWithAI({
                techName: formData.name,
                iconSlug: formData.icon,
                existingCategories: categorySuggestions,
            });
            onInputChange({ target: { name: "category", value: result.category } });
            showNotify?.(
                result.matchedExisting
                    ? `Matched existing category: "${result.category}"`
                    : `Suggested new category: "${result.category}"`
            );
        } catch (err) {
            showNotify?.(err?.message || "Failed to suggest category", "error");
        } finally {
            setAiSuggesting(false);
        }
    };

    return (
        <div className="space-y-6 animate-in slide-in-from-left duration-300">
            <div className="space-y-2">
                <div className="flex justify-between items-center px-1">
                    <label className="text-sm text-stone-400 font-medium">
                        Technology Name<span className="text-red-500">*</span>
                    </label>
                    {formData.icon && (
                        <span className="text-sm font-mono text-stone-500">{formData.icon}</span>
                    )}
                </div>
                <div className="relative">
                    <input
                        type="text"
                        name="name"
                        value={formData.name || ""}
                        onChange={onInputChange}
                        placeholder="e.g., React, Laravel"
                        className={`w-full bg-stone-800/40 rounded-xl p-3.5 pr-12 border focus:ring-4 outline-none transition-all text-sm placeholder:text-stone-400 text-white ${
                            localErrors.name
                                ? "border-red-500/50 ring-red-500/10 animate-shake"
                                : "border-stone-600/75 focus:border-additional/60 focus:ring-additional/15"
                        }`}
                    />
                    {formData.icon && (
                        <div className="absolute right-3.5 top-1/2 -translate-y-1/2 flex items-center justify-center">
                            <TechLogo icon={formData.icon} variant="dark" className="w-5 h-5" />
                        </div>
                    )}
                </div>
                {localErrors.name && (
                    <p className="text-sm font-medium text-red-400 pl-1">{localErrors.name}</p>
                )}
            </div>

            <ComboInput
                label="Category"
                name="category"
                value={formData.category || ""}
                onChange={onInputChange}
                options={categorySuggestions.length ? categorySuggestions : ["Frontend", "Backend", "Mobile", "UI/UX", "DevOps & Tools"]}
                placeholder="e.g., Frontend"
                required
                error={localErrors.category}
                action={
                    <button
                        type="button"
                        disabled={aiSuggesting || (!formData.name?.trim() && !formData.icon?.trim())}
                        onClick={handleAiCategory}
                        className="px-3.5 py-3 rounded-xl border border-white/10 hover:border-additional/40 bg-stone-900 text-additional text-sm font-medium inline-flex items-center gap-1.5 disabled:opacity-40 disabled:cursor-not-allowed transition-all shrink-0 cursor-pointer"
                    >
                        <Icon
                            icon={aiSuggesting ? "line-md:loading-twotone-loop" : "solar:magic-stick-3-bold"}
                            width="16"
                        />
                        <span>{aiSuggesting ? "Checking..." : "AI Suggest"}</span>
                    </button>
                }
            />

        <div className="space-y-2 relative">
            <label className="block text-sm text-stone-400 font-medium ml-1">
                Scanning / Search Keys
            </label>
            <div className="relative">
                <input
                    type="text"
                    value={keyInput}
                    onChange={(e) => setKeyInput(e.target.value)}
                    onKeyDown={handleKeyKeyDown}
                    placeholder="Type search key and press Enter…"
                    className="w-full bg-stone-800/40 rounded-xl p-3.5 pr-10 border border-stone-600/75 focus:border-additional/60 focus:ring-4 focus:ring-additional/15 outline-none transition-all text-sm text-white placeholder:text-stone-400"
                    autoComplete="off"
                />
                <div className="absolute right-3.5 top-1/2 -translate-y-1/2 text-stone-400">
                    <Icon icon="solar:tag-linear" width="18" />
                </div>
            </div>
            <p className="text-sm text-stone-500 font-medium pl-1 leading-normal">
                Press Enter or comma to add. Used to auto-detect this tech in project lists and certificate skill tags.
            </p>

            {searchKeysList.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-1">
                    {searchKeysList.map((key, i) => (
                        <span
                            key={i}
                            className="inline-flex items-center gap-1.5 text-sm font-medium leading-none px-3 py-1.5 rounded-xl bg-stone-850 border border-white/5 text-stone-300 animate-in zoom-in duration-200"
                        >
                            <span>{key}</span>
                            <button
                                type="button"
                                onClick={() => removeSearchKey(i)}
                                className="inline-flex items-center justify-center shrink-0 text-stone-500 hover:text-red-400 transition-colors cursor-pointer"
                            >
                                <Icon icon="lucide:x" width="14" className="block" />
                            </button>
                        </span>
                    ))}
                </div>
            )}
        </div>
    </div>
    );
};

export default TechStackContentTab;

