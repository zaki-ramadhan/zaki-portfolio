import { collection, getDocs, query, orderBy } from "firebase/firestore";
import { db } from "./firebase";
import { sortProjectsByDate } from "./projectDates";
import { sortExperiencesNewest } from "./experienceValidation";
import { sortCertificatesByYear } from "./certificateDates";

export { sortCertificatesByYear };

const CACHE_KEYS = {
    projects: "portfolio_projects",
    certificates: "portfolio_certificates",
};

const inflight = {};

const readCache = (key) => {
    try {
        const raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw) : null;
    } catch {
        return null;
    }
};

const writeCache = (key, data) => {
    try {
        localStorage.setItem(key, JSON.stringify(data));
    } catch {
        // Ignore storage quota errors
    }
};

const dedupedFetch = (key, fetcher) => {
    if (!inflight[key]) {
        inflight[key] = fetcher().finally(() => {
            delete inflight[key];
        });
    }
    return inflight[key];
};

export const getCachedProjects = () => {
    const cached = readCache(CACHE_KEYS.projects);
    return Array.isArray(cached)
        ? sortProjectsByDate(cached.filter((p) => p.is_published !== false), "desc")
        : [];
};

export const fetchPublishedProjects = () =>
    dedupedFetch("projects", async () => {
        const q = query(collection(db, "projects"), orderBy("createdAt", "desc"));
        const snap = await getDocs(q);
        const projects = sortProjectsByDate(
            snap.docs.map((d) => ({ id: d.id, ...d.data() })).filter((p) => p.is_published !== false),
            "desc"
        );
        writeCache(CACHE_KEYS.projects, projects);
        return projects;
    });

export const getCachedCertificates = () => {
    const cached = readCache(CACHE_KEYS.certificates);
    return Array.isArray(cached) ? sortCertificatesByYear(cached, "desc") : [];
};

export const fetchCertificates = () =>
    dedupedFetch("certificates", async () => {
        const q = query(collection(db, "certificates"), orderBy("createdAt", "desc"));
        const snap = await getDocs(q);
        const certificates = sortCertificatesByYear(
            snap.docs.map((d) => ({ id: d.id, ...d.data() })),
            "desc"
        );
        writeCache(CACHE_KEYS.certificates, certificates);
        return certificates;
    });

export const fetchTechStacks = () =>
    dedupedFetch("tech_stack", async () => {
        const q = query(collection(db, "tech_stack"), orderBy("name", "asc"));
        const snap = await getDocs(q);
        return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    });

export const fetchExperiences = () =>
    dedupedFetch("experiences", async () => {
        const snap = await getDocs(collection(db, "experiences"));
        const data = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        return sortExperiencesNewest(data);
    });

