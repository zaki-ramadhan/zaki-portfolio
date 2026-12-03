/* eslint-disable react/prop-types */
import { useState } from "react";
import { Icon } from "@iconify-icon/react";
import { useTranslation } from "react-i18next";
import { buildInviteUrl, isTimestampExpired, toTimestampMillis } from "../../../utils/testimonialService";
import CustomSelect from "../inputs/CustomSelect";

const TestimonialInvitePanel = ({
    projectId,
    projectTitle,
    invites,
    creatingInvite,
    onGenerate,
    onRevoke,
    showNotify,
}) => {
    const { t } = useTranslation();
    const [expiryDays, setExpiryDays] = useState(7);
    const [copiedId, setCopiedId] = useState(null);

    const expiryOptions = [
        { value: 7, label: t("admin.reviews.expiry7") },
        { value: 14, label: t("admin.reviews.expiry14") },
        { value: 30, label: t("admin.reviews.expiry30") },
        { value: 0, label: t("admin.reviews.expiryNone") },
    ];

    const getInviteStatus = (invite) => {
        if (invite.used) return { label: t("admin.reviews.statusUsed"), cls: "bg-stone-700/60 text-stone-300" };
        if (isTimestampExpired(invite.expiresAt)) {
            return { label: t("admin.reviews.statusExpired"), cls: "bg-red-500/15 text-red-400" };
        }
        return { label: t("admin.reviews.statusActive"), cls: "bg-emerald-500/15 text-emerald-400" };
    };

    const formatExpiryMeta = (invite) => {
        const ms = toTimestampMillis(invite.expiresAt);
        if (!ms) return t("admin.reviews.noExpiry");
        const date = new Date(ms).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
        return t("admin.reviews.expiresOn", { date });
    };

    const handleCopy = async (token) => {
        const url = buildInviteUrl(token);
        if (navigator.clipboard?.writeText) {
            await navigator.clipboard.writeText(url).catch(() => {});
            setCopiedId(token);
            setTimeout(() => setCopiedId((prev) => (prev === token ? null : prev)), 1500);
            showNotify("Invite link copied!");
        }
    };

    return (
        <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                    <h4 className="text-sm font-semibold text-stone-200">{t("admin.reviews.inviteTitle")}</h4>
                    <p className="text-sm text-stone-400 leading-relaxed">{t("admin.reviews.inviteDesc")}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                    <div className="w-36">
                        <CustomSelect
                            name="expiryDays"
                            value={expiryDays}
                            onChange={(e) => setExpiryDays(Number(e.target.value))}
                            options={expiryOptions}
                            allowClear={false}
                        />
                    </div>
                    <button
                        type="button"
                        disabled={creatingInvite}
                        onClick={() => onGenerate({ projectId, projectTitle, expiryDays })}
                        className="px-4 py-3.5 rounded-xl bg-additional/15 hover:bg-additional/25 text-additional border border-additional/25 text-sm font-medium transition-all active:scale-95 flex items-center gap-2 disabled:opacity-50 disabled:active:scale-100 cursor-pointer shrink-0"
                    >
                        <Icon icon="solar:link-minimalistic-2-bold" width="16" />
                        <span>{creatingInvite ? t("admin.reviews.creating") : t("admin.reviews.createLink")}</span>
                    </button>
                </div>
            </div>

            {invites.length > 0 && (
                <div className="space-y-3 max-h-56 overflow-y-auto">
                    {invites.map((inv) => {
                        const status = getInviteStatus(inv);
                        const isActive = !inv.used && !isTimestampExpired(inv.expiresAt);
                        return (
                            <div key={inv.id} className="space-y-1.5">
                                <div className="flex items-center gap-2">
                                    <div className="flex-1 min-w-0 bg-stone-800/40 border border-stone-600/75 rounded-xl px-3.5 py-2.5 flex items-center gap-2.5">
                                        <span className={`text-sm font-medium px-2 py-0.5 rounded-md shrink-0 ${status.cls}`}>
                                            {status.label}
                                        </span>
                                        <span className="text-sm text-stone-200 font-mono truncate min-w-0 flex-1">
                                            {buildInviteUrl(inv.id)}
                                        </span>
                                    </div>

                                    {isActive && (
                                        <button
                                            type="button"
                                            onClick={() => handleCopy(inv.id)}
                                            aria-label="Copy invite link"
                                            className={`w-[46px] h-[46px] rounded-xl border flex items-center justify-center transition-all active:scale-90 cursor-pointer shrink-0 ${
                                                copiedId === inv.id
                                                    ? "bg-emerald-500/15 border-emerald-500/40 text-emerald-400"
                                                    : "bg-stone-800/40 hover:bg-white/10 border-stone-600/75 text-stone-300 hover:text-white"
                                            }`}
                                        >
                                            <Icon icon={copiedId === inv.id ? "solar:check-circle-bold" : "solar:copy-bold"} width="18" />
                                        </button>
                                    )}
                                    <button
                                        type="button"
                                        onClick={() => onRevoke(inv.id)}
                                        aria-label="Delete invite"
                                        className="w-[46px] h-[46px] rounded-xl bg-stone-800/40 hover:bg-red-500/20 border border-stone-600/75 hover:border-red-500/40 text-stone-400 hover:text-red-400 flex items-center justify-center transition-all active:scale-90 cursor-pointer shrink-0"
                                    >
                                        <Icon icon="solar:trash-bin-minimalistic-bold" width="18" />
                                    </button>
                                </div>
                                <p className="text-sm text-stone-400 pl-1">{formatExpiryMeta(inv)}</p>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default TestimonialInvitePanel;
