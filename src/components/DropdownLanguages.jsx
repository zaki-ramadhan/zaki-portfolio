/* eslint-disable react/prop-types */
import { useState, useEffect } from "react";
import i18n from "../i18n";
import { Icon } from "@iconify-icon/react";
import { languagesData } from "@utils/languagesData";

const DropdownLanguages = ({ className = "ms-6" }) => {
    const [language, setLanguage] = useState(() => localStorage.getItem("language") || "en");

    const toggleLanguage = () => {
        const nextLang = language === "id" ? "en" : "id";
        setLanguage(nextLang);
        i18n.changeLanguage(nextLang);
        localStorage.setItem("language", nextLang);
    };

    useEffect(() => {
        const savedLanguage = localStorage.getItem("language");
        if (savedLanguage && savedLanguage !== i18n.language) {
            i18n.changeLanguage(savedLanguage);
            setLanguage(savedLanguage);
        }
    }, []);

    const enFlag = languagesData.find((l) => l.code === "en")?.flag || "twemoji:flag-united-kingdom";
    const idFlag = languagesData.find((l) => l.code === "id")?.flag || "twemoji:flag-indonesia";
    const isId = language === "id";

    return (
        <button
            type="button"
            role="switch"
            aria-checked={isId}
            aria-label="Toggle language between English and Indonesian"
            onClick={toggleLanguage}
            className={`switch-language-btn inline-flex items-center gap-2.5 cursor-pointer select-none group focus:outline-none ${className}`}
        >
            <span
                className={`inline-flex items-center gap-1.5 text-sm font-medium transition-colors ${
                    !isId ? "text-white" : "text-stone-400 group-hover:text-stone-200"
                }`}
            >
                <Icon icon={enFlag} width="18" height="18" className="rounded-full shrink-0" />
                <span>EN</span>
            </span>

            <span
                className={`relative w-11 h-6 rounded-full border p-0.5 transition-all duration-300 flex items-center ${
                    isId
                        ? "bg-additional border-additional shadow-[0_0_12px_rgba(196,177,172,0.3)]"
                        : "bg-stone-700/80 border-white/30 group-hover:border-white/50"
                }`}
            >
                <span
                    className={`w-[18px] h-[18px] rounded-full shadow-md transition-all duration-300 ease-out ${
                        isId
                            ? "translate-x-5 bg-stone-950"
                            : "translate-x-0 bg-white"
                    }`}
                />
            </span>

            <span
                className={`inline-flex items-center gap-1.5 text-sm font-medium transition-colors ${
                    isId ? "text-additional" : "text-stone-400 group-hover:text-stone-200"
                }`}
            >
                <span>ID</span>
                <Icon icon={idFlag} width="18" height="18" className="rounded-full shrink-0" />
            </span>
        </button>
    );
};

export default DropdownLanguages;
