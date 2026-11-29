/* eslint-disable react/prop-types */
import { Icon } from "@iconify-icon/react";
import { useAiTranslate } from "../../../hooks/admin/useAiTranslate";

const AiTranslateButton = ({
    sourceText,
    sourceLang,
    targetLangs,
    context,
    onTranslated,
    onNotify,
}) => {
    const { hasApiKey, isTranslating, status, translate } = useAiTranslate(onNotify);

    const handleTrigger = async () => {
        if (!hasApiKey) {
            onNotify?.("AI API key is not set. Click 'Set AI Key' in the top header.", "error");
            return;
        }

        await translate({
            text: sourceText,
            sourceLang,
            targetLangs,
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

    const targetCode = targetLangs?.length === 1 ? String(targetLangs[0]).toUpperCase() : "";
    const defaultLabel = targetCode ? `Translate to ${targetCode}` : "AI Translate";

    const buttonLabel = isTranslating
        ? "Translating..."
        : status === "success"
            ? (targetCode ? `Translated to ${targetCode}` : "Translated")
            : status === "error"
                ? "Failed"
                : defaultLabel;

    return (
        <button
            type="button"
            onClick={handleTrigger}
            disabled={isTranslating || !sourceText?.trim()}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-sm font-medium transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap shrink-0 ${buttonStyle}`}
        >
            <Icon
                icon={buttonIcon}
                width="14"
                className={isTranslating ? "animate-spin" : ""}
            />
            <span>{buttonLabel}</span>
        </button>
    );
};

export default AiTranslateButton;
