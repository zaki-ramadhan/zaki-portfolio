/* eslint-disable react/prop-types */
import { useState } from "react";
import { Icon } from "@iconify-icon/react";
import { parseGitHubRepoUrl } from "../../../utils/projectDates";
import { fetchGitHubReadme } from "../../../utils/githubReadme";
import { extractFeaturesFromReadme, getGeminiApiKey } from "../../../utils/aiTranslate";

const ExtractFeaturesButton = ({ repoUrl, formLang, onExtracted, onNotify }) => {
    const [status, setStatus] = useState("idle"); // "idle" | "loading" | "success" | "error"
    const isGitHubRepo = Boolean(parseGitHubRepoUrl(repoUrl));

    if (!isGitHubRepo) return null;

    const handleExtract = async () => {
        if (!getGeminiApiKey()) {
            onNotify?.("AI API key is not set. Click 'Set AI Key' in the top header.", "error");
            return;
        }

        setStatus("loading");
        try {
            const readmeText = await fetchGitHubReadme(repoUrl);
            const features = await extractFeaturesFromReadme({
                readmeText,
                targetLang: formLang,
            });

            if (!features || features.length === 0) {
                setStatus("error");
                onNotify?.("No concrete features found in README.", "info");
                setTimeout(() => setStatus("idle"), 3000);
                return;
            }

            onExtracted(features);
            setStatus("success");
            onNotify?.(`Extracted ${features.length} features from README!`, "success");
            setTimeout(() => setStatus("idle"), 3000);
        } catch (err) {
            setStatus("error");
            onNotify?.(err?.message || "Failed to extract features from README.", "error");
            setTimeout(() => setStatus("idle"), 3000);
        }
    };

    const isLoading = status === "loading";
    const buttonStyle = status === "success"
        ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/20"
        : status === "error"
            ? "bg-red-500/15 text-red-400 border-red-500/30 hover:bg-red-500/20"
            : "bg-stone-800/80 text-stone-300 border-white/10 hover:bg-stone-700/80 hover:text-white";

    const buttonIcon = isLoading
        ? "solar:refresh-circle-linear"
        : status === "success"
            ? "solar:check-circle-bold"
            : status === "error"
                ? "solar:danger-circle-bold"
                : "mdi:github";

    const label = isLoading
        ? "Reading README..."
        : status === "success"
            ? "Extracted"
            : status === "error"
                ? "Failed"
                : "Extract from README";

    return (
        <button
            type="button"
            onClick={handleExtract}
            disabled={isLoading}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-sm font-medium transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap shrink-0 ${buttonStyle}`}
        >
            <Icon
                icon={buttonIcon}
                width="14"
                className={isLoading ? "animate-spin" : ""}
            />
            <span>{label}</span>
        </button>
    );
};

export default ExtractFeaturesButton;

