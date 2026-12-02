import { requestAiJson } from "./aiClient";
import { DEFAULT_TECH_CATEGORIES } from "./techStackCategories";

const normalizeCategoryKey = (str = "") =>
    String(str).trim().toLowerCase().replace(/[^a-z0-9]/g, "");

export const matchExistingCategory = (candidate, existingCategories = []) => {
    const clean = String(candidate || "").trim();
    if (!clean) return null;

    const exactLower = existingCategories.find(
        (c) => String(c).trim().toLowerCase() === clean.toLowerCase()
    );
    if (exactLower) return exactLower;

    const candidateKey = normalizeCategoryKey(clean);
    if (!candidateKey) return null;

    const normalizedMatch = existingCategories.find((c) => {
        const key = normalizeCategoryKey(c);
        return (
            key === candidateKey ||
            `${key}s` === candidateKey ||
            key === `${candidateKey}s`
        );
    });

    return normalizedMatch || null;
};

export const suggestTechCategoryWithAI = async ({
    techName = "",
    iconSlug = "",
    existingCategories = [],
}) => {
    const cleanName = techName.trim();
    const cleanIcon = iconSlug.trim();
    if (!cleanName && !cleanIcon) {
        throw new Error("Enter a Technology Name first.");
    }

    const uniqueExisting = Array.from(
        new Set([
            ...DEFAULT_TECH_CATEGORIES,
            ...existingCategories.map((c) => String(c || "").trim()).filter(Boolean),
        ])
    );

    const prompt = [
        "Assign the best category for a software technology in a developer portfolio.",
        `Technology Name: "${cleanName || cleanIcon}"`,
        cleanIcon ? `Icon Slug: "${cleanIcon}"` : "",
        `Existing Categories in Database: ${JSON.stringify(uniqueExisting)}`,
        "",
        "Strict Rules:",
        "1. FIRST inspect 'Existing Categories in Database'. If ANY existing category is genuinely accurate and semantically equivalent for this technology (e.g. 'Svelte' fits 'Front End', or 'Database' vs 'Databases'), choose that EXACT existing category string character-for-character and set matchedExisting: true.",
        "2. Do NOT create a duplicate or near-duplicate of an existing category, and do NOT force-fit an unrelated existing category.",
        "3. If none of the existing categories accurately fit this technology, create a concise, accurate new category name (1-2 words, e.g. 'Database', 'AI', 'Cloud', 'Testing') and set matchedExisting: false.",
        '4. Return ONLY valid JSON: { "category": "...", "matchedExisting": true }',
    ]
        .filter(Boolean)
        .join("\n");

    const parsed = await requestAiJson({ prompt, temperature: 0, timeoutMs: 10000 });
    const rawCategory = String(parsed?.category || "").trim();
    if (!rawCategory) {
        throw new Error("AI could not determine a category.");
    }

    const snapped = matchExistingCategory(rawCategory, uniqueExisting);
    return {
        category: snapped || rawCategory,
        matchedExisting: Boolean(snapped),
    };
};

const GENERIC_CATEGORIES = new Set(["other", "others", "uncategorized", "general", "misc", "none"]);

const isGenericCategory = (cat) => {
    const clean = String(cat || "").trim().toLowerCase();
    return !clean || GENERIC_CATEGORIES.has(clean);
};

const normalizeKeysList = (keys) =>
    Array.from(
        new Set(
            (Array.isArray(keys) ? keys : [])
                .map((k) => String(k || "").trim().toLowerCase())
                .filter(Boolean)
        )
    );

const haveSameKeySet = (a = [], b = []) => {
    if (a.length !== b.length) return false;
    const setB = new Set(b);
    return a.every((k) => setB.has(k));
};

const buildTechAiSignature = (name, icon, category) =>
    [name, icon, category]
        .map((v) => String(v || "").trim().toLowerCase())
        .join("|");

