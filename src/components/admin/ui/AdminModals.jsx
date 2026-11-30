/* eslint-disable react/prop-types */
import { Icon } from "@iconify-icon/react";
import { useTranslation } from "react-i18next";
import { useBackToClose } from "../../../hooks/useBackToClose";

const ConfirmModalShell = ({
    isOpen,
    onClose,
    onConfirm,
    icon,
    iconWrapClass,
    iconClass,
    title,
    description,
    confirmLabel,
    confirmClass,
    cancelLabel = "Cancel",
}) => {
    useBackToClose(isOpen, onClose);

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
            <div
                className="absolute inset-0 bg-black/60 backdrop-blur-md animate-in fade-in duration-300"
                onClick={onClose}
            />
            <div className="bg-stone-900 border border-white/10 p-5 sm:p-6 rounded-3xl max-w-xs sm:max-w-sm w-full max-h-[85vh] overflow-y-auto relative z-10 shadow-2xl animate-in zoom-in-95 duration-300">
                <div className="flex flex-col items-center">
                    <div className={`w-14 h-14 rounded-full flex items-center justify-center mb-4 ring-4 ${iconWrapClass}`}>
                        <Icon icon={icon} className={iconClass} width="28" />
                    </div>
                    <h3 className="text-lg font-medium text-center mb-1.5 text-white">
                        {title}
                    </h3>
                    <p className="text-stone-400 text-center text-sm mb-5 leading-relaxed">
                        {description}
                    </p>
                    <div className="flex flex-col w-full gap-2.5">
                        <button
                            type="button"
                            onClick={onConfirm}
                            className={`w-full py-3 rounded-xl font-medium text-sm transition-all active:scale-95 cursor-pointer ${confirmClass}`}
                        >
                            {confirmLabel}
                        </button>
                        <button
                            type="button"
                            onClick={onClose}
                            className="w-full py-3 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-300 font-medium text-sm transition-all active:scale-95 cursor-pointer"
                        >
                            {cancelLabel}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export const DeleteModal = ({ isOpen, onClose, onConfirm, type }) => {
    const { t } = useTranslation();
    const localizedType = t(`admin.modals.types.${type || "project"}`, {
        defaultValue: type === "tech_stack" ? "tech stack" : type || "",
    });
    const capitalizedType = localizedType.charAt(0).toUpperCase() + localizedType.slice(1);

    return (
        <ConfirmModalShell
            isOpen={isOpen}
            onClose={onClose}
            onConfirm={onConfirm}
            icon="solar:trash-bin-minimalistic-bold"
            iconWrapClass="bg-red-500/10 ring-red-500/5"
            iconClass="text-red-500"
            title={t("admin.modals.deleteTitle")}
            description={t("admin.modals.deleteDesc", { type: localizedType })}
            confirmLabel={t("admin.modals.deleteConfirm", { type: capitalizedType })}
            confirmClass="bg-red-500 hover:bg-red-600 text-white shadow-lg shadow-red-500/20"
            cancelLabel={t("admin.common.cancel")}
        />
    );
};

export const LogoutModal = ({ isOpen, onClose, onConfirm }) => {
    const { t } = useTranslation();

    return (
        <ConfirmModalShell
            isOpen={isOpen}
            onClose={onClose}
            onConfirm={onConfirm}
            icon="solar:logout-2-bold"
            iconWrapClass="bg-amber-500/10 ring-amber-500/5"
            iconClass="text-amber-500"
            title={t("admin.modals.logoutTitle")}
            description={t("admin.modals.logoutDesc")}
            confirmLabel={t("admin.modals.logoutConfirm")}
            confirmClass="bg-amber-500 hover:bg-amber-600 text-stone-900 shadow-lg shadow-amber-500/20"
            cancelLabel={t("admin.modals.stayLoggedIn")}
        />
    );
};
