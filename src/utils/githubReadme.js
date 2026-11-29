import { parseGitHubRepoUrl } from "./projectDates";

const readmeCache = new Map();
const MIN_README_CHARS = 150;
const MAX_README_CHARS = 12000;

const sanitizeReadmeForPrompt = (raw = "") =>
    raw
        .replace(/```[\s\S]*?```/g, " ")
        .replace(/<[^>]+>/g, " ")
        .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
        .replace(/\s+/g, " ")
        .trim();

export const fetchGitHubReadme = async (repoUrl) => {
    const parsed = parseGitHubRepoUrl(repoUrl);
    if (!parsed) {
        throw new Error("Enter a valid GitHub repository URL first.");
    }

    const cacheKey = `${parsed.owner.toLowerCase()}/${parsed.repo.toLowerCase()}`;
    if (readmeCache.has(cacheKey)) {
        return readmeCache.get(cacheKey);
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    try {
        const res = await fetch(`https://api.github.com/repos/${parsed.owner}/${parsed.repo}/readme`, {
            signal: controller.signal,
            headers: { Accept: "application/vnd.github.raw" },
        });
        if (res.status === 404) {
            throw new Error("README not found or repository is private.");
        }
        if (res.status === 403) {
            throw new Error("GitHub API rate limit reached. Please input features manually.");
        }
        if (!res.ok) {
            throw new Error(`GitHub API error (${res.status}).`);
        }

        const rawText = await res.text();
        const cleaned = sanitizeReadmeForPrompt(rawText);
        if (cleaned.length < MIN_README_CHARS) {
            throw new Error("README is too short or boilerplate to extract features.");
        }

        const bounded = rawText.trim().slice(0, MAX_README_CHARS);
        readmeCache.set(cacheKey, bounded);
        return bounded;
    } catch (err) {
        if (err?.name === "AbortError") {
            throw new Error("GitHub README request timed out.");
        }
        throw err;
    } finally {
        clearTimeout(timer);
    }
};