export const organizeTechStacksWithAI = async (techStacks = []) => {
    if (!Array.isArray(techStacks) || techStacks.length === 0) {
        return { updates: [], verified: [] };
    }

    // Build canonical category list from non-generic categories first so near-duplicates snap deterministically
    const canonicalCategories = [];
    for (const tech of techStacks) {
        const raw = String(tech.category || "").trim();
        if (isGenericCategory(raw)) continue;
        if (!matchExistingCategory(raw, canonicalCategories)) {
            canonicalCategories.push(raw);
        }
    }

    const itemsNeedingAi = [];
    const localStates = new Map();

    for (const tech of techStacks) {
        const rawCat = String(tech.category || "").trim();
        const snappedCat = isGenericCategory(rawCat)
            ? ""
            : matchExistingCategory(rawCat, canonicalCategories) || rawCat;

        const prevKeys = normalizeKeysList(tech.searchKeys);
        const baseKeys = normalizeKeysList([...prevKeys, tech.icon, tech.name]).slice(0, 6);
        const currentSig = buildTechAiSignature(tech.name, tech.icon, snappedCat || rawCat);
        const isSignatureVerified = Boolean(tech.aiCheckedSig) && tech.aiCheckedSig === currentSig;
        const needsCategory = isGenericCategory(snappedCat) || !isSignatureVerified;
        const needsKeys = baseKeys.length < 2;

        localStates.set(tech.id, {
            snappedCat,
            prevKeys,
            baseKeys,
            currentSig,
            isSignatureVerified,
            needsCategory,
            needsKeys,
        });

        if (needsCategory || needsKeys) {
            itemsNeedingAi.push({
                id: tech.id,
                name: tech.name,
                icon: tech.icon,
                category: snappedCat || tech.category,
                searchKeys: baseKeys,
            });
        }
    }

    const allSuggested = [];
    const CHUNK_SIZE = 35;

    for (let i = 0; i < itemsNeedingAi.length; i += CHUNK_SIZE) {
        const chunk = itemsNeedingAi.slice(i, i + CHUNK_SIZE);
        const prompt = [
            "Audit and organize ONLY the unverified or incomplete software technologies in this batch.",
            `Existing Categories: ${JSON.stringify(canonicalCategories)}`,
            `Technologies: ${JSON.stringify(chunk)}`,
            "",
            "Strict Rules:",
            "1. Keep an item's existing category UNCHANGED if it is already accurate. ONLY change 'category' if it is missing, generic ('Other', 'Uncategorized'), or clearly misclassified (e.g. 'Alpine.js' placed in 'Deployment' should be 'Frontend'/'Front End').",
            "2. Reuse an existing category whenever accurate (never create near-duplicates like 'Front End' + 'Frontend' or 'Database' + 'Databases'). Only create a concise new category (e.g. 'Database', 'AI', 'Cloud', 'Testing') if truly needed.",
            "3. Enrich 'searchKeys' with 2-5 accurate lowercase aliases for matching projects & certificates (preserve existing keys, include icon slug, lowercase name, and common variants like reactjs/postgres/ts/js; avoid 1-2 char keys except js/ts/go/r/c).",
            '4. Return ONLY valid JSON: { "items": [ { "id": "...", "category": "...", "searchKeys": ["..."] } ] }',
        ].join("\n");

        const parsed = await requestAiJson({ prompt, temperature: 0, timeoutMs: 15000 });
        if (Array.isArray(parsed?.items)) {
            allSuggested.push(...parsed.items);
        }
    }

    const byId = new Map(allSuggested.map((item) => [item?.id, item]));
    const updates = [];
    const verified = [];

    for (const tech of techStacks) {
        const state = localStates.get(tech.id);
        const suggestion = byId.get(tech.id);

        let finalCategory = state.snappedCat || String(tech.category || "").trim();
        if (state.needsCategory && suggestion?.category) {
            const rawSuggested = String(suggestion.category).trim();
            const matched = matchExistingCategory(rawSuggested, canonicalCategories);
            finalCategory = matched || rawSuggested;
            if (!matched && finalCategory && !isGenericCategory(finalCategory)) {
                canonicalCategories.push(finalCategory);
            }
        }

        const nextKeys = state.needsKeys
            ? normalizeKeysList([
                  ...state.baseKeys,
                  ...(Array.isArray(suggestion?.searchKeys) ? suggestion.searchKeys : []),
              ]).slice(0, 6)
            : state.baseKeys;

        const finalSig = buildTechAiSignature(tech.name, tech.icon, finalCategory || tech.category);
        const categoryChanged = Boolean(finalCategory) && finalCategory !== tech.category;
        const keysChanged = !haveSameKeySet(state.prevKeys, nextKeys);

        if (categoryChanged || keysChanged) {
            updates.push({
                id: tech.id,
                category: finalCategory || tech.category,
                searchKeys: nextKeys,
                aiCheckedSig: finalSig,
            });
        } else if (tech.aiCheckedSig !== finalSig) {
            verified.push({
                id: tech.id,
                aiCheckedSig: finalSig,
            });
        }
    }

    return { updates, verified };
};

