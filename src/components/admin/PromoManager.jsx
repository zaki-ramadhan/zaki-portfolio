/* eslint-disable react/prop-types */
import { useState } from "react";
import { Icon } from "@iconify-icon/react";
import { useTranslation } from "react-i18next";
import { MAX_PROMO_STEPS } from "../../utils/promoValidation";
import AdminLangToggle from "./ui/AdminLangToggle";
import BatchAiTranslateButton from "./inputs/BatchAiTranslateButton";
import CustomSelect from "./inputs/CustomSelect";
import PromoImageField from "./promo/PromoImageField";
import PromoStepEditor from "./promo/PromoStepEditor";
import PromoModal from "../promo/PromoModal";

const PromoManager = ({ promo, showNotify }) => {
    const { t } = useTranslation();
    const [formLang, setFormLang] = useState("en");
    const [previewOpen, setPreviewOpen] = useState(false);
    const {
        config, loading, fetchError, saving, uploadingTarget, errors,
        fetchPromo, updateConfigField, updateStepField, addStep,
        removeStep, uploadPromoImage, savePromo,
    } = promo;

    const imageModeOptions = [
        { value: "single", label: t("admin.promo.imageModeSingle") },
        { value: "per_step", label: t("admin.promo.imageModePerStep") },
    ];

    const targetLang = formLang === "en" ? "id" : "en";
    const translationEntries = config.steps.flatMap((step, idx) => [
        { key: `step_${idx}_title`, sourceValue: step[`title_${formLang}`] || "", targetValue: step[`title_${targetLang}`] || "" },
        { key: `step_${idx}_desc`, sourceValue: step[`desc_${formLang}`] || "", targetValue: step[`desc_${targetLang}`] || "" },
        { key: `step_${idx}_linkLabel`, sourceValue: step[`linkLabel_${formLang}`] || "", targetValue: step[`linkLabel_${targetLang}`] || "" },
    ]);

    const handleBatchTranslated = (translations) => {
        if (!translations || typeof translations !== "object") return;
        config.steps.forEach((_, idx) => {
            if (translations[`step_${idx}_title`]) updateStepField(idx, `title_${targetLang}`, String(translations[`step_${idx}_title`]));
            if (translations[`step_${idx}_desc`]) updateStepField(idx, `desc_${targetLang}`, String(translations[`step_${idx}_desc`]));
            if (translations[`step_${idx}_linkLabel`]) updateStepField(idx, `linkLabel_${targetLang}`, String(translations[`step_${idx}_linkLabel`]));
        });
    };

    if (loading) {
        return (
            <div className="flex justify-center py-20">
                <div className="w-10 h-10 border-4 border-additional/25 border-t-additional rounded-full animate-spin" />
            </div>
        );
    }

    if (fetchError) {
        return (
            <div className="flex flex-col items-center py-16 gap-3 text-red-400">
                <p className="text-sm">{fetchError}</p>
                <button
                    type="button"
                    onClick={fetchPromo}
                    className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-sm text-white border border-white/10 cursor-pointer"
                >
                    {t("admin.promo.retry")}
                </button>
            </div>
        );
    }

    return (
        <div className="w-full min-w-0 space-y-8 font-Archivo animate-in fade-in duration-500 pb-10">
            <div className="flex flex-col gap-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 className="text-xl font-medium text-stone-200">
                        {t("admin.promo.title")}{" "}
                        <span className="text-stone-500 font-medium">({config.steps.length})</span>
                    </h2>

                    <div className="flex flex-wrap items-center gap-2.5">
                        <button
                            type="button"
                            onClick={() => updateConfigField("enabled", !config.enabled)}
                            className={`px-4 py-3.5 rounded-xl border text-sm font-medium transition-all active:scale-95 cursor-pointer flex items-center gap-2 ${
                                config.enabled
                                    ? "bg-emerald-500/15 border-emerald-500/30 text-emerald-400"
                                    : "bg-stone-800/40 border-stone-600/75 text-stone-300"
                            }`}
                        >
                            <Icon icon={config.enabled ? "solar:eye-bold" : "solar:eye-closed-bold"} width="16" />
                            <span>{config.enabled ? t("admin.promo.active") : t("admin.promo.disabled")}</span>
                        </button>

                        <button
                            type="button"
                            onClick={() => setPreviewOpen(true)}
                            className="px-4 py-3.5 rounded-xl bg-stone-800/40 hover:bg-white/10 border border-stone-600/75 text-sm font-medium text-stone-200 transition-all active:scale-95 cursor-pointer flex items-center gap-2"
                        >
                            <Icon icon="solar:play-bold" width="15" />
                            <span>{t("admin.promo.preview")}</span>
                        </button>

                        <button
                            type="button"
                            disabled={config.steps.length >= MAX_PROMO_STEPS}
                            onClick={addStep}
                            className="px-4 py-3.5 rounded-xl bg-additional text-stone-950 text-sm font-medium flex items-center gap-1.5 hover:opacity-90 active:scale-95 disabled:opacity-40 transition-all shrink-0 cursor-pointer"
                        >
                            <Icon icon="lucide:plus" width="18" />
                            <span>{t("admin.promo.addStep")}</span>
                        </button>
                    </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-3">
                        <AdminLangToggle value={formLang} onChange={setFormLang} />
                        <BatchAiTranslateButton
                            sourceLang={formLang}
                            targetLang={targetLang}
                            entries={translationEntries}
                            context="software developer portfolio promo onboarding modal (keep brand names as-is)"
                            onTranslated={handleBatchTranslated}
                            onNotify={showNotify}
                        />
                    </div>
                    <div className="w-52">
                        <CustomSelect
                            name="imageMode"
                            value={config.imageMode}
                            onChange={(e) => updateConfigField("imageMode", e.target.value)}
                            options={imageModeOptions}
                            allowClear={false}
                        />
                    </div>
                </div>
            </div>

            {errors.general && (
                <p className="text-sm text-red-400">
                    {t(`admin.promo.errors.${errors.general}`, { defaultValue: errors.general })}
                </p>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start pt-6 border-t border-white/8">
                <div className="lg:col-span-5 lg:sticky lg:top-6 space-y-6">
                    {config.imageMode === "single" ? (
                        <PromoImageField
                            label={t("admin.promo.sharedCover")}
                            imageUrl={config.sharedImage}
                            alt={t("admin.promo.sharedCover")}
                            previewClassName="w-full aspect-[16/10]"
                            stacked
                            uploading={uploadingTarget === "shared"}
                            onUpload={(file) => uploadPromoImage(file, "shared")}
                            onRemove={() => updateConfigField("sharedImage", "")}
                        />
                    ) : (
                        config.steps.map((step, idx) => (
                            <div key={step.id || idx} className={idx > 0 ? "pt-6 border-t border-white/8" : ""}>
                                <PromoImageField
                                    label={`${t("admin.promo.stepLabel", { num: idx + 1 })} · ${t("admin.promo.stepImage")}`}
                                    imageUrl={step.image}
                                    alt={t("admin.promo.stepLabel", { num: idx + 1 })}
                                    previewClassName="w-full aspect-[16/10]"
                                    stacked
                                    uploading={uploadingTarget === String(idx)}
                                    onUpload={(file) => uploadPromoImage(file, String(idx))}
                                    onRemove={() => updateStepField(idx, "image", "")}
                                />
                            </div>
                        ))
                    )}
                </div>

                <div className="lg:col-span-7 space-y-8">
                    {config.steps.map((step, idx) => (
                        <div key={step.id || idx} className={idx > 0 ? "pt-7 border-t border-white/8" : ""}>
                            <PromoStepEditor
                                step={step}
                                index={idx}
                                totalSteps={config.steps.length}
                                formLang={formLang}
                                stepError={errors.steps?.[idx]}
                                onFieldChange={updateStepField}
                                onRemove={removeStep}
                            />
                        </div>
                    ))}
                </div>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2.5 pt-6 border-t border-white/8">
                <button
                    type="button"
                    disabled={saving}
                    onClick={() => savePromo({ bumpVersion: false })}
                    className="px-5 py-3.5 rounded-xl bg-stone-800/40 hover:bg-white/10 border border-stone-600/75 text-sm font-medium text-white transition-all active:scale-95 disabled:opacity-50 cursor-pointer"
                >
                    {saving ? t("admin.promo.saving") : t("admin.promo.save")}
                </button>
                <button
                    type="button"
                    disabled={saving}
                    onClick={() => savePromo({ bumpVersion: true })}
                    className="px-5 py-3.5 rounded-xl bg-additional text-stone-950 text-sm font-medium hover:opacity-90 transition-all active:scale-95 disabled:opacity-50 cursor-pointer"
                >
                    {t("admin.promo.saveAndRepublish")}
                </button>
            </div>

            {previewOpen && (
                <PromoModal previewConfig={config} onPreviewClose={() => setPreviewOpen(false)} />
            )}
        </div>
    );
};

export default PromoManager;
