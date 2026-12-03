/* eslint-disable react/prop-types */
import { useEffect } from "react";
import { Icon } from "@iconify-icon/react";
import { useTranslation } from "react-i18next";
import { useAdminTestimonials, MAX_TESTIMONIAL_LEN } from "../../../hooks/admin/useAdminTestimonials";
import { adminFieldClass } from "../../../utils/formStyles";
import AutoResizeTextarea from "../../ui/AutoResizeTextarea";
import FormField from "../../ui/FormField";
import StarRating from "../../ui/StarRating";
import TestimonialInvitePanel from "./TestimonialInvitePanel";
import TestimonialItemCard from "./TestimonialItemCard";

const TestimonialsTab = ({ projectId, projectTitle = "", showNotify }) => {
    const { t } = useTranslation();
    const {
        testimonials, invites, loading, fetchError, submitting, creatingInvite,
        form, errors, setErrors, updateField,
        fetchTestimonials, addTestimonial, toggleApproval, deleteTestimonial,
        generateInvite, revokeInvite,
    } = useAdminTestimonials(showNotify);

    const resolveError = (key) => (key ? t(`clientFeedback.errors.${key}`, { defaultValue: key }) : "");

    useEffect(() => {
        setErrors({});
        if (projectId) fetchTestimonials(projectId);
    }, [projectId, fetchTestimonials, setErrors]);

    if (!projectId) {
        return (
            <div className="flex flex-col items-center justify-center py-16 text-stone-400 gap-3">
                <Icon icon="solar:lock-keyhole-bold" width="40" className="opacity-40" />
                <p className="text-sm font-medium text-center max-w-xs">{t("admin.reviews.saveFirst")}</p>
            </div>
        );
    }

    return (
        <div className="space-y-6 animate-in slide-in-from-left duration-300">
            <TestimonialInvitePanel
                projectId={projectId}
                projectTitle={projectTitle}
                invites={invites}
                creatingInvite={creatingInvite}
                onGenerate={generateInvite}
                onRevoke={revokeInvite}
                showNotify={showNotify}
            />

            <div className="space-y-4 pt-2 border-t border-white/8">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <FormField label={t("admin.reviews.name")} required error={resolveError(errors.name)} variant="admin">
                        <input
                            value={form.name}
                            maxLength={80}
                            aria-invalid={Boolean(errors.name)}
                            onChange={(e) => updateField("name", e.target.value)}
                            placeholder={t("admin.reviews.namePlaceholder")}
                            className={adminFieldClass(Boolean(errors.name))}
                        />
                    </FormField>
                    <FormField label={t("admin.reviews.email")} error={resolveError(errors.email)} variant="admin">
                        <input
                            type="email"
                            value={form.email}
                            aria-invalid={Boolean(errors.email)}
                            onChange={(e) => updateField("email", e.target.value)}
                            placeholder={t("admin.reviews.emailPlaceholder")}
                            className={adminFieldClass(Boolean(errors.email))}
                        />
                    </FormField>
                </div>

                <FormField label={t("admin.reviews.rating")} error={resolveError(errors.rating)} variant="admin">
                    <StarRating value={form.rating} onChange={(v) => updateField("rating", v)} />
                </FormField>

                <FormField
                    label={t("admin.reviews.message")}
                    required
                    error={resolveError(errors.message)}
                    counter={`${form.message.length}/${MAX_TESTIMONIAL_LEN}`}
                    variant="admin"
                >
                    <AutoResizeTextarea
                        value={form.message}
                        aria-invalid={Boolean(errors.message)}
                        onChange={(e) => updateField("message", e.target.value)}
                        placeholder={t("admin.reviews.messagePlaceholder")}
                        rows={3}
                        maxLength={MAX_TESTIMONIAL_LEN}
                        className={adminFieldClass(Boolean(errors.message))}
                    />
                </FormField>

                <button
                    type="button"
                    disabled={submitting}
                    onClick={() => addTestimonial(projectId)}
                    className="w-full py-3 rounded-xl bg-additional/10 hover:bg-additional/20 text-additional border border-additional/20 font-medium text-sm transition-all active:scale-95 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                >
                    {submitting
                        ? <><div className="w-4 h-4 border-2 border-additional/30 border-t-additional rounded-full animate-spin" /><span>{t("admin.reviews.saving")}</span></>
                        : <><Icon icon="lucide:plus" width="18" /><span>{t("admin.reviews.addBtn")}</span></>
                    }
                </button>
            </div>

            <div className="space-y-6 pt-4 border-t border-white/8">
                <p className="text-sm text-stone-500 font-medium">
                    {loading ? t("admin.reviews.loading") : t("admin.reviews.count", { count: testimonials.length })}
                </p>

                {loading && (
                    <div className="flex justify-center py-8">
                        <div className="w-8 h-8 border-2 border-additional/20 border-t-additional rounded-full animate-spin" />
                    </div>
                )}

                {!loading && fetchError && (
                    <div className="flex flex-col items-center py-6 text-red-400 gap-2 text-center">
                        <p className="text-sm">{fetchError}</p>
                        <button
                            type="button"
                            onClick={() => fetchTestimonials(projectId)}
                            className="text-sm px-3.5 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-stone-200 border border-white/10 transition-colors cursor-pointer"
                        >
                            {t("admin.reviews.retry")}
                        </button>
                    </div>
                )}

                {!loading && !fetchError && testimonials.length === 0 && (
                    <div className="flex flex-col items-center py-10 text-stone-400 gap-2">
                        <Icon icon="solar:chat-square-broken" width="36" className="opacity-30" />
                        <p className="text-sm font-medium">{t("admin.reviews.empty")}</p>
                    </div>
                )}

                {testimonials.map((item) => (
                    <TestimonialItemCard
                        key={item.id}
                        item={item}
                        projectId={projectId}
                        onToggleApproval={toggleApproval}
                        onDelete={deleteTestimonial}
                    />
                ))}
            </div>
        </div>
    );
};

export default TestimonialsTab;
