/* eslint-disable react/prop-types */
import { Icon } from "@iconify-icon/react";
import { useTranslation } from "react-i18next";

const LANGUAGES = [
    { id: "en", labelKey: "admin.common.english", icon: "twemoji:flag-united-states" },
    { id: "id", labelKey: "admin.common.indonesian", icon: "twemoji:flag-indonesia" },
];

const AdminLangToggle = ({ value, onChange }) => {
    const { t } = useTranslation();

    return (
        <div className="flex justify-center">
            <div className="flex bg-stone-950 border border-white/10 rounded-xl p-1 w-full sm:w-auto gap-1">
                {LANGUAGES.map((lang) => {
                    const isActive = value === lang.id;
                    return (
                        <button
                            key={lang.id}
                            type="button"
                            onClick={() => onChange(lang.id)}
                            className={`flex-1 sm:flex-none flex items-center justify-center gap-2 px-5 py-2 rounded-lg text-sm font-medium transition-all cursor-pointer ${
                                isActive
                                    ? "bg-stone-600 text-white shadow-sm ring-1 ring-white/25"
                                    : "text-stone-400 hover:text-stone-200 hover:bg-white/5"
                            }`}
                        >
                            <Icon icon={lang.icon} width="16" />
                            <span>{t(lang.labelKey)}</span>
                        </button>
                    );
                })}
            </div>
        </div>
    );
};

export default AdminLangToggle;

