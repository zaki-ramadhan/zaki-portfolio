import { doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "./firebase";
import { auth } from "./firebaseAuth";

const STORAGE_KEY = "admin_gemini_api_key";
const USAGE_STORAGE_KEY = "admin_ai_usage_stats";
const CONFIG_COLLECTION = "admin_config";
const CONFIG_DOC = "ai";

const getTodayKey = () => new Date().toLocaleDateString("en-CA");

const normalizeUsageStats = (raw) => {
    if (!raw || typeof raw !== "object") return null;
    const today = getTodayKey();
    const sameDay = raw.date === today;
    return {
        provider: raw.provider || "AI",
        model: raw.model || "",
        date: today,
        sinceDate: raw.sinceDate || raw.date || today,
        hitsToday: sameDay ? Number(raw.hitsToday) || 0 : 0,
        tokensToday: sameDay ? Number(raw.tokensToday) || 0 : 0,
        totalHits: Number(raw.totalHits) || Number(raw.hitsToday) || 0,
        totalTokens: Number(raw.totalTokens) || Number(raw.tokensToday) || 0,
        lastTokens: Number(raw.lastTokens) || 0,
        limitRequests: typeof raw.limitRequests === "number" ? raw.limitRequests : null,
        remainingRequests: typeof raw.remainingRequests === "number" ? raw.remainingRequests : null,
        resetRequests: raw.resetRequests || "",
        limitTokens: typeof raw.limitTokens === "number" ? raw.limitTokens : null,
        remainingTokens: typeof raw.remainingTokens === "number" ? raw.remainingTokens : null,
        resetTokens: raw.resetTokens || "",
        updatedAt: Number(raw.updatedAt) || Date.now(),
    };
};

export const getAiUsageStats = () => {
    try {
        const raw = localStorage.getItem(USAGE_STORAGE_KEY);
        return raw ? normalizeUsageStats(JSON.parse(raw)) : null;
    } catch {
        return null;
    }
};

const saveAiUsageStats = (nextStats, { syncRemote = false } = {}) => {
    const normalized = normalizeUsageStats(nextStats);
    if (!normalized) return;
    try {
        localStorage.setItem(USAGE_STORAGE_KEY, JSON.stringify(normalized));
        if (typeof window !== "undefined") {
            window.dispatchEvent(new Event("ai-usage-updated"));
        }
    } catch {
        // Ignore storage quota errors
    }

    if (syncRemote && auth.currentUser) {
        setDoc(doc(db, CONFIG_COLLECTION, CONFIG_DOC), { usage: normalized }, { merge: true }).catch(() => {});
    }
};

const recordUsage = ({ provider, model, totalTokens, headers }) => {
    const prev = getAiUsageStats();
    const today = getTodayKey();
    const sameDay = prev?.date === today;
    const parseHeaderNum = (name) => {
        const val = headers?.get?.(name);
        const num = val !== null && val !== undefined ? Number(val) : NaN;
        return Number.isFinite(num) ? num : null;
    };

    saveAiUsageStats(
        {
            provider,
            model,
            date: today,
            sinceDate: prev?.sinceDate || today,
            hitsToday: (sameDay ? Number(prev?.hitsToday) || 0 : 0) + 1,
            tokensToday: (sameDay ? Number(prev?.tokensToday) || 0 : 0) + totalTokens,
            totalHits: (Number(prev?.totalHits) || 0) + 1,
            totalTokens: (Number(prev?.totalTokens) || 0) + totalTokens,
            lastTokens: totalTokens,
            limitRequests: parseHeaderNum("x-ratelimit-limit-requests"),
            remainingRequests: parseHeaderNum("x-ratelimit-remaining-requests"),
            resetRequests: headers?.get?.("x-ratelimit-reset-requests") || "",
            limitTokens: parseHeaderNum("x-ratelimit-limit-tokens"),
            remainingTokens: parseHeaderNum("x-ratelimit-remaining-tokens"),
            resetTokens: headers?.get?.("x-ratelimit-reset-tokens") || "",
            updatedAt: Date.now(),
        },
        { syncRemote: true }
    );
};

export const recordGroqUsage = (headers, usage, model) =>
    recordUsage({ provider: "Groq", model, totalTokens: Number(usage?.total_tokens) || 0, headers });

export const recordGeminiUsage = (usageMetadata, model) =>
    recordUsage({ provider: "Gemini", model, totalTokens: Number(usageMetadata?.totalTokenCount) || 0 });

export const getGeminiApiKey = () => {
    try {
        return localStorage.getItem(STORAGE_KEY) || "";
    } catch {
        return "";
    }
};

export const getAiProviderName = (key = getGeminiApiKey()) => {
    const trimmed = (key || "").trim();
    if (!trimmed) return "AI";
    return trimmed.startsWith("gsk_") ? "Groq" : "Gemini";
};

export const setGeminiApiKey = (key) => {
    try {
        const trimmed = (key || "").trim();
        if (trimmed) {
            localStorage.setItem(STORAGE_KEY, trimmed);
        } else {
            localStorage.removeItem(STORAGE_KEY);
        }
        if (typeof window !== "undefined") {
            window.dispatchEvent(new Event("ai-key-updated"));
        }
    } catch {
        // Ignore storage quota errors
    }
};

export const fetchAdminGeminiKey = async () => {
    if (!auth.currentUser) return getGeminiApiKey();

    try {
        const snap = await getDoc(doc(db, CONFIG_COLLECTION, CONFIG_DOC));
        if (snap.exists()) {
            const data = snap.data();
            if (data?.usage) {
                const localUsage = getAiUsageStats();
                if (!localUsage || (data.usage.updatedAt || 0) >= (localUsage.updatedAt || 0)) {
                    saveAiUsageStats(data.usage);
                }
            }
            const remoteKey = (data?.geminiApiKey || "").trim();
            if (remoteKey) {
                setGeminiApiKey(remoteKey);
                return remoteKey;
            }
        }
    } catch {
        // Fallback to local cache when offline or blocked
    }
    return getGeminiApiKey();
};

export const saveAdminGeminiKey = async (key) => {
    const trimmed = (key || "").trim();
    setGeminiApiKey(trimmed);
    if (!auth.currentUser) return trimmed;

    await setDoc(
        doc(db, CONFIG_COLLECTION, CONFIG_DOC),
        { geminiApiKey: trimmed, updatedAt: Date.now() },
        { merge: true }
    );
    return trimmed;
};

export const resolveAiApiKey = async () => {
    const localKey = getGeminiApiKey().trim();
    return localKey || (await fetchAdminGeminiKey()).trim();
};

