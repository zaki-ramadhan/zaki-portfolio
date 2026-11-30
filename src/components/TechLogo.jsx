/* eslint-disable react/prop-types */
import { Icon } from "@iconify-icon/react";

const TechLogo = ({ icon, className = "w-6 h-6", style }) => {
    if (!icon) return null;

    if (icon.includes(":")) {
        return (
            <span
                className={`inline-flex items-center justify-center shrink-0 ${className}`}
                style={style}
            >
                <Icon icon={icon} width="100%" height="100%" />
            </span>
        );
    }

    return (
        <img
            key={icon}
            src={`${import.meta.env.BASE_URL}tech-icons/${icon}.svg`}
            alt={icon}
            loading="lazy"
            decoding="async"
            draggable={false}
            onError={(e) => {
                e.currentTarget.style.visibility = "hidden";
            }}
            className={`shrink-0 object-contain select-none ${className}`}
            style={style}
        />
    );
};

export default TechLogo;

