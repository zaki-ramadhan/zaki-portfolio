import { sanitizeText } from "./experienceValidation";

export const MAX_PROMO_STEPS = 6;
export const MIN_PROMO_STEPS = 1;
export const MAX_PROMO_TITLE_LEN = 80;
export const MAX_PROMO_DESC_LEN = 240;
export const MAX_PROMO_LINK_LABEL_LEN = 60;
export const IMAGE_MODES = ["single", "per_step"];

export const createEmptyPromoStep = () => ({
    id: `step-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    title_en: "",
    title_id: "",
    desc_en: "",
    desc_id: "",
    linkLabel_en: "",
    linkLabel_id: "",
    linkUrl: "",
    image: "",
});

export const createDefaultPromoConfig = () => ({
    enabled: false,
    imageMode: "single",
    sharedImage: "",
    version: 1,
    steps: [createEmptyPromoStep()],
});

/**
 * Allow only http(s), relative paths, or in-page hash anchors to prevent XSS.
 */
export const isSafePromoUrl = (url = "") => {
    const trimmed = String(url || "").trim();
    if (!trimmed) return true;
    if (trimmed.startsWith("/") || trimmed.startsWith("#")) return true;
    try {
        const parsed = new URL(trimmed);
        return parsed.protocol === "https:" || parsed.protocol === "http:";
    } catch {
        return false;
    }
};

export const validatePromoConfig = (config) => {
    const errors = { steps: {} };
    const imageMode = IMAGE_MODES.includes(config?.imageMode) ? config.imageMode : "single";
    const rawSteps = Array.isArray(config?.steps) ? config.steps.slice(0, MAX_PROMO_STEPS) : [];

    if (rawSteps.length < MIN_PROMO_STEPS) {
        errors.general = "minSteps";
    }

    const sanitizedSteps = rawSteps.map((step, idx) => {
        const stepErr = {};
        const titleEn = sanitizeText(step?.title_en).slice(0, MAX_PROMO_TITLE_LEN);
        const titleId = sanitizeText(step?.title_id).slice(0, MAX_PROMO_TITLE_LEN);
        const descEn = sanitizeText(step?.desc_en).slice(0, MAX_PROMO_DESC_LEN);
        const descId = sanitizeText(step?.desc_id).slice(0, MAX_PROMO_DESC_LEN);
        const linkLabelEn = sanitizeText(step?.linkLabel_en).slice(0, MAX_PROMO_LINK_LABEL_LEN);
        const linkLabelId = sanitizeText(step?.linkLabel_id).slice(0, MAX_PROMO_LINK_LABEL_LEN);
        const linkUrl = String(step?.linkUrl || "").trim();
        const image = String(step?.image || "").trim();

        if (!titleEn && !titleId) {
            stepErr.title = "titleRequired";
        }
        if (!descEn && !descId) {
            stepErr.desc = "descRequired";
        }
        if (linkUrl && !isSafePromoUrl(linkUrl)) {
            stepErr.linkUrl = "linkUrlInvalid";
        }
        if ((linkLabelEn || linkLabelId) && !linkUrl) {
            stepErr.linkUrl = "linkUrlRequired";
        }

        if (Object.keys(stepErr).length > 0) {
            errors.steps[idx] = stepErr;
        }

        return {
            id: String(step?.id || `step-${idx + 1}`),
            title_en: titleEn || titleId,
            title_id: titleId || titleEn,
            desc_en: descEn || descId,
            desc_id: descId || descEn,
            linkLabel_en: linkLabelEn || linkLabelId,
            linkLabel_id: linkLabelId || linkLabelEn,
            linkUrl,
            image,
        };
    });

    const hasStepErrors = Object.keys(errors.steps).length > 0;
    const hasErrors = Boolean(errors.general || hasStepErrors);

    return {
        hasErrors,
        errors,
        sanitized: {
            enabled: Boolean(config?.enabled),
            imageMode,
            sharedImage: String(config?.sharedImage || "").trim(),
            version: Number(config?.version) || 1,
            steps: sanitizedSteps,
        },
    };
};

