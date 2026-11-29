/* eslint-disable react/prop-types */
import { useTranslation } from "react-i18next";

const LastUpdatedBadge = ({ className = "" }) => {
    const { t } = useTranslation();

    return (
        <span
            className={`inline-block max-w-[150px] truncate whitespace-nowrap px-2 py-0.5 rounded-lg bg-amber-500/15 text-amber-300 text-sm font-normal shrink-0 animate-pulse ${className}`}
        >
            {t("admin.common.lastUpdated")}
        </span>
    );
};

export default LastUpdatedBadge;
