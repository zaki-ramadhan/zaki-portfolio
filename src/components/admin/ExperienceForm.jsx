/* eslint-disable react/prop-types */
import { useState, useEffect, useMemo } from "react";
import { Icon } from "@iconify-icon/react";
import { useTranslation } from "react-i18next";
import ComboInput from "./inputs/ComboInput";
import CustomSelect from "./inputs/CustomSelect";
import ExperienceHighlightsField from "./experience/ExperienceHighlightsField";
import ExperienceFileImport from "./experience/ExperienceFileImport";
import AdminFormSubmit from "./ui/AdminFormSubmit";
import AdminLangToggle from "./ui/AdminLangToggle";
import { EXPERIENCE_TYPES, sanitizeYear } from "../../utils/experienceValidation";
import { handleEnterNavigation } from "../../utils/formKeyboard";

const inputClass =
    "w-full bg-stone-800/40 rounded-xl p-3.5 border border-stone-600/75 focus:border-additional/60 focus:ring-4 focus:ring-additional/15 outline-none transition-all text-sm placeholder:text-stone-400 text-white";

const ExperienceForm = ({ isDrawerOpen = false, formData, onInputChange, setFormData, handleSubmit, uploading, showNotify, existingExperiences = [], certificates = [] }) => {
    const { t } = useTranslation();
    const [formLang, setFormLang] = useState("en");
    const isEn = formLang === "en";

    const certificateOptions = useMemo(
        () =>
            certificates.map((c) => ({
                value: c.id,
                label: c.issuer ? `${c.title} - ${c.issuer}` : c.title,
            })),
        [certificates]
    );

    useEffect(() => {
        if (!isDrawerOpen) return;
        setFormLang("en");
    }, [isDrawerOpen, formData.id]);

    const handleExtracted = (extracted) => {
        const extractedRole = extracted.role_en || extracted.role_id;
        setFormData((prev) => ({
            ...prev,
            role_en: extractedRole || prev.role_en,
            role_id: extractedRole || prev.role_id,
            org: extracted.org || prev.org,
            type: extracted.type || prev.type,
            startYear: extracted.startYear || prev.startYear,
            endYear: extracted.isCurrent ? "" : (extracted.endYear || prev.endYear),
            isCurrent: extracted.isCurrent,
            highlights_en: extracted.highlights_en.length > 0 ? extracted.highlights_en : prev.highlights_en,
            highlights_id: extracted.highlights_id.length > 0 ? extracted.highlights_id : prev.highlights_id,
        }));
    };

    return (
        <form onSubmit={handleSubmit} onKeyDown={handleEnterNavigation} className="w-full min-w-0 max-w-full min-h-full flex flex-col font-Archivo">
            <div className="p-6 flex-1 space-y-6">
                <ExperienceFileImport
                    existingExperiences={existingExperiences}
                    onExtracted={handleExtracted}
                    showNotify={showNotify}
                />

                <div className="space-y-2">
                    <label className="block text-sm text-stone-400 font-medium ml-1">
                        {t("admin.experiences.fields.role")}<span className="text-red-500">*</span>
                    </label>
                    <input
                        name="role_en"
                        value={formData.role_en || formData.role_id || ""}
                        onChange={(e) => {
                            const val = e.target.value;
                            setFormData((p) => ({ ...p, role_en: val, role_id: val }));
                        }}
                        placeholder={t("admin.experiences.fields.rolePlaceholder")}
                        required
                        className={inputClass}
                    />
                </div>

                {/* Company / Org (Optional) & Type */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <label className="block text-sm text-stone-400 font-medium ml-1">
                            {t("admin.experiences.fields.org")}
                        </label>
                        <input
                            name="org"
                            value={formData.org || ""}
                            onChange={onInputChange}
                            placeholder={t("admin.experiences.fields.orgPlaceholder")}
                            className={inputClass}
                        />
                    </div>
                    <ComboInput
                        label={t("admin.experiences.fields.type")}
                        name="type"
                        value={formData.type || "Freelance"}
                        onChange={onInputChange}
                        options={EXPERIENCE_TYPES}
                        placeholder={t("admin.experiences.fields.typePlaceholder")}
                        normalize={false}
                    />
                </div>

                {/* Period */}
                <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <label className="block text-sm text-stone-400 font-medium ml-1">
                                {t("admin.experiences.fields.startYear")}<span className="text-red-500">*</span>
                            </label>
                            <input
                                name="startYear"
                                inputMode="numeric"
                                value={formData.startYear || ""}
                                onChange={(e) => setFormData((p) => ({ ...p, startYear: sanitizeYear(e.target.value) }))}
                                placeholder="2023"
                                required
                                className={inputClass}
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="block text-sm text-stone-400 font-medium ml-1">{t("admin.experiences.fields.endYear")}</label>
                            <input
                                name="endYear"
                                inputMode="numeric"
                                disabled={Boolean(formData.isCurrent)}
                                value={formData.isCurrent ? "" : formData.endYear || ""}
                                onChange={(e) => setFormData((p) => ({ ...p, endYear: sanitizeYear(e.target.value) }))}
                                placeholder={formData.isCurrent ? t("admin.experiences.fields.present") : "2024"}
                                className={`${inputClass} disabled:opacity-40`}
                            />
                        </div>
                    </div>

                    <button
                        type="button"
                        role="checkbox"
                        aria-checked={Boolean(formData.isCurrent)}
                        onClick={() => setFormData((p) => ({ ...p, isCurrent: !p.isCurrent }))}
                        className="inline-flex items-center gap-2.5 text-sm text-stone-300 hover:text-white transition-colors ml-1 cursor-pointer"
                    >
                        <span
                            className={`w-5 h-5 rounded-md border flex items-center justify-center transition-all ${
                                formData.isCurrent
                                    ? "bg-additional border-additional text-stone-950"
                                    : "bg-stone-800/60 border-stone-500/70 text-transparent"
                            }`}
                        >
                            <Icon icon="lucide:check" width="13" />
                        </span>
                        <span>{t("admin.experiences.fields.isCurrent")}</span>
                    </button>
                </div>

                <div className="pt-2 space-y-4 border-t border-white/5">
                    <AdminLangToggle value={formLang} onChange={setFormLang} />
                    <ExperienceHighlightsField
                        formData={formData}
                        setFormData={setFormData}
                        isEn={isEn}
                        inputClass={inputClass}
                        showNotify={showNotify}
                    />
                </div>

                <div className="space-y-2">
                    <label className="block text-sm text-stone-400 font-medium ml-1">
                        {t("admin.experiences.fields.certificate")}
                    </label>
                    <CustomSelect
                        name="certificateId"
                        value={formData.certificateId || ""}
                        onChange={onInputChange}
                        options={certificateOptions}
                        placeholder={t("admin.experiences.fields.certificatePlaceholder")}
                        allowClear
                        searchable
                        placement="top"
                    />
                </div>
            </div>

            <AdminFormSubmit uploading={uploading} label={formData.id ? t("admin.experiences.updateBtn") : t("admin.experiences.createBtn")} />
        </form>
    );
};

export default ExperienceForm;
