/* eslint-disable react/prop-types */
import { useEffect, useState } from "react";
import { Icon } from "@iconify-icon/react";
import { useTranslation } from "react-i18next";
import { fetchCvSettings, saveCvEnabled } from "../../utils/cvService";

const CvVisibilityToggle = ({ showNotify }) => {
    const { t } = useTranslation();
    const [cvEnabled, setCvEnabled] = useState(true);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        let cancelled = false;
        fetchCvSettings()
            .then((res) => {
                if (!cancelled) setCvEnabled(res.cvEnabled);
            })
            .catch(() => {})
            .finally(() => {
                if (!cancelled) setLoading(false);
            });
        return () => {
            cancelled = true;
        };
    }, []);

    const handleToggle = async () => {
        if (loading || saving) return;
        const next = !cvEnabled;
        setSaving(true);
        try {
            await saveCvEnabled(next);
            setCvEnabled(next);
            showNotify?.(next ? "CV button shown on portfolio." : "CV button hidden from portfolio.");
        } catch (err) {
            showNotify?.(err.message || "Failed to update CV visibility", "error");
        } finally {
            setSaving(false);
        }
    };

    return (
        <button
            type="button"
            disabled={loading || saving}
            onClick={handleToggle}
            className={`px-4 py-3.5 rounded-xl border text-sm font-medium transition-all active:scale-95 disabled:opacity-50 cursor-pointer flex items-center gap-2 shrink-0 ${
                cvEnabled
                    ? "bg-emerald-500/15 border-emerald-500/30 text-emerald-400"
                    : "bg-stone-800/40 border-stone-600/75 text-stone-300"
            }`}
        >
            <Icon icon={cvEnabled ? "solar:eye-bold" : "solar:eye-closed-bold"} width="16" />
            <span>{cvEnabled ? t("admin.experiences.cvVisible") : t("admin.experiences.cvHidden")}</span>
        </button>
    );
};

export default CvVisibilityToggle;

