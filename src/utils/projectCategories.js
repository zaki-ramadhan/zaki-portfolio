export const MAX_PROJECT_CATEGORIES = 4;

/**
 * Resolve project categories array with backward-compatible fallback to legacy `category` string.
 */
export const getProjectCategories = (project) => {
    if (Array.isArray(project?.categories) && project.categories.length > 0) {
        return project.categories.filter(Boolean);
    }
    return project?.category ? [project.category] : [];
};

/**
 * Trim, title-case, deduplicate (case-insensitive), and cap project categories.
 */
export const normalizeProjectCategories = (list = []) => {
    const seen = new Set();
    const result = [];
    for (const raw of list) {
        const cleaned = String(raw || "").trim();
        if (!cleaned) continue;
        const key = cleaned.toLowerCase();
        if (seen.has(key)) continue;
        seen.add(key);
        result.push(cleaned);
        if (result.length >= MAX_PROJECT_CATEGORIES) break;
    }
    return result;
};

