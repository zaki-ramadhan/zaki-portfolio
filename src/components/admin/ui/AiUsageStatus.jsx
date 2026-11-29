/* eslint-disable react/prop-types */
import { useState, useEffect } from "react";
import { getAiUsageStats } from "../../../utils/aiClient";

const formatNum = (val) => (typeof val === "number" ? val.toLocaleString("en-US") : "0");

const formatSinceDate = (dateStr) => {
    if (!dateStr) return "";
    const parsed = new Date(`${dateStr}T00:00:00`);
    if (Number.isNaN(parsed.getTime())) return dateStr;
    return parsed.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
};

const UsageRing = ({ pct }) => {
    const radius = 7;
    const circumference = 2 * Math.PI * radius;
    const safePct = Math.max(0, Math.min(100, pct));
    const offset = circumference - (safePct / 100) * circumference;
    const strokeColor =
        safePct <= 15 ? "text-red-500" : safePct <= 40 ? "text-amber-400" : "text-emerald-400";

    return (
        <svg className="w-4 h-4 -rotate-90 shrink-0" viewBox="0 0 18 18" aria-hidden="true">
            <circle
                cx="9"
                cy="9"
                r={radius}
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className="text-stone-800"
            />
            <circle
                cx="9"
                cy="9"
                r={radius}
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={offset}
                className={`${strokeColor} transition-all duration-300`}
            />
        </svg>
    );
};

const LimitRow = ({ label, sublabel, remaining, limit }) => {
    if (typeof remaining !== "number" || typeof limit !== "number" || limit <= 0) return null;
    const pct = Math.max(0, Math.min(100, Math.round((remaining / limit) * 100)));

    return (
        <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
                <span className="text-sm text-stone-300">{label}</span>
                {sublabel && <span className="text-sm text-stone-500 ml-1.5">({sublabel})</span>}
            </div>
            <div className="flex items-center gap-2 shrink-0">
                <span className="text-sm text-stone-200 font-mono">{pct}% left</span>
                <UsageRing pct={pct} />
            </div>
        </div>
    );
};

const AiUsageStatus = ({ provider, hasApiKey }) => {
    const [usage, setUsage] = useState(() => getAiUsageStats());

    useEffect(() => {
        const sync = () => setUsage(getAiUsageStats());
        window.addEventListener("ai-usage-updated", sync);
        window.addEventListener("ai-key-updated", sync);
        return () => {
            window.removeEventListener("ai-usage-updated", sync);
            window.removeEventListener("ai-key-updated", sync);
        };
    }, []);

    if (!hasApiKey) return null;

    if (!usage || usage.provider !== provider) {
        return (
            <div className="rounded-xl bg-stone-950/70 border border-white/5 px-3 py-2 text-sm text-stone-400">
                Usage will appear after your next {provider} request.
            </div>
        );
    }

    const totalHits = Math.max(Number(usage.totalHits) || 0, Number(usage.hitsToday) || 0);
    const totalTokens = Math.max(Number(usage.totalTokens) || 0, Number(usage.tokensToday) || 0);
    const sinceLabel = formatSinceDate(usage.sinceDate || usage.date);

    const consoleUrl =
        provider === "Groq"
            ? "https://console.groq.com/settings/limits"
            : "https://aistudio.google.com/usage";

    return (
        <div className="rounded-xl bg-stone-950/80 border border-white/5 px-3.5 py-2.5 space-y-2">
            <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-white/5">
                <span className="text-sm font-semibold text-white">{usage.provider} Usage</span>
                <span className="text-sm font-mono text-stone-500 truncate max-w-[175px]">
                    {usage.model}
                </span>
            </div>

            <div className="space-y-1.5">
                <LimitRow
                    label="Requests"
                    sublabel={usage.resetRequests ? `reset ${usage.resetRequests}` : ""}
                    remaining={usage.remainingRequests}
                    limit={usage.limitRequests}
                />
                <LimitRow
                    label="Tokens"
                    sublabel={usage.resetTokens ? `reset ${usage.resetTokens}` : ""}
                    remaining={usage.remainingTokens}
                    limit={usage.limitTokens}
                />

                <div className="flex items-center justify-between gap-3 text-sm">
                    <span className="text-stone-400">Today</span>
                    <span className="font-mono text-stone-200">
                        {formatNum(usage.hitsToday)} hits / {formatNum(usage.tokensToday)} tok
                    </span>
                </div>

                <div className="flex items-center justify-between gap-3 text-sm">
                    <span className="text-stone-400">
                        All time{sinceLabel ? ` (since ${sinceLabel})` : ""}
                    </span>
                    <span className="font-mono text-stone-200">
                        {formatNum(totalHits)} hits / {formatNum(totalTokens)} tok
                    </span>
                </div>
            </div>

            <div className="flex items-center justify-between pt-1.5 border-t border-white/5 text-sm text-stone-400">
                <span>
                    Last: <span className="font-mono text-stone-300">{formatNum(usage.lastTokens)} tok</span>
                </span>
                <a
                    href={consoleUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-additional hover:underline shrink-0"
                >
                    View Limits ↗
                </a>
            </div>
        </div>
    );
};

export default AiUsageStatus;
