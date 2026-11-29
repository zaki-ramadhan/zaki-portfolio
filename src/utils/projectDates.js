const SHORT_MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export const getTodayDateInput = () => new Date().toISOString().slice(0, 10);

export const formatProjectDate = (value) => {
    const ymd = toDateInputValue(value);
    if (!ymd) return "";
    const [y, m, d] = ymd.split("-").map(Number);
    return `${d} ${SHORT_MONTHS[m - 1]} ${y}`;
};

export const toDateInputValue = (value) => {
    if (!value) return "";
    if (/^\d{4}-\d{2}-\d{2}$/.test(String(value).trim())) return String(value).trim();
    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) return "";
    return parsed.toISOString().slice(0, 10);
};

export const getProjectTimestamp = (project) => {
    const primary = project?.projectDate || project?.createdAt;
    if (!primary) return 0;
    const ts = new Date(primary).getTime();
    return Number.isNaN(ts) ? 0 : ts;
};

export const sortProjectsByDate = (projects = [], order = "desc") =>
    [...projects].sort((a, b) => {
        const diff = getProjectTimestamp(b) - getProjectTimestamp(a);
        if (diff !== 0) return order === "asc" ? -diff : diff;
        const createdDiff = new Date(b?.createdAt || 0).getTime() - new Date(a?.createdAt || 0).getTime();
        return order === "asc" ? -createdDiff : createdDiff;
    });

export const parseGitHubRepoUrl = (url = "") => {
    try {
        const parsed = new URL(url.trim());
        if (!/^(www\.)?github\.com$/i.test(parsed.hostname)) return null;
        const parts = parsed.pathname.split("/").filter(Boolean);
        if (parts.length < 2) return null;
        const owner = parts[0];
        const repo = parts[1].replace(/\.git$/i, "");
        if (!owner || !repo) return null;
        return { owner, repo };
    } catch {
        return null;
    }
};

const githubRepoDateCache = new Map();

export const fetchGitHubRepoCreatedDate = async (repoUrl, { force = false } = {}) => {
    const parsed = parseGitHubRepoUrl(repoUrl);
    if (!parsed) {
        throw new Error("Enter a valid GitHub repository URL first.");
    }

    const cacheKey = `${parsed.owner.toLowerCase()}/${parsed.repo.toLowerCase()}`;
    if (!force && githubRepoDateCache.has(cacheKey)) {
        return githubRepoDateCache.get(cacheKey);
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    try {
        const res = await fetch(`https://api.github.com/repos/${parsed.owner}/${parsed.repo}`, {
            signal: controller.signal,
            headers: { Accept: "application/vnd.github+json" },
        });
        if (res.status === 404) {
            throw new Error("Repository not found or is private.");
        }
        if (res.status === 403) {
            throw new Error("GitHub API rate limit reached. Set the date manually.");
        }
        if (!res.ok) {
            throw new Error(`GitHub API error (${res.status}).`);
        }
        const data = await res.json();
        const createdDate = toDateInputValue(data?.created_at);
        if (!createdDate) {
            throw new Error("Repository creation date not available.");
        }
        githubRepoDateCache.set(cacheKey, createdDate);
        return createdDate;
    } catch (err) {
        if (err?.name === "AbortError") {
            throw new Error("GitHub request timed out.");
        }
        throw err;
    } finally {
        clearTimeout(timer);
    }
};

