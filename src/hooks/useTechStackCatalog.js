import { useState, useEffect, useMemo } from "react";
import {
    fetchTechStacks,
    fetchPublishedProjects,
    fetchCertificates,
    getCachedProjects,
    getCachedCertificates,
} from "../utils/portfolioService";
import { STATIC_TECH_FALLBACK } from "../utils/techStackFallback";

const PREFERRED_TAB_ORDER = ["Frontend", "Backend", "Mobile", "UI/UX", "DevOps & Tools"];

const normalizeTabCategory = (cat) => (cat === "Tools" ? "DevOps & Tools" : cat);

const matchesSkill = (skillLower, key) => {
    if (skillLower === key) return true;
    if (key.length <= 2) return false;
    const escaped = key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return new RegExp(`(?:^|[^a-z0-9])${escaped}(?:$|[^a-z0-9])`, "i").test(skillLower);
};

const computeTechCounts = (techCatalog, projects, certs) => {
    const computed = {};
    techCatalog.forEach((tech) => {
        let projectCount = 0;
        let certCount = 0;
        const searchKeys = (Array.isArray(tech.searchKeys)
            ? tech.searchKeys
            : typeof tech.searchKeys === "string"
                ? tech.searchKeys.split(",")
                : [tech.name]
        )
            .map((k) => String(k || "").trim().toLowerCase())
            .filter(Boolean);

        projects.forEach((p) => {
            const hasTech = (p.techs || []).some((item) => {
                if (!item.icon) return false;
                const iconLower = item.icon.trim().toLowerCase();
                return tech.icon.toLowerCase() === iconLower || searchKeys.includes(iconLower);
            });
            if (hasTech) projectCount++;
        });

        certs.forEach((c) => {
            const hasSkill = (c.skills || []).some((s) => {
                if (!s) return false;
                const skillLower = s.trim().toLowerCase();
                return (
                    skillLower === tech.name.toLowerCase() ||
                    searchKeys.some((key) => matchesSkill(skillLower, key))
                );
            });
            if (hasSkill) certCount++;
        });

        computed[tech.name] = { projects: projectCount, certs: certCount };
    });
    return computed;
};

export const useTechStackCatalog = () => {
    const [techCatalog, setTechCatalog] = useState(STATIC_TECH_FALLBACK);
    const [projects, setProjects] = useState(() => getCachedProjects());
    const [certs, setCerts] = useState(() => getCachedCertificates());
    const [activeTab, setActiveTab] = useState("All");
    const [isExpanded, setIsExpanded] = useState(false);

    useEffect(() => {
        let cancelled = false;
        Promise.allSettled([fetchTechStacks(), fetchPublishedProjects(), fetchCertificates()]).then(
            ([techRes, projRes, certRes]) => {
                if (cancelled) return;
                if (techRes.status === "fulfilled" && techRes.value.length > 0) setTechCatalog(techRes.value);
                if (projRes.status === "fulfilled") setProjects(projRes.value);
                if (certRes.status === "fulfilled") setCerts(certRes.value);
            }
        );
        return () => {
            cancelled = true;
        };
    }, []);

    useEffect(() => {
        setIsExpanded(false);
    }, [activeTab]);

    const counts = useMemo(
        () => computeTechCounts(techCatalog, projects, certs),
        [techCatalog, projects, certs]
    );

    const filteredTech = useMemo(() => {
        const list =
            activeTab === "All"
                ? [...techCatalog]
                : techCatalog.filter((tech) => normalizeTabCategory(tech.category) === activeTab);

        return list.sort((a, b) => {
            const countA = counts[a.name] || { projects: 0, certs: 0 };
            const countB = counts[b.name] || { projects: 0, certs: 0 };
            const totalDiff = countB.projects + countB.certs - (countA.projects + countA.certs);
            if (totalDiff !== 0) return totalDiff;
            const projDiff = countB.projects - countA.projects;
            if (projDiff !== 0) return projDiff;
            return a.name.localeCompare(b.name);
        });
    }, [techCatalog, activeTab, counts]);

    const displayedTech = useMemo(
        () => (isExpanded ? filteredTech : filteredTech.slice(0, 6)),
        [filteredTech, isExpanded]
    );

    const tabs = useMemo(() => {
        const present = Array.from(
            new Set(techCatalog.map((item) => normalizeTabCategory(item.category)).filter(Boolean))
        );
        const preferred = PREFERRED_TAB_ORDER.filter((tab) => present.includes(tab));
        const custom = present
            .filter((tab) => !PREFERRED_TAB_ORDER.includes(tab))
            .sort((a, b) => a.localeCompare(b));
        return ["All", ...preferred, ...custom];
    }, [techCatalog]);

    return {
        tabs,
        activeTab,
        setActiveTab,
        counts,
        filteredTech,
        displayedTech,
        isExpanded,
        setIsExpanded,
    };
};

