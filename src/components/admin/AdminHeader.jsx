/* eslint-disable react/prop-types */
import { Link } from "react-router-dom";
import { Icon } from "@iconify-icon/react";
import { useTranslation } from "react-i18next";
import DropdownLanguages from "../DropdownLanguages";
import AiKeySettingsButton from "./ui/AiKeySettingsButton";

const AdminHeader = ({ onLogout, onNotify }) => {
    const { t } = useTranslation();

    return (
        <header className="sticky top-0 z-40 bg-stone-950/85 backdrop-blur-xl border-b border-white/5 -mx-2.5 px-2.5 md:-mx-8 md:px-8 py-3 flex flex-col md:flex-row justify-between items-start md:items-center mb-5 gap-3">
            <div className="flex flex-col">
                <div className="flex items-center gap-3">
                    <Link to="/" className="w-9 h-9 rounded-xl bg-stone-900 border border-white/10 flex items-center justify-center text-stone-400 hover:text-white hover:bg-stone-800 transition-all active:scale-90" aria-label={t("admin.header.backToHome")}>
                        <Icon icon="solar:home-2-bold" width="20" />
                    </Link>
                    <h1 className="text-xl md:text-2xl font-medium bg-gradient-to-r from-additional to-stone-400 bg-clip-text text-transparent">
                        {t("admin.header.title")}
                    </h1>
                </div>
            </div>
            <div className="flex flex-wrap items-center gap-3">
                <DropdownLanguages className="ms-0" />
                <AiKeySettingsButton onNotify={onNotify} />
                <button 
                    type="button"
                    onClick={onLogout} 
                    className="inline-flex items-center gap-2 bg-stone-900/80 hover:bg-red-500/10 text-stone-200 hover:text-red-300 px-3.5 py-1.5 rounded-xl transition-all border border-white/10 hover:border-red-500/30 text-sm font-medium cursor-pointer"
                >
                    <span>{t("admin.header.signOut")}</span>
                    <Icon icon="solar:logout-2-linear" width="16" className="-scale-x-100 text-red-400" />
                </button>
            </div>
        </header>
    );
};

export default AdminHeader;
