/* eslint-disable react/prop-types */
import { Icon } from "@iconify-icon/react";
import { useTranslation } from "react-i18next";
import { adminFieldClass } from "../../../utils/formStyles";
import { MAX_PROMO_DESC_LEN, MAX_PROMO_TITLE_LEN } from "../../../utils/promoValidation";
import AutoResizeTextarea from "../../ui/AutoResizeTextarea";
import FormField from "../../ui/FormField";

const PromoStepEditor = ({
    step,
    index,
    totalSteps,
    formLang,
    stepError = {},
    onFieldChange,
    onRemove,
}) => {
    const { t } = useTranslation();
    const titleKey = `title_${formLang}`;
    const descKey = `desc_${formLang}`;
    const langCode = formLang.toUpperCase();
    const resolveError = (key) => (key ? t(`admin.promo.errors.${key}`, { defaultValue: key }) : "");

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-white">
                    {t("admin.promo.stepLabel", { num: index + 1 })}
                </span>
                {totalSteps > 1 && (
                    <button
                        type="button"
                        onClick={() => onRemove(index)}
                        aria-label="Remove step"
                        className="w-9 h-9 rounded-xl bg-stone-800 text-stone-400 hover:bg-red-500 hover:text-white flex items-center justify-center transition-all active:scale-90 cursor-pointer shrink-0"
                    >
                        <Icon icon="solar:trash-bin-minimalistic-bold" width="16" className="pointer-events-none" />
                    </button>
                )}
            </div>

            <FormField
                label={t("admin.promo.stepTitle", { lang: langCode })}
                required
                error={resolveError(stepError.title)}
                variant="admin"
            >
                <input
                    value={step[titleKey] || ""}
                    maxLength={MAX_PROMO_TITLE_LEN}
                    onChange={(e) => onFieldChange(index, titleKey, e.target.value)}
                    placeholder={t("admin.promo.stepTitlePlaceholder")}
                    className={adminFieldClass(Boolean(stepError.title))}
                />
            </FormField>

            <FormField
                label={t("admin.promo.stepDesc", { lang: langCode })}
                required
                error={resolveError(stepError.desc)}
                counter={`${(step[descKey] || "").length}/${MAX_PROMO_DESC_LEN}`}
                variant="admin"
            >
                <AutoResizeTextarea
                    value={step[descKey] || ""}
                    rows={3}
                    maxLength={MAX_PROMO_DESC_LEN}
                    onChange={(e) => onFieldChange(index, descKey, e.target.value)}
                    placeholder={t("admin.promo.stepDescPlaceholder")}
                    className={adminFieldClass(Boolean(stepError.desc))}
                />
            </FormField>
        </div>
    );
};

export default PromoStepEditor;
