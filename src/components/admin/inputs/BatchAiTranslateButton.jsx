/* eslint-disable react/prop-types */
import { Icon } from "@iconify-icon/react";
import { useAiTranslate } from "../../../hooks/admin/useAiTranslate";

const hasValue = (val) =>
    Array.isArray(val)
        ? val.some((item) => String(item || "").trim())
        : Boolean(String(val || "").trim());

const isSameValue = (a, b) => {
    if (Array.isArray(a) && Array.isArray(b)) {
        const cleanA = a.map((v) => String(v || "").trim()).filter(Boolean);
        const cleanB = b.map((v) => String(v || "").trim()).filter(Boolean);
        return cleanA.length === cleanB.length && cleanA.every((v, i) => v === cleanB[i]);
    }
    return String(a || "").trim() === String(b || "").trim();
};

const BatchAiTranslateButton = ({
    sourceLang,
    targetLang,
    entries = [],
    context,
    onTranslated,
    onNotify,
}) => {
    const { hasApiKey, isTranslating, status, translateBatch } = useAiTranslate(onNotify);
    const hasAnySource = entries.some((entry) => hasValue(entry.sourceValue));

    const handleTrigger = async () => {
        if (!hasApiKey) {
            onNotify?.("AI API key is not set. Click 'Set AI Key' in the top header.", "error");
            return;
        }

        const pendingFields = {};
        for (const { key, sourceValue, targetValue } of entries) {
            if (hasValue(sourceValue) && (!hasValue(targetValue) || isSameValue(sourceValue, targetValue))) {
                pendingFields[key] = Array.isArray(sourceValue)
                    ? sourceValue.map((s) => String(s || "").trim()).filter(Boolean)
                    : String(sourceValue).trim();
            }
        }

        if (Object.keys(pendingFields).length === 0) {
            onNotify?.(`All ${targetLang.toUpperCase()} fields are already filled.`, "info");
            return;
        }

        await translateBatch({
            fields: pendingFields,
            sourceLang,
            targetLang,
            context,
            onSuccess: onTranslated,
        });
    };

    const buttonStyle = status === "success"
        ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/20"
        : status === "error"
            ? "bg-red-500/15 text-red-400 border-red-500/30 hover:bg-red-500/20"
            : "bg-additional/10 text-additional border-additional/20 hover:bg-additional/20";

    const buttonIcon = isTranslating
        ? "solar:refresh-circle-linear"
        : status === "success"
            ? "solar:check-circle-bold"
            : status === "error"
                ? "solar:danger-circle-bold"
                : "solar:magic-stick-3-bold";

    const targetUpper = targetLang.toUpperCase();
    const buttonLabel = isTranslating
        ? "Translating..."
        : status === "success"
            ? `Translated to ${targetUpper}`
            : status === "error"
                ? "Failed"
                : `Translate All to ${targetUpper}`;

    return (
        <button
            type="button"
            onClick={handleTrigger}
            disabled={isTranslating || !hasAnySource}
            className={`inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-medium transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer shrink-0 ${buttonStyle}`}
        >
            <Icon
                icon={buttonIcon}
                width="15"
                className={isTranslating ? "animate-spin" : ""}
            />
            <span>{buttonLabel}</span>
        </button>
    );
};

export default BatchAiTranslateButton;

