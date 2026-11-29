/* eslint-disable react/prop-types */
import { Icon } from "@iconify-icon/react";

const BilingualLabel = ({ label, lang = "en", required = false, countText = "" }) => {
    const isEn = lang === "en";

    return (
        <label className="text-sm text-stone-400 font-medium flex items-center gap-2">
            <Icon
                icon={isEn ? "twemoji:flag-united-states" : "twemoji:flag-indonesia"}
                width="14"
            />
            <span>
                {label} ({String(lang).toUpperCase()})
                {countText && <span className="text-xs text-stone-500 ml-1">({countText})</span>}
                {required && <span className="text-red-500">*</span>}
            </span>
        </label>
    );
};

export default BilingualLabel;

