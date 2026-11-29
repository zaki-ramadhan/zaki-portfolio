import { useState, useCallback, useEffect } from "react";
import {
    getGeminiApiKey,
    getAiProviderName,
    fetchAdminGeminiKey,
    saveAdminGeminiKey,
    translateMultilingualText,
    translateBatchFields,
} from "../../utils/aiTranslate";

const parseAiError = (err, provider = "AI") => {
    const raw = err?.message || "";
    let msg = raw;
    try {
        const parsed = JSON.parse(raw);
        if (parsed?.error?.message) msg = parsed.error.message;
    } catch {
        // Not JSON, keep raw message
    }
    const lower = msg.toLowerCase();

    if (msg.includes("API_KEY_INVALID") || lower.includes("invalid api key") || lower.includes("401")) {
        return `Invalid ${provider} API key. Check your key in the key menu.`;
    }
    if (lower.includes("429") || lower.includes("rate limit") || lower.includes("quota") || lower.includes("too many requests")) {
        return `${provider} rate limit reached. Wait a few seconds and try again.`;
    }
    if (lower.includes("high demand") || lower.includes("503") || lower.includes("overloaded")) {
        return `${provider} servers are busy right now. Please try again shortly.`;
    }
    if (lower.includes("timed out")) {
        return `${provider} request timed out. Check your connection and retry.`;
    }
    if (lower.includes("failed to fetch") || lower.includes("networkerror")) {
        return "Network error. Please check your internet connection.";
    }
    return msg || "Failed to translate text.";
};

export const useAiTranslate = (onNotify) => {
    const [apiKey, setApiKeyState] = useState(() => getGeminiApiKey());
    const [isSavingKey, setIsSavingKey] = useState(false);
    const [isTranslating, setIsTranslating] = useState(false);
    const [status, setStatus] = useState("idle"); // "idle" | "success" | "error"
    const [error, setError] = useState("");

    useEffect(() => {
        let active = true;
        const syncLocal = () => {
            if (active) setApiKeyState(getGeminiApiKey());
        };
        window.addEventListener("ai-key-updated", syncLocal);
        fetchAdminGeminiKey().then((syncedKey) => {
            if (active && syncedKey) {
                setApiKeyState(syncedKey);
            }
        });
        return () => {
            active = false;
            window.removeEventListener("ai-key-updated", syncLocal);
        };
    }, []);

    const saveApiKey = useCallback(async (nextKey) => {
        setIsSavingKey(true);
        setError("");
        try {
            const saved = await saveAdminGeminiKey(nextKey);
            setApiKeyState(saved);
            const provider = getAiProviderName(saved);
            onNotify?.(
                saved ? `${provider} API key saved.` : "AI API key cleared.",
                "success"
            );
            return true;
        } catch (err) {
            const msg = err?.message || "Failed to save API key.";
            setError(msg);
            onNotify?.(msg, "error");
            return false;
        } finally {
            setIsSavingKey(false);
        }
    }, [onNotify]);

    const runTranslation = useCallback(async (executor, onSuccess) => {
        setError("");
        setStatus("idle");
        setIsTranslating(true);

        const provider = getAiProviderName(apiKey);
        try {
            const translations = await executor();
            onSuccess?.(translations);
            setStatus("success");
            onNotify?.(`Translated with ${provider}!`, "success");
            setTimeout(() => setStatus("idle"), 3000);
            return translations;
        } catch (err) {
            const message = parseAiError(err, provider);
            setError(message);
            setStatus("error");
            onNotify?.(message, "error");
            setTimeout(() => setStatus("idle"), 3000);
            return null;
        } finally {
            setIsTranslating(false);
        }
    }, [apiKey, onNotify]);

    const translate = useCallback(({ text, sourceLang, targetLangs, context, onSuccess }) => {
        return runTranslation(
            () => translateMultilingualText({ text, sourceLang, targetLangs, context }),
            onSuccess
        );
    }, [runTranslation]);

    const translateBatch = useCallback(({ fields, sourceLang, targetLang, context, onSuccess }) => {
        return runTranslation(
            () => translateBatchFields({ fields, sourceLang, targetLang, context }),
            onSuccess
        );
    }, [runTranslation]);

    return {
        apiKey,
        hasApiKey: Boolean(apiKey),
        isSavingKey,
        saveApiKey,
        isTranslating,
        status,
        error,
        setError,
        translate,
        translateBatch,
    };
};
