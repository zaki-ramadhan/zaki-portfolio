/* eslint-disable react/prop-types */
import { useState, useRef, useEffect } from "react";
import { Icon } from "@iconify-icon/react";
import { useAiTranslate } from "../../../hooks/admin/useAiTranslate";
import { getAiProviderName } from "../../../utils/aiClient";
import AiUsageStatus from "./AiUsageStatus";

const AiKeySettingsButton = ({ onNotify }) => {
    const { apiKey, hasApiKey, isSavingKey, saveApiKey, error, setError } = useAiTranslate(onNotify);
    const [isOpen, setIsOpen] = useState(false);
    const [draftKey, setDraftKey] = useState(apiKey);
    const [showKey, setShowKey] = useState(false);
    const containerRef = useRef(null);

    const provider = getAiProviderName(apiKey);

    useEffect(() => {
        if (!isOpen) return;
        const handleOutside = (e) => {
            if (containerRef.current && !containerRef.current.contains(e.target)) {
                setIsOpen(false);
            }
        };
        const handleEscape = (e) => {
            if (e.key === "Escape") setIsOpen(false);
        };
        document.addEventListener("mousedown", handleOutside);
        document.addEventListener("keydown", handleEscape);
        return () => {
            document.removeEventListener("mousedown", handleOutside);
            document.removeEventListener("keydown", handleEscape);
        };
    }, [isOpen]);

    const handleToggle = () => {
        setDraftKey(apiKey);
        setShowKey(false);
        setError("");
        setIsOpen((prev) => !prev);
    };

    const handleSave = async (e) => {
        e.preventDefault();
        const ok = await saveApiKey(draftKey);
        if (ok) {
            setShowKey(false);
            setIsOpen(false);
        }
    };

    return (
        <div ref={containerRef} className="relative">
            <button
                type="button"
                onClick={handleToggle}
                title={hasApiKey ? `${provider} API Key` : "Set AI API Key"}
                aria-label={hasApiKey ? `Update ${provider} API Key` : "Set AI API Key"}
                className={`w-9 h-9 rounded-xl border flex items-center justify-center transition-all cursor-pointer ${
                    hasApiKey
                        ? "bg-stone-900 border-white/10 text-stone-300 hover:text-white hover:bg-stone-800"
                        : "bg-amber-500/10 border-amber-500/25 text-amber-400 hover:bg-amber-500/20"
                }`}
            >
                <Icon icon="solar:key-minimalistic-bold" width="16" />
            </button>

            {isOpen && (
                <form
                    onSubmit={handleSave}
                    className="absolute right-0 top-full mt-2 z-50 w-80 sm:w-96 max-h-[85vh] overflow-y-auto bg-stone-900 border border-white/10 rounded-2xl p-4 shadow-2xl space-y-3"
                >
                    <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-medium text-stone-200">AI API Key</span>
                        <div className="flex items-center gap-2 text-xs">
                            <a
                                href="https://aistudio.google.com/apikey"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-additional hover:underline"
                            >
                                Gemini
                            </a>
                            <span className="text-stone-600">|</span>
                            <a
                                href="https://console.groq.com/keys"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-additional hover:underline"
                            >
                                Groq
                            </a>
                        </div>
                    </div>

                    <div className="relative">
                            <input
                                type={showKey ? "text" : "password"}
                                value={draftKey}
                                onChange={(e) => setDraftKey(e.target.value)}
                                placeholder="Paste gsk_... or AIza... key"
                                className="w-full bg-stone-950 border border-white/10 rounded-xl pl-3 pr-9 py-2 text-xs text-white placeholder-stone-500 outline-none focus:border-additional/40 font-mono"
                            />
                            <button
                                type="button"
                                onClick={() => setShowKey((prev) => !prev)}
                                aria-label={showKey ? "Hide API key" : "Show API key"}
                                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-white transition-colors cursor-pointer"
                            >
                                <Icon icon={showKey ? "solar:eye-closed-bold" : "solar:eye-bold"} width="16" />
                            </button>
                        </div>

                        {error && <p className="text-xs text-red-400">{error}</p>}

                        <AiUsageStatus provider={provider} hasApiKey={hasApiKey} />

                        <div className="flex items-center justify-between gap-2 pt-1">
                            {draftKey ? (
                                <button
                                    type="button"
                                    disabled={isSavingKey}
                                    onClick={() => setDraftKey("")}
                                    className="text-xs text-red-400 hover:text-red-300 cursor-pointer disabled:opacity-50"
                                >
                                    Clear
                                </button>
                            ) : (
                                <span />
                            )}
                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    onClick={() => setIsOpen(false)}
                                    className="px-3 py-1.5 rounded-lg text-xs text-stone-400 hover:text-white transition-colors cursor-pointer"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={isSavingKey}
                                    className="px-3.5 py-1.5 rounded-lg bg-additional text-stone-950 font-medium text-xs hover:brightness-110 transition-all cursor-pointer disabled:opacity-50"
                                >
                                    {isSavingKey ? "Saving..." : "Save"}
                                </button>
                            </div>
                        </div>
                    </form>
            )}
        </div>
    );
};

export default AiKeySettingsButton;

