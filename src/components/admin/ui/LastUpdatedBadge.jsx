/* eslint-disable react/prop-types */
import { useTranslation } from "react-i18next";

const LastUpdatedBadge = ({ className = "" }) => {
    const { t } = useTranslation();

    return (
        <span
            className={`inline-flex items-center px-2 py-0.5 rounded-lg bg-amber-500/15 text-amber-300 text-xs font-normal shrink-0 animate-pulse ${className}`}
        >
            {t("admin.common.lastUpdated")}
        </span>
    );
};

export default LastUpdatedBadge;
