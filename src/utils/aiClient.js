import { GoogleGenAI } from "@google/genai";
import {
    getGeminiApiKey,
    getAiProviderName,
    setGeminiApiKey,
    fetchAdminGeminiKey,
    saveAdminGeminiKey,
    resolveAiApiKey,
    getAiUsageStats,
    recordGroqUsage,
    recordGeminiUsage,
} from "./aiConfigStore";

export {
    getGeminiApiKey,
    getAiProviderName,
    setGeminiApiKey,
    fetchAdminGeminiKey,
    saveAdminGeminiKey,
    resolveAiApiKey,
    getAiUsageStats,
};

export const GEMINI_MODELS = [
    "gemini-2.5-flash",
    "gemini-2.5-flash-lite",
    "gemini-2.0-flash",
];

export const GROQ_MODELS = [
    "llama-3.3-70b-versatile",
    "openai/gpt-oss-120b",
    "openai/gpt-oss-20b",
];

export const extractJsonObject = (raw = "") => {
    const cleaned = String(raw)
        .replace(/^```(?:json)?\s*/i, "")
        .replace(/\s*```$/i, "")
        .trim();

    try {
        return JSON.parse(cleaned);
    } catch {
        const match = cleaned.match(/\{[\s\S]*\}/);
        if (!match) throw new Error("AI returned an invalid JSON response.");
        return JSON.parse(match[0]);
    }
};

const isAuthError = (err) => {
    const msg = String(err?.message || "").toLowerCase();
    return (
        msg.includes("invalid api key") ||
        msg.includes("api_key_invalid") ||
        msg.includes("401") ||
        msg.includes("403")
    );
};

export const requestAiJson = async ({
    apiKey: providedKey,
    prompt,
    systemInstruction,
    groqMessages,
    groqModels = GROQ_MODELS,
    geminiContents,
    geminiModels = GEMINI_MODELS,
    temperature = 0.15,
    timeoutMs = 15000,
    disableThinking = true,
}) => {
    const apiKey = (providedKey ?? (await resolveAiApiKey())).trim();
    if (!apiKey) {
        throw new Error("AI API key is not configured yet.");
    }

    const isGroq = apiKey.startsWith("gsk_");
    const models = isGroq ? groqModels : geminiModels;
    let lastError = null;

    for (const model of models) {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), timeoutMs);
        try {
            let raw = "";
            if (isGroq) {
                const messages = groqMessages || [
                    ...(systemInstruction ? [{ role: "system", content: systemInstruction }] : []),
                    { role: "user", content: prompt },
                ];
                const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
                    method: "POST",
                    signal: controller.signal,
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${apiKey}`,
                    },
                    body: JSON.stringify({
                        model,
                        temperature,
                        response_format: { type: "json_object" },
                        messages,
                    }),
                });
                const data = await res.json().catch(() => ({}));
                if (res.ok || res.status === 429) {
                    recordGroqUsage(res.headers, data?.usage, model);
                }
                if (!res.ok) {
                    throw new Error(data?.error?.message || `Groq HTTP ${res.status}`);
                }
                raw = data?.choices?.[0]?.message?.content?.trim() || "";
            } else {
                const ai = new GoogleGenAI({ apiKey });
                const config = {
                    temperature,
                    responseMimeType: "application/json",
                    ...(systemInstruction ? { systemInstruction } : {}),
                    ...(disableThinking && !model.startsWith("gemini-2.0")
                        ? { thinkingConfig: { thinkingBudget: 0 } }
                        : {}),
                };
                const timeoutPromise = new Promise((_, reject) =>
                    setTimeout(() => reject(new Error(`Model ${model} timed out.`)), timeoutMs)
                );
                const response = await Promise.race([
                    ai.models.generateContent({
                        model,
                        contents: geminiContents || prompt,
                        config,
                    }),
                    timeoutPromise,
                ]);
                recordGeminiUsage(response?.usageMetadata, model);
                raw = response?.text?.trim() || "";
            }

            const parsed = extractJsonObject(raw);
            if (!parsed || typeof parsed !== "object") {
                throw new Error("Unexpected AI response format.");
            }
            return parsed;
        } catch (err) {
            lastError = err?.name === "AbortError" ? new Error(`Model ${model} timed out.`) : err;
            if (isAuthError(lastError)) throw lastError;
        } finally {
            clearTimeout(timer);
        }
    }

    throw lastError || new Error("All AI models are currently unavailable.");
};
