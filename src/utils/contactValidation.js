import { sanitizeText } from "./experienceValidation";
import { validateEmailKey } from "./testimonialValidation";

export const MIN_CONTACT_NAME_LEN = 3;
export const MAX_CONTACT_NAME_LEN = 80;
export const MAX_CONTACT_EMAIL_LEN = 120;
export const MIN_CONTACT_MESSAGE_LEN = 10;
export const MAX_CONTACT_MESSAGE_LEN = 1000;
export const CONTACT_COOLDOWN_MS = 15000;

export const sanitizeContactField = (field, value) => {
    if (field === "email") {
        return String(value || "").replace(/[\r\n]+/g, "").trim().toLowerCase();
    }
    return sanitizeText(value);
};

export const validateContactFieldKey = (field, value) => {
    const cleaned = sanitizeContactField(field, value);

    if (field === "name") {
        if (!cleaned) return "nameRequired";
        if (cleaned.length < MIN_CONTACT_NAME_LEN) return "nameMin";
        if (cleaned.length > MAX_CONTACT_NAME_LEN) return "nameMax";
        return "";
    }

    if (field === "email") {
        return validateEmailKey(cleaned, { required: true });
    }

    if (field === "message") {
        if (!cleaned) return "messageRequired";
        if (cleaned.length < MIN_CONTACT_MESSAGE_LEN) return "messageMin";
        if (cleaned.length > MAX_CONTACT_MESSAGE_LEN) return "messageMax";
        return "";
    }

    return "";
};

export const validateContactFormKeys = (form) => {
    const fields = ["name", "email", "message"];
    const errorKeys = {};
    const sanitized = {};

    for (const field of fields) {
        const raw = form?.[field];
        sanitized[field] = sanitizeContactField(field, raw);
        const key = validateContactFieldKey(field, raw);
        if (key) errorKeys[field] = key;
    }

    return { errorKeys, sanitized };
};

