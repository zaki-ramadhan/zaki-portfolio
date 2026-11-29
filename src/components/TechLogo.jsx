/* eslint-disable react/prop-types */
import StackIcon from "tech-stack-icons";
import { Icon } from "@iconify-icon/react";

const TechLogo = ({ icon, variant = "dark", className = "w-6 h-6", style }) => {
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
        <StackIcon
            name={icon}
            variant={variant}
            className={`shrink-0 ${className}`}
            style={style}
        />
    );
};

export default TechLogo;

