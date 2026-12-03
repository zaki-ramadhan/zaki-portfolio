/* eslint-disable react/prop-types */
import { useNavigate } from "react-router-dom";
import { Icon } from "@iconify-icon/react";
import { useAuth } from "../../utils/useAuth";

/**
 * Renders an admin-only quick-edit button when authenticated.
 */
const AdminQuickEditButton = ({
    to,
    onBeforeNavigate,
    label = "Edit",
    ariaLabel = "Edit in admin",
    iconOnly = false,
    className = "",
}) => {
    const navigate = useNavigate();
    const { user } = useAuth();

    if (!user || !to) return null;

    const handleClick = (e) => {
        e.stopPropagation();
        onBeforeNavigate?.();
        navigate(to);
    };

    return (
        <button
            type="button"
            onClick={handleClick}
            aria-label={ariaLabel}
            className={`h-9 ${iconOnly ? "w-9 justify-center" : "px-3 gap-1.5"} rounded-xl bg-additional/15 hover:bg-additional/25 border border-additional/30 text-additional text-sm font-medium inline-flex items-center transition-colors shrink-0 cursor-pointer ${className}`}
        >
            <Icon icon="solar:pen-new-square-bold" width="16" />
            {!iconOnly && <span className="hidden sm:inline">{label}</span>}
        </button>
    );
};

export default AdminQuickEditButton;

