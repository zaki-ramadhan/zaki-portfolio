export const EXPERIENCE_TYPES = ["Freelance", "Internship", "Full-Time", "Part-Time", "Organization"];
export const MAX_HIGHLIGHTS = 4;
export const MAX_HIGHLIGHT_LEN = 140;

/**
 * Strip HTML tags, control characters, and collapse extra spaces.
 */
export const sanitizeText = (value = "") =>
    Array.from(String(value).replace(/<[^>]*>/g, ""))
        .filter((ch) => {
            const code = ch.charCodeAt(0);
            return code >= 32 && code !== 127;
        })
        .join("")
        .replace(/\s+/g, " ")
        .trim();

/**
 * Keep only 4-digit year characters.
 */
export const sanitizeYear = (value = "") =>
    String(value).replace(/\D/g, "").slice(0, 4);

/**
 * Format period display for EN or ID.
 */
export const formatExperiencePeriod = ({ startYear, endYear, isCurrent }, lang = "en") => {
    const start = sanitizeYear(startYear);
    if (!start) return "";
    if (isCurrent) return `${start} - ${lang === "id" ? "Sekarang" : "Present"}`;
    const end = sanitizeYear(endYear);
    if (!end || end === start) return start;
    return `${start} - ${end}`;
};

/**
 * Sort experiences newest-first (current roles first, then endYear desc, then startYear desc).
 */
export const sortExperiencesNewest = (list = []) =>
    [...list].sort((a, b) => {
        if (Boolean(a.isCurrent) !== Boolean(b.isCurrent)) return a.isCurrent ? -1 : 1;
        const endDiff = Number(b.endYear || b.startYear || 0) - Number(a.endYear || a.startYear || 0);
        if (endDiff !== 0) return endDiff;
        return Number(b.startYear || 0) - Number(a.startYear || 0);
    });

/**
 * Validate and sanitize experience form payload before Firestore write.
 */
export const validateExperienceForm = (formData) => {
    const roleEn = sanitizeText(formData.role_en || formData.role_id);
    const roleId = roleEn;
    const org = sanitizeText(formData.org);
    const type = EXPERIENCE_TYPES.includes(formData.type) ? formData.type : "Freelance";
    const startYear = sanitizeYear(formData.startYear);
    const isCurrent = Boolean(formData.isCurrent);
    const endYear = isCurrent ? "" : sanitizeYear(formData.endYear);
    const certificateId = sanitizeText(formData.certificateId || "");

    if (roleEn.length < 2) {
        return { error: "Role / Job Title (EN) is required (min 2 characters)." };
    }

    const startNum = Number(startYear);
    if (!/^\d{4}$/.test(startYear) || startNum < 1990 || startNum > 2099) {
        return { error: "Start Year must be a valid 4-digit year (1990-2099)." };
    }

    if (!isCurrent && endYear) {
        const endNum = Number(endYear);
        if (!/^\d{4}$/.test(endYear) || endNum < startNum || endNum > 2099) {
            return { error: "End Year must be a valid 4-digit year >= Start Year." };
        }
    }

    const cleanHighlightsEn = (formData.highlights_en || [])
        .map((item) => sanitizeText(String(item).replace(/^[-•*]\s*/, "")))
        .filter(Boolean)
        .slice(0, MAX_HIGHLIGHTS)
        .map((item) => item.slice(0, MAX_HIGHLIGHT_LEN));

    const cleanHighlightsId = (formData.highlights_id || [])
        .map((item) => sanitizeText(String(item).replace(/^[-•*]\s*/, "")))
        .filter(Boolean)
        .slice(0, MAX_HIGHLIGHTS)
        .map((item) => item.slice(0, MAX_HIGHLIGHT_LEN));

    if (cleanHighlightsEn.length === 0) {
        return { error: "Add at least 1 responsibility / achievement (EN)." };
    }

    return {
        error: null,
        payload: {
            role_en: roleEn,
            role_id: roleId,
            org,
            type,
            startYear,
            endYear: isCurrent ? "" : endYear || startYear,
            isCurrent,
            highlights_en: cleanHighlightsEn,
            highlights_id: cleanHighlightsId.length > 0 ? cleanHighlightsId : cleanHighlightsEn,
            certificateId,
        },
    };
};
