import { collection, doc, getDocs, writeBatch } from "firebase/firestore";
import { db } from "./firebase";
import { TECH_STACK_ICON_NAMES } from "./techStackIconsList";
import { DEFAULT_TECH_CATEGORIES, inferTechCategory } from "./techStackCategories";
import { requestAiJson, resolveAiApiKey } from "./aiClient";

export { inferTechCategory };

const VALID_CATEGORIES = new Set(DEFAULT_TECH_CATEGORIES);

const TECH_NAME_MAP = {
    js: "JavaScript",
    ts: "TypeScript",
    typescript: "TypeScript",
    html5: "HTML5",
    css3: "CSS3",
    tailwindcss: "Tailwind CSS",
    nextjs: "Next.js",
    nextjs2: "Next.js",
    nuxtjs: "Nuxt.js",
    vuejs: "Vue.js",
    nodejs: "Node.js",
    nodejs2: "Node.js",
    expressjs: "Express.js",
    vitejs: "Vite",
    vite2: "Vite",
    postgresql: "PostgreSQL",
    mysql: "MySQL",
    mongodb: "MongoDB",
    graphql: "GraphQL",
    reactnative: "React Native",
    shadcnui: "shadcn/ui",
    materialui: "Material UI",
    chakraui: "Chakra UI",
    radixui: "Radix UI",
    aws: "AWS",
    php: "PHP",
    vscode: "VS Code",
    github: "GitHub",
    gitlab: "GitLab",
    socketio: "Socket.IO",
    nestjs: "NestJS",
    threejs: "Three.js",
    gsap: "GSAP",
    cloudinary: "Cloudinary",
    supabase: "Supabase",
    prisma: "Prisma",
    redis: "Redis",
    sqlite: "SQLite",
    docker: "Docker",
    vercel: "Vercel",
    cloudflare: "Cloudflare",
    figma: "Figma",
};

export const formatTechDisplayName = (iconSlug) => {
    const clean = iconSlug.trim().toLowerCase();
    if (TECH_NAME_MAP[clean]) return TECH_NAME_MAP[clean];
    return clean.charAt(0).toUpperCase() + clean.slice(1);
};

const isTechRegistered = (iconLower, existingTechStacks) =>
    existingTechStacks.some((tech) => {
        if (tech.icon?.trim().toLowerCase() === iconLower) return true;
        if (Array.isArray(tech.searchKeys)) {
            return tech.searchKeys.some((k) => k?.trim().toLowerCase() === iconLower);
        }
        return false;
    });

const enrichWithAI = async (items) => {
    if (items.length === 0) return items;
    const apiKey = await resolveAiApiKey();
    if (!apiKey) return items;

    const iconsList = items.map((t) => t.icon);
    const prompt = [
        "Classify each tech-stack-icons slug into accurate metadata.",
        "Return ONLY valid JSON: { \"items\": [ { \"icon\": \"...\", \"name\": \"...\", \"category\": \"Frontend|Backend|Database & Storage|Mobile|UI/UX|DevOps & Tools\", \"searchKeys\": [\"...\"] } ] }",
        "Rules:",
        "- category MUST be one of: Frontend, Backend, Database & Storage, Mobile, UI/UX, DevOps & Tools (or a concise 1-2 word category only if none fit)",
        "- searchKeys: 1-3 lowercase aliases (always include the icon slug itself; avoid 1-2 char keys unless standard like js/go)",
        `Icons: ${JSON.stringify(iconsList)}`,
    ].join("\n");

    try {
        const parsed = await requestAiJson({
            apiKey,
            prompt,
            temperature: 0.1,
            timeoutMs: 10000,
        });
        const aiItems = Array.isArray(parsed?.items) ? parsed.items : [];
        const byIcon = new Map(aiItems.map((x) => [String(x?.icon || "").toLowerCase(), x]));

        return items.map((item) => {
            const match = byIcon.get(item.icon.toLowerCase());
            if (!match) return item;
            const category = VALID_CATEGORIES.has(match.category) ? match.category : item.category;
            const name = typeof match.name === "string" && match.name.trim() ? match.name.trim() : item.name;
            const aiKeys = Array.isArray(match.searchKeys)
                ? match.searchKeys.map((k) => String(k || "").trim().toLowerCase()).filter(Boolean)
                : [];
            const searchKeys = Array.from(new Set([item.icon.toLowerCase(), name.toLowerCase(), ...aiKeys])).slice(0, 5);
            return { ...item, name, category, searchKeys };
        });
    } catch (err) {
        console.warn("[Tech Stack Sync] AI enrichment fallback:", err);
        return items;
    }
};

export const findMissingTechStacks = (techItems = [], existingTechStacks = []) => {
    const seen = new Set();
    const missing = [];
    const now = new Date().toISOString();

    for (const item of techItems) {
        const iconSlug = item?.icon?.trim();
        if (!iconSlug || iconSlug.includes(":") || !TECH_STACK_ICON_NAMES.includes(iconSlug)) {
            continue;
        }

        const iconLower = iconSlug.toLowerCase();
        if (seen.has(iconLower) || isTechRegistered(iconLower, existingTechStacks)) {
            continue;
        }
        seen.add(iconLower);

        const displayName = formatTechDisplayName(iconSlug);
        const searchKeys = Array.from(new Set([iconLower, displayName.toLowerCase()]));

        missing.push({
            name: displayName,
            icon: iconSlug,
            category: inferTechCategory(iconSlug),
            color: item.color?.trim() || "rgba(196, 177, 172, 0.3)",
            searchKeys,
            createdAt: now,
            updatedAt: now,
        });
    }

    return missing;
};

export const syncMissingTechStacksToFirestore = async (techItems = [], existingTechStacks = null) => {
    if (!Array.isArray(techItems) || techItems.length === 0) {
        return { addedCount: 0, addedNames: [] };
    }

    let catalog = existingTechStacks;
    if (!catalog) {
        const snap = await getDocs(collection(db, "tech_stack"));
        catalog = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    }

    const baseMissing = findMissingTechStacks(techItems, catalog);
    if (baseMissing.length === 0) {
        return { addedCount: 0, addedNames: [] };
    }

    const toAdd = await enrichWithAI(baseMissing);

    const batch = writeBatch(db);
    const colRef = collection(db, "tech_stack");
    toAdd.forEach((tech) => {
        batch.set(doc(colRef), tech);
    });
    await batch.commit();

    return {
        addedCount: toAdd.length,
        addedNames: toAdd.map((t) => t.name),
    };
};
