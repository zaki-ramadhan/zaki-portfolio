/* eslint-disable react/prop-types */
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Icon } from "@iconify-icon/react";

const STATE_CONFIG = {
    success: {
        icon: "solar:check-circle-bold",
        color: "text-emerald-400",
        bg: "bg-emerald-500/10 border-emerald-500/20",
        titleKey: "clientFeedback.states.successTitle",
        descKey: "clientFeedback.states.successDesc",
    },
    used: {
        icon: "solar:verified-check-bold",
        color: "text-amber-400",
        bg: "bg-amber-500/10 border-amber-500/20",
        titleKey: "clientFeedback.states.usedTitle",
        descKey: "clientFeedback.states.usedDesc",
    },
    expired: {
        icon: "solar:clock-circle-bold",
        color: "text-amber-400",
        bg: "bg-amber-500/10 border-amber-500/20",
        titleKey: "clientFeedback.states.expiredTitle",
        descKey: "clientFeedback.states.expiredDesc",
    },
    not_found: {
        icon: "solar:link-broken-bold",
        color: "text-red-400",
        bg: "bg-red-500/10 border-red-500/20",
        titleKey: "clientFeedback.states.invalidTitle",
        descKey: "clientFeedback.states.invalidDesc",
    },
    error: {
        icon: "solar:danger-triangle-bold",
        color: "text-red-400",
        bg: "bg-red-500/10 border-red-500/20",
        titleKey: "clientFeedback.states.errorTitle",
        descKey: "clientFeedback.states.errorDesc",
    },
};

const ClientFeedbackState = ({ status, onRetry }) => {
    const { t } = useTranslation();

    if (status === "loading") {
        return (
            <div className="py-14 flex flex-col items-center justify-center gap-3 text-stone-400">
                <div className="w-9 h-9 border-3 border-additional/25 border-t-additional rounded-full animate-spin" />
                <p className="text-sm">{t("clientFeedback.states.loading")}</p>
            </div>
        );
    }

    const cfg = STATE_CONFIG[status] || STATE_CONFIG.not_found;

    return (
        <div className="py-8 flex flex-col items-center text-center gap-4">
            <div className={`w-14 h-14 rounded-2xl border flex items-center justify-center ${cfg.bg}`}>
                <Icon icon={cfg.icon} width="30" className={cfg.color} />
            </div>
            <div className="space-y-1.5 max-w-sm">
                <h2 className="text-xl font-semibold text-white">{t(cfg.titleKey)}</h2>
                <p className="text-sm text-stone-400 leading-relaxed">{t(cfg.descKey)}</p>
            </div>
            <div className="flex items-center gap-3 pt-2">
                {status === "error" && onRetry && (
                    <button
                        type="button"
                        onClick={onRetry}
                        className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-sm font-medium text-white transition-colors cursor-pointer"
                    >
                        {t("clientFeedback.retry")}
                    </button>
                )}
                <Link
                    to="/"
                    className="px-5 py-2.5 rounded-xl bg-additional/15 hover:bg-additional/25 border border-additional/30 text-sm font-medium text-additional transition-colors"
                >
                    {t("clientFeedback.backHome")}
                </Link>
            </div>
        </div>
    );
};

export default ClientFeedbackState;

