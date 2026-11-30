import {
    GEMINI_MODELS,
    GROQ_MODELS,
    getGeminiApiKey,
    getAiProviderName,
    setGeminiApiKey,
    fetchAdminGeminiKey,
    saveAdminGeminiKey,
    requestAiJson,
} from "./aiClient";

export {
    GEMINI_MODELS,
    GROQ_MODELS,
    getGeminiApiKey,
    getAiProviderName,
    setGeminiApiKey,
    fetchAdminGeminiKey,
    saveAdminGeminiKey,
};

const LANG_LABELS = {
    en: "English",
    id: "Indonesian",
};

const ID_IT_TERMS_RULE = [
    `Write natural, formal, neutral Indonesian used by software engineers.`,
    `NEVER use imperative or promotional verbs (e.g. "Jelajahi", "Lakukan", "Terima", "Nikmati", "Komunikasikan", "Proses").`,
    `For feature items, ALWAYS use neutral noun phrases describing functional capabilities (e.g. "Pemesanan menu katering dan manajemen transaksi", "Pelacakan status pesanan secara real-time"), NOT commands.`,
    `NEVER translate common IT/software engineering terms literally into Indonesian, keep them in English`,
    `(e.g. backend, frontend, full-stack, API, REST API, RESTful API, GraphQL, webhook, dashboard, real-time, cache, caching,`,
    `authentication, authorization, OAuth, JWT, role-based access, responsive, dark mode, database, query, migration,`,
    `deployment, CI/CD, Docker, UI/UX, state management, drag-and-drop, SSR, SEO, CRUD, payment gateway, cloud).`,
].join(" ");

const FEATURE_STYLE_RULE = [
    `Every feature MUST be a neutral NOUN PHRASE describing a functional capability or data workflow (e.g. "Daily menu browsing and catering order placement", "Automated payment processing and transaction history tracking").`,
    `NEVER start with imperative verbs ("Browse", "Place", "Receive", "Process", "Enjoy", "Explore").`,
    `NEVER describe a framework, library, CSS tool, or database as a feature (e.g. NEVER output "TailwindCSS utility framework...", "MySQL relational database...", "jQuery scripts...", "React components...").`,
].join(" ");

export const translateMultilingualText = async ({
    text,
    sourceLang = "en",
    targetLangs = ["id"],
    context = "software developer portfolio project description",
}) => {
    const trimmed = text?.trim();
    if (!trimmed) {
        throw new Error("Please enter text in the active language first.");
    }

    const sourceLabel = sourceLang === "auto"
        ? "input"
        : (LANG_LABELS[sourceLang] || sourceLang);
    const targetsDesc = targetLangs
        .map((code) => `"${code}" (${LANG_LABELS[code] || code})`)
        .join(", ");

    const systemInstruction = [
        `You are a native bilingual technical translator for a ${context}.`,
        `Auto-detect the language of the user's ${sourceLabel} text and produce natural, accurate versions for: ${targetsDesc}.`,
        `Keep the original tone, technical terms, and formatting.`,
        `Return ONLY a valid JSON object mapping each language code (${targetLangs.join(", ")}) to its string.`,
    ].join(" ");

    return requestAiJson({
        prompt: trimmed,
        systemInstruction,
        temperature: 0.2,
        timeoutMs: 20000,
    });
};

export const translateBatchFields = async ({
    fields,
    sourceLang = "en",
    targetLang = "id",
    context = "software developer portfolio project",
}) => {
    const entries = Object.entries(fields || {}).filter(([, val]) =>
        Array.isArray(val) ? val.some((item) => String(item || "").trim()) : Boolean(String(val || "").trim())
    );
    if (entries.length === 0) {
        throw new Error("No source fields available to translate.");
    }

    const payload = Object.fromEntries(entries);
    const sourceLabel = LANG_LABELS[sourceLang] || sourceLang;
    const targetLabel = LANG_LABELS[targetLang] || targetLang;
    const keysList = Object.keys(payload).join(", ");

    const systemInstruction = [
        `You are a native bilingual technical translator for a ${context}.`,
        `Translate the JSON values from ${sourceLabel} to ${targetLabel}.`,
        `Preserve brand names and exact JSON structure (arrays remain arrays with the same item count).`,
        targetLang === "id"
            ? `${ID_IT_TERMS_RULE} ${FEATURE_STYLE_RULE}`
            : `Keep standard software engineering terminology natural, formal, and concise. ${FEATURE_STYLE_RULE}`,
        `Return ONLY a valid JSON object containing the exact keys: ${keysList}.`,
    ].join(" ");

    return requestAiJson({
        prompt: JSON.stringify(payload),
        systemInstruction,
        temperature: 0.2,
        timeoutMs: 25000,
    });
};

