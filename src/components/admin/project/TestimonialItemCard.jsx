/* eslint-disable react/prop-types */
import { Icon } from "@iconify-icon/react";
import { useTranslation } from "react-i18next";
import StarRating from "../../ui/StarRating";
import { maskEmail, maskInlineEmails } from "../../../utils/privacy";

const TestimonialItemCard = ({ item, projectId, onToggleApproval, onDelete }) => {
    const { t } = useTranslation();
    const rawDate = item.createdAt;
    const d = rawDate?.toDate ? rawDate.toDate() : rawDate ? new Date(rawDate) : null;
    const hasValidDate = Boolean(d && !isNaN(d));
    const isApproved = item.approved !== false;
    const maskedEmail = maskEmail(item.email);

    return (
        <div className="space-y-2.5">
            <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 space-y-0.5">
                    <div className="flex items-center gap-2 flex-wrap">
                        <p className="text-sm font-medium text-stone-200 truncate">{item.name}</p>
                        <span
                            className={`text-sm font-medium px-2 py-0.5 rounded-md ${
                                isApproved
                                    ? "bg-emerald-500/15 text-emerald-400"
                                    : "bg-amber-500/15 text-amber-400"
                            }`}
                        >
                            {isApproved ? t("admin.reviews.visible") : t("admin.reviews.hidden")}
                        </span>
                    </div>
                    {maskedEmail && <p className="text-sm text-stone-400 truncate">{maskedEmail}</p>}
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                    <button
                        type="button"
                        onClick={() => onToggleApproval(projectId, item.id, !isApproved)}
                        aria-label={isApproved ? "Hide testimonial" : "Show testimonial"}
                        className={`w-9 h-9 rounded-xl border transition-all active:scale-90 cursor-pointer flex items-center justify-center ${
                            isApproved
                                ? "bg-stone-800 text-stone-300 border-white/10 hover:bg-stone-700"
                                : "bg-emerald-500/15 text-emerald-400 border-emerald-500/25 hover:bg-emerald-500/25"
                        }`}
                    >
                        <Icon icon={isApproved ? "solar:eye-closed-bold" : "solar:eye-bold"} width="16" />
                    </button>
                    <button
                        type="button"
                        onClick={() => onDelete(projectId, item.id)}
                        aria-label="Delete review"
                        className="w-9 h-9 rounded-xl bg-stone-800 text-stone-400 hover:bg-red-500 hover:text-white flex items-center justify-center transition-all active:scale-90 cursor-pointer"
                    >
                        <Icon icon="solar:trash-bin-minimalistic-bold" width="16" className="pointer-events-none" />
                    </button>
                </div>
            </div>

            <StarRating value={item.rating} readOnly size={14} />
            <p className="text-sm text-stone-300 leading-relaxed whitespace-pre-wrap break-words">
                {maskInlineEmails(item.message)}
            </p>

            <div className="flex items-center justify-between text-sm font-medium text-stone-400">
                {hasValidDate ? (
                    <>
                        <span>{d.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" })}</span>
                        <span>{d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false })}</span>
                    </>
                ) : (
                    <span>-</span>
                )}
            </div>
        </div>
    );
};

export default TestimonialItemCard;
