/* eslint-disable react/prop-types */
import { useTranslation } from "react-i18next";
import BatchAiTranslateButton from "../inputs/BatchAiTranslateButton";
import ProjectCategoryInput from "./ProjectCategoryInput";
import ProjectDateField from "./ProjectDateField";
import ProjectFeaturesField from "./ProjectFeaturesField";
import AdminLangToggle from "../ui/AdminLangToggle";
import BilingualLabel from "../ui/BilingualLabel";
import AutoResizeTextarea from "../../ui/AutoResizeTextarea";
import { getProjectCategories } from "../../../utils/projectCategories";

const ContentTab = ({ 
    formData, 
    formLang, 
    setFormLang, 
    localHandleChange, 
    errors, 
    isUrl, 
    suggestions, 
    onInputChange,
    showNotify,
}) => {
    const { t } = useTranslation();
    const isEn = formLang === "en";
    const targetLang = isEn ? "id" : "en";

    const translationEntries = [
        {
            key: "name",
            sourceValue: isEn ? (formData.name_en ?? formData.name ?? "") : (formData.name_id ?? formData.name ?? ""),
            targetValue: isEn ? (formData.name_id ?? "") : (formData.name_en ?? ""),
        },
        {
            key: "desc",
            sourceValue: isEn ? formData.desc_en : formData.desc_id,
            targetValue: isEn ? formData.desc_id : formData.desc_en,
        },
        {
            key: "features",
            sourceValue: isEn ? formData.features_en : formData.features_id,
            targetValue: isEn ? formData.features_id : formData.features_en,
        },
    ];

    const handleBatchTranslated = (translations) => {
        if (!translations || typeof translations !== "object") return;
        const suffix = targetLang;
        if (translations.name) {
            onInputChange({ target: { name: `name_${suffix}`, value: String(translations.name) } });
        }
        if (translations.desc) {
            onInputChange({ target: { name: `desc_${suffix}`, value: String(translations.desc) } });
        }
        if (Array.isArray(translations.features) && translations.features.length > 0) {
            const normalized = translations.features.map((item) => String(item || "").trim()).filter(Boolean);
            if (normalized.length > 0) {
                onInputChange({ target: { name: `features_${suffix}`, value: normalized } });
            }
        }
    };

    return (
        <div className="space-y-6 animate-in slide-in-from-left duration-300">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <AdminLangToggle value={formLang} onChange={setFormLang} />
                <BatchAiTranslateButton
                    sourceLang={formLang}
                    targetLang={targetLang}
                    entries={translationEntries}
                    context="software developer portfolio project (keep brand names as-is)"
                    onTranslated={handleBatchTranslated}
                    onNotify={showNotify}
                />
            </div>

            <div className="space-y-2">
                <div className="flex items-center justify-between gap-2 px-1">
                    <BilingualLabel
                        label={t("admin.projects.fields.name")}
                        lang={formLang}
                        required
                    />
                </div>
                <input 
                    name={formLang === 'en' ? 'name_en' : 'name_id'} 
                    value={formLang === 'en' ? (formData.name_en ?? formData.name ?? '') : (formData.name_id ?? formData.name ?? '')} 
                    onChange={localHandleChange} 
                    className={`w-full bg-stone-800/40 rounded-xl p-3.5 border focus:ring-4 outline-none transition-all text-sm ${
                        errors.name 
                        ? 'border-red-500/50 ring-red-500/10 animate-shake' 
                        : 'border-stone-600/75 focus:border-additional/60 focus:ring-additional/15'
                    }`} 
                    placeholder={t("admin.projects.fields.namePlaceholder")}
                />
            </div>

            {/* Description - Conditional Rendering */}
            <div className="space-y-2">
                <div className="flex items-center justify-between gap-2 px-1">
                    <BilingualLabel
                        label={t("admin.projects.fields.desc")}
                        lang={formLang}
                        required
                    />
                </div>
                <AutoResizeTextarea 
                    name={formLang === 'en' ? 'desc_en' : 'desc_id'} 
                    value={formLang === 'en' ? (formData.desc_en || '') : (formData.desc_id || '')} 
                    onChange={localHandleChange} 
                    maxLength={800}
                    className={`w-full bg-stone-800/40 rounded-xl p-3.5 border focus:ring-4 outline-none min-h-32 transition-all placeholder:text-stone-400 text-sm font-medium ${
                        (formLang === 'en' ? errors.desc_en : errors.desc_id)
                        ? 'border-red-500/50 ring-red-500/10 animate-shake' 
                        : 'border-stone-600/75 focus:border-additional/60 focus:ring-additional/15'
                    }`} 
                    placeholder={t("admin.projects.fields.descPlaceholder")}
                />
            </div>

            <ProjectFeaturesField
                formData={formData}
                formLang={formLang}
                onInputChange={onInputChange}
                repoUrl={formData.link}
                showNotify={showNotify}
            />

            <div className="space-y-2">
                <div className="flex justify-between items-center px-1">
                    <label className="text-sm text-stone-400 font-medium">
                        {t("admin.projects.fields.repoUrl")}<span className="text-red-500">*</span>
                    </label>
                    {formData.link && (
                        <span className={`text-sm font-medium ${isUrl(formData.link) ? 'text-emerald-500' : 'text-red-500'}`}>
                            {isUrl(formData.link) ? t("admin.common.valid") : t("admin.common.plainText")}
                        </span>
                    )}
                </div>
                <input 
                    name="link" 
                    value={formData.link || ''} 
                    onChange={localHandleChange} 
                    className={`w-full bg-stone-800/40 rounded-xl p-3.5 border focus:ring-4 outline-none transition-all text-sm ${
                        errors.link 
                        ? 'border-red-500/50 ring-red-500/10 animate-shake' 
                        : 'border-stone-600/75 focus:border-additional/60 focus:ring-additional/15'
                    }`} 
                    placeholder="https://github.com/..."
                />
            </div>

            <div className="space-y-2">
                <div className="flex justify-between items-center px-1">
                    <label className="text-sm text-stone-400 font-medium">
                        {t("admin.projects.fields.liveUrl")}
                    </label>
                    {formData.liveUrl && (
                        <span className={`text-sm font-medium ${isUrl(formData.liveUrl) ? 'text-emerald-500' : 'text-red-500'}`}>
                            {isUrl(formData.liveUrl) ? t("admin.common.valid") : t("admin.common.plainText")}
                        </span>
                    )}
                </div>
                <input 
                    name="liveUrl" 
                    value={formData.liveUrl || ''} 
                    onChange={localHandleChange} 
                    className="w-full bg-stone-800/40 rounded-xl p-3.5 border border-stone-600/75 focus:border-additional/60 focus:ring-4 focus:ring-additional/15 outline-none transition-all text-sm" 
                    placeholder="https://..."
                />
            </div>

            <ProjectDateField
                formData={formData}
                onInputChange={onInputChange}
                showNotify={showNotify}
            />

            <ProjectCategoryInput
                categories={getProjectCategories(formData)}
                suggestions={suggestions.categories}
                onChange={(nextCategories) =>
                    onInputChange({
                        target: { name: "categories", value: nextCategories },
                    })
                }
                error={errors.category}
            />

            <div className="flex items-center justify-between p-4 bg-stone-900/50 rounded-2xl border border-white/5 group hover:border-white/10 transition-all cursor-pointer" onClick={() => onInputChange({ target: { name: 'is_published', type: 'checkbox', checked: !formData.is_published } })}>
                <div className="flex flex-col">
                    <span className="text-sm font-medium text-white group-hover:text-emerald-400 transition-colors">{t("admin.projects.fields.visibleTitle")}</span>
                    <span className="text-sm text-stone-500 font-medium lowercase">{t("admin.projects.fields.visibleDesc")}</span>
                </div>
                <div className={`w-12 h-6 rounded-full p-1 transition-all duration-300 relative ${formData.is_published ? 'bg-emerald-500 shadow-lg shadow-emerald-500/20' : 'bg-stone-800'}`}>
                    <div className={`w-4 h-4 bg-white rounded-full shadow-lg transition-transform duration-300 ${formData.is_published ? 'translate-x-6' : 'translate-x-0'}`} />
                </div>
            </div>
        </div>
    );
};

export default ContentTab;