const normalizeFeatureList = (rawList, maxPoints) =>
    (Array.isArray(rawList) ? rawList : [])
        .map((item) => String(item || "").replace(/^\s*[-•*]\s?/, "").trim())
        .filter(Boolean)
        .slice(0, maxPoints);

const needsRefinement = (features = []) =>
    features.some((item) => item.length > 95 || item.split(/\s+/).length > 14);

const ANTI_SLOP_FEATURES_RULE = [
    `STRICTLY REJECT:`,
    `(1) tech-stack summaries (describing Laravel, MySQL, TailwindCSS, jQuery, React, Flutter, etc. as features);`,
    `(2) UI micro-feedback & basic controls (toast/snackbar, loading spinners, validation messages, basic search inputs);`,
    `(3) boilerplate & visual libraries (SPA routing, responsive layout, icon/animation libraries, hover/scroll animations);`,
    `(4) housekeeping & section splits (hosting/Vercel, .env, installation, placeholder data, splitting static HTML sections);`,
    `(5) filler adjectives ("intuitive", "seamless", "smooth", "modern", "clean", "user-friendly", "intuitif", "mulus").`,
].join(" ");

const refineFeaturesList = async ({ features, targetLang, maxPoints }) => {
    const targetLabel = LANG_LABELS[targetLang] || targetLang;
    const systemInstruction = [
        `You are a senior technical portfolio editor writing in ${targetLabel}.`,
        `Rewrite and tighten these extracted feature bullets into formal, high-impact portfolio capability statements (8-12 words each, at most ${maxPoints} items).`,
        FEATURE_STYLE_RULE,
        ANTI_SLOP_FEATURES_RULE,
        `Return fewer items (or []) if any item violates the rules above.`,
        targetLang === "id" ? ID_IT_TERMS_RULE : ``,
        `Return ONLY a valid JSON object: {"features": ["..."]}.`,
    ].filter(Boolean).join(" ");

    const refined = await requestAiJson({
        prompt: JSON.stringify({ features }),
        systemInstruction,
        temperature: 0.15,
        timeoutMs: 20000,
    });

    const cleaned = normalizeFeatureList(refined?.features, maxPoints);
    return cleaned.length > 0 ? cleaned : features;
};

export const extractFeaturesFromReadme = async ({
    readmeText,
    targetLang = "en",
    maxPoints = 6,
}) => {
    const trimmed = readmeText?.trim();
    if (!trimmed) {
        throw new Error("README content is empty.");
    }

    const targetLabel = LANG_LABELS[targetLang] || targetLang;
    const systemInstruction = [
        `You extract high-value, user-facing or technical software features from a GitHub README into ${targetLabel}.`,
        `Do NOT copy README wording verbatim; rewrite each feature into a formal, concise, neutral portfolio capability statement (8-14 words each, at most ${maxPoints} items) with zero marketing fluff.`,
        FEATURE_STYLE_RULE,
        `Include ONLY concrete capabilities, business/CRUD workflows, auth/security mechanisms, data/API integrations, non-trivial search/filtering, or purposeful content/data presentation.`,
        `For static sites or landing pages: summarize what core information/data is presented and its user goal (e.g. course benefits, pricing, testimonials, and registration CTA flow) into 1-2 cohesive points, never pad to reach ${maxPoints} items.`,
        ANTI_SLOP_FEATURES_RULE,
        `Do not invent features not explicitly supported by the README, and return fewer points (or []) if no substantive capabilities exist.`,
        targetLang === "id" ? ID_IT_TERMS_RULE : ``,
        `Return ONLY a valid JSON object: {"features": ["..."]}.`,
    ].filter(Boolean).join(" ");

    const result = await requestAiJson({
        prompt: trimmed,
        systemInstruction,
        temperature: 0.2,
        timeoutMs: 25000,
    });

    const extracted = normalizeFeatureList(result?.features, maxPoints);
    if (extracted.length > 0 && needsRefinement(extracted)) {
        try {
            return await refineFeaturesList({ features: extracted, targetLang, maxPoints });
        } catch {
            return extracted;
        }
    }
    return extracted;
};
