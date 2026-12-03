/* eslint-disable react/prop-types */
import { useTranslation } from "react-i18next";
import { Icon } from "@iconify-icon/react";
import StarRating from "../ui/StarRating";
import AutoResizeTextarea from "../ui/AutoResizeTextarea";
import FormField from "../ui/FormField";
import { publicFieldClass } from "../../utils/formStyles";
import { handleEnterNavigation } from "../../utils/formKeyboard";
import { MAX_NAME_LEN, MAX_TESTIMONIAL_LEN } from "../../utils/testimonialValidation";

const ClientFeedbackForm = ({ form, errors, submitErrorKey, submitting, onChange, onBlur, onSubmit }) => {
    const { t } = useTranslation();
    const resolveError = (key) => (key ? t(`clientFeedback.errors.${key}`) : "");

    return (
        <form onSubmit={onSubmit} onKeyDown={handleEnterNavigation} noValidate className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField label={t("clientFeedback.fields.name")} required error={resolveError(errors.name)}>
                    <input
                        type="text"
                        value={form.name}
                        maxLength={MAX_NAME_LEN}
                        aria-invalid={Boolean(errors.name)}
                        onChange={(e) => onChange("name", e.target.value)}
                        onBlur={() => onBlur?.("name")}
                        placeholder={t("clientFeedback.fields.namePlaceholder")}
                        className={publicFieldClass(Boolean(errors.name))}
                    />
                </FormField>

                <FormField
                    label={t("clientFeedback.fields.email")}
                    error={resolveError(errors.email)}
                    hint={t("clientFeedback.privacyHint")}
                >
                    <input
                        type="email"
                        value={form.email}
                        aria-invalid={Boolean(errors.email)}
                        onChange={(e) => onChange("email", e.target.value)}
                        onBlur={() => onBlur?.("email")}
                        placeholder={t("clientFeedback.fields.emailPlaceholder")}
                        className={publicFieldClass(Boolean(errors.email))}
                    />
                </FormField>
            </div>

            <FormField label={t("clientFeedback.fields.rating")} error={resolveError(errors.rating)}>
                <StarRating value={form.rating} onChange={(v) => onChange("rating", v)} size={24} />
            </FormField>

            <FormField
                label={t("clientFeedback.fields.message")}
                required
                error={resolveError(errors.message)}
                counter={`${form.message.length}/${MAX_TESTIMONIAL_LEN}`}
            >
                <AutoResizeTextarea
                    value={form.message}
                    rows={5}
                    maxLength={MAX_TESTIMONIAL_LEN}
                    aria-invalid={Boolean(errors.message)}
                    onChange={(e) => onChange("message", e.target.value)}
                    onBlur={() => onBlur?.("message")}
                    placeholder={t("clientFeedback.fields.messagePlaceholder")}
                    className={publicFieldClass(Boolean(errors.message), "py-4 px-4")}
                />
            </FormField>

            {submitErrorKey && (
                <div className="rounded-xl bg-red-500/10 border border-red-500/30 px-4 py-3 text-sm text-red-300">
                    {resolveError(submitErrorKey)}
                </div>
            )}

            <button
                type="submit"
                disabled={submitting}
                className="w-full relative overflow-hidden group/btn bg-gradient-to-br from-emerald-500 via-emerald-600 to-teal-700 text-white font-medium py-4 rounded-xl shadow-[0_0_20px_rgba(16,185,129,0.15)] hover:shadow-[0_0_30px_rgba(16,185,129,0.3)] hover:scale-[1.01] active:scale-[0.99] transition-all flex items-center justify-center gap-2 disabled:opacity-70 disabled:hover:scale-100 cursor-pointer"
            >
                <div className="absolute inset-0 bg-white/10 translate-y-full group-hover/btn:translate-y-0 transition-transform duration-300" />
                <div className="relative flex items-center justify-center gap-2">
                    {submitting ? (
                        <>
                            <Icon icon="line-md:loading-twotone-loop" width="24" />
                            <span>{t("clientFeedback.submitting")}</span>
                        </>
                    ) : (
                        <>
                            <span>{t("clientFeedback.submit")}</span>
                            <Icon icon="solar:plain-2-bold" width="22" className="group-hover/btn:translate-x-1 group-hover/btn:-translate-y-1 transition-transform" />
                        </>
                    )}
                </div>
            </button>
        </form>
    );
};

export default ClientFeedbackForm;
