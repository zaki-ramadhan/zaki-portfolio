import { sanitizeText } from "./experienceValidation";

export const EMPTY_TESTIMONIAL_FORM = { name: "", email: "", message: "", rating: 5 };
export const MAX_TESTIMONIAL_LEN = 500;
export const MIN_NAME_LEN = 2;
export const MAX_NAME_LEN = 80;
export const MIN_MESSAGE_LEN = 10;
export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;
const MAX_EMAIL_LEN = 120;

const BLOCKED_EMAIL_DOMAINS = new Set([
    "test.com", "example.com", "example.org", "example.net",
    "mailinator.com", "tempmail.com", "temp-mail.org", "guerrillamail.com",
    "yopmail.com", "10minutemail.com", "trashmail.com", "fakeinbox.com",
    "dispostable.com", "maildrop.cc", "sharklasers.com", "localhost", "invalid",
]);

const BLOCKED_LOCAL_PARTS = new Set([
    "test", "testing", "dummy", "fake", "asdf", "qwerty", "anon", "noreply", "no-reply",
]);

const DOMAIN_TYPO_MAP = new Set([
    "gmial.com", "gmal.com", "gamil.com", "gnail.com", "gmail.co",
    "yaho.com", "yahooo.com", "outlok.com", "hotmal.com", "iclod.com",
]);

export const INVITE_EXPIRY_OPTIONS = [
    { value: 7, label: "7 days" },
    { value: 14, label: "14 days" },
    { value: 30, label: "30 days" },
    { value: 0, label: "No expiry" },
];

export const TESTIMONIAL_ERROR_MESSAGES = {
    nameRequired: "Name is required.",
    nameMin: `Name must be at least ${MIN_NAME_LEN} characters.`,
    nameMax: `Name must be at most ${MAX_NAME_LEN} characters.`,
    emailInvalid: "Enter a valid email address.",
    emailDisposable: "Please use a real personal or work email.",
    emailTypo: "Please double-check your email domain for typos.",
    messageRequired: "Feedback message is required.",
    messageMin: `Message must be at least ${MIN_MESSAGE_LEN} characters.`,
    messageMax: `Message must be at most ${MAX_TESTIMONIAL_LEN} characters.`,
    ratingInvalid: "Rating must be between 1 and 5.",
};

export const sanitizeTestimonialField = (field, value) => {
    if (field === "email") return String(value || "").trim();
    if (field === "rating") {
        const num = Number(value);
        return Number.isFinite(num) ? Math.min(5, Math.max(1, Math.round(num))) : 5;
    }
    return sanitizeText(value);
};

export const validateEmailKey = (value, { required = false } = {}) => {
    const cleaned = String(value || "").trim();
    if (!cleaned) return required ? "emailRequired" : "";
    if (cleaned.length > MAX_EMAIL_LEN || !EMAIL_REGEX.test(cleaned)) return "emailInvalid";
    const [localPart, domainPart] = cleaned.toLowerCase().split("@");
    if (DOMAIN_TYPO_MAP.has(domainPart)) return "emailTypo";
    if (
        localPart.length < 3 ||
        /^([a-z0-9])\1+$/i.test(localPart) ||
        BLOCKED_LOCAL_PARTS.has(localPart) ||
        BLOCKED_EMAIL_DOMAINS.has(domainPart)
    ) {
        return "emailDisposable";
    }
    return "";
};

/**
 * Returns a stable error key (e.g. "nameRequired") so UI can translate reactively.
 */
export const validateTestimonialFieldKey = (field, value) => {
    const cleaned = sanitizeTestimonialField(field, value);

    if (field === "name") {
        if (!cleaned) return "nameRequired";
        if (cleaned.length < MIN_NAME_LEN) return "nameMin";
        if (cleaned.length > MAX_NAME_LEN) return "nameMax";
        return "";
    }
    if (field === "email") {
        return validateEmailKey(cleaned, { required: false });
    }
    if (field === "message") {
        if (!cleaned) return "messageRequired";
        if (cleaned.length < MIN_MESSAGE_LEN) return "messageMin";
        if (cleaned.length > MAX_TESTIMONIAL_LEN) return "messageMax";
        return "";
    }
    if (field === "rating") {
        const num = Number(value);
        if (!Number.isFinite(num) || num < 1 || num > 5) return "ratingInvalid";
        return "";
    }
    return "";
};

export const validateTestimonialFormKeys = (form) => {
    const fields = ["name", "email", "message", "rating"];
    const errorKeys = {};
    const sanitized = {};

    for (const field of fields) {
        const raw = form?.[field];
        sanitized[field] = sanitizeTestimonialField(field, raw);
        const key = validateTestimonialFieldKey(field, raw);
        if (key) errorKeys[field] = key;
    }

    return { errorKeys, sanitized };
};

/**
 * Validate and sanitize testimonial form inputs with resolved default messages (admin).
 */
export const validateTestimonialForm = (form, customMessages = {}) => {
    const msg = { ...TESTIMONIAL_ERROR_MESSAGES, ...customMessages };
    const { errorKeys, sanitized } = validateTestimonialFormKeys(form);
    const errors = {};

    for (const [field, key] of Object.entries(errorKeys)) {
        errors[field] = msg[key] || key;
    }

    return { errors, sanitized };
};
