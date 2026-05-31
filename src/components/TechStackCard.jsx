import { useState, useMemo, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Icon } from "@iconify-icon/react";
import { collection, getDocs, query, orderBy } from "firebase/firestore";
import { db } from "../utils/firebase";
import Card from "./Card";

// Static catalog fallback if Firestore is unseeded/offline
const STATIC_FALLBACK = [
    { name: "React", icon: "logos:react", category: "Frontend", color: "rgba(97, 218, 251, 0.4)", searchKeys: ["react", "react.js"] },
    { name: "Tailwind CSS", icon: "logos:tailwindcss-icon", category: "Frontend", color: "rgba(56, 189, 248, 0.4)", searchKeys: ["tailwind", "tailwindcss"] },
    { name: "JavaScript", icon: "logos:javascript", category: "Frontend", color: "rgba(247, 223, 30, 0.3)", searchKeys: ["javascript", "js", "es6"] },
    { name: "HTML5 & CSS3", icon: "devicon:html5", category: "Frontend", color: "rgba(227, 79, 38, 0.4)", searchKeys: ["html", "html5", "css", "css3"] },
    { name: "Livewire", icon: "logos:livewire", category: "Frontend", color: "rgba(251, 112, 166, 0.4)", searchKeys: ["livewire"] },
    { name: "Laravel", icon: "logos:laravel", category: "Backend", color: "rgba(255, 45, 32, 0.4)", searchKeys: ["laravel", "blade"] },
    { name: "Node.js", icon: "devicon:nodejs", category: "Backend", color: "rgba(51, 153, 51, 0.4)", searchKeys: ["node", "nodejs", "express", "hapi"] },
    { name: "Firebase", icon: "logos:firebase", category: "Backend", color: "rgba(255, 202, 40, 0.4)", searchKeys: ["firebase", "firestore", "auth"] },
    { name: "PHP", icon: "logos:php", category: "Backend", color: "rgba(119, 123, 179, 0.4)", searchKeys: ["php", "php 8"] },
    { name: "MySQL", icon: "logos:mysql", category: "Backend", color: "rgba(0, 117, 143, 0.4)", searchKeys: ["mysql", "sql"] },
    { name: "React Native", icon: "logos:react", category: "Mobile", color: "rgba(97, 218, 251, 0.4)", searchKeys: ["react native", "native", "expo"] },
    { name: "Flutter", icon: "logos:flutter", category: "Mobile", color: "rgba(2, 86, 155, 0.4)", searchKeys: ["flutter", "dart"] },
    { name: "Git & GitHub", icon: "devicon:github", category: "Tools", color: "rgba(240, 80, 50, 0.4)", searchKeys: ["git", "github"] },
    { name: "AWS", icon: "logos:aws", category: "Tools", color: "rgba(255, 153, 0, 0.4)", searchKeys: ["aws", "cloud", "s3", "ec2"] },
    { name: "Docker", icon: "logos:docker-icon", category: "Tools", color: "rgba(36, 150, 237, 0.4)", searchKeys: ["docker", "container"] },
];

const TechStackCard = () => {
    const { t } = useTranslation();
    const [techCatalog, setTechCatalog] = useState(STATIC_FALLBACK);
    const [activeTab, setActiveTab] = useState("All");
    const [counts, setCounts] = useState({});

    // 1. Fetch Tech Stacks dynamically from Firestore database
    useEffect(() => {
        const fetchTechFromDb = async () => {
            try {
                const q = query(collection(db, "tech_stack"), orderBy("name", "asc"));
                const snap = await getDocs(q);
                const fetched = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
                
                if (fetched.length > 0) {
                    setTechCatalog(fetched);
                }
            } catch (error) {
                console.error("Firestore tech stack fetch failed, using fallback:", error);
            }
        };
        fetchTechFromDb();
    }, []);

    // 2. Scan Projects and Certificates dynamically to calculate exact occurrences
    useEffect(() => {
        try {
            const cachedProjects = localStorage.getItem("portfolio_projects");
            const cachedCerts = localStorage.getItem("portfolio_certificates");
            
            const projects = cachedProjects ? JSON.parse(cachedProjects) : [];
            const certs = cachedCerts ? JSON.parse(cachedCerts) : [];

            const computed = {};

            techCatalog.forEach(tech => {
                let projectCount = 0;
                let certCount = 0;

                const searchKeys = Array.isArray(tech.searchKeys) 
                    ? tech.searchKeys 
                    : typeof tech.searchKeys === "string" 
                        ? tech.searchKeys.split(",").map(k => k.trim().toLowerCase())
                        : [tech.name.toLowerCase()];

                // Scan projects techs (array of objects { icon, color })
                projects.forEach(p => {
                    const techsList = p.techs || [];
                    const hasTech = techsList.some(item => {
                        if (!item.icon) return false;
                        const iconLower = item.icon.toLowerCase();
                        
                        // Exact match or fuzzy match by keys
                        return tech.icon.toLowerCase() === iconLower || 
                               searchKeys.some(key => iconLower.includes(key));
                    });
                    if (hasTech) projectCount++;
                });

                // Scan certificates skills (array of strings)
                certs.forEach(c => {
                    const skillList = c.skills || [];
                    const hasSkill = skillList.some(s => {
                        if (!s) return false;
                        const skillLower = s.toLowerCase();
                        
                        // Check if skill text matches the tech name or search keys
                        return skillLower === tech.name.toLowerCase() || 
                               searchKeys.some(key => skillLower.includes(key));
                    });
                    if (hasSkill) certCount++;
                });

                computed[tech.name] = { projects: projectCount, certs: certCount };
            });

            setCounts(computed);
        } catch (error) {
            console.error("Error computing tech stack counts:", error);
        }
    }, [techCatalog]);

    const [isExpanded, setIsExpanded] = useState(false);

    const filteredTech = useMemo(() => {
        if (activeTab === "All") return techCatalog;
        return techCatalog.filter(tech => tech.category === activeTab);
    }, [techCatalog, activeTab]);

    // Collapse the grid whenever the active category tab changes
    useEffect(() => {
        setIsExpanded(false);
    }, [activeTab]);

    const displayedTech = useMemo(() => {
        if (isExpanded) return filteredTech;
        return filteredTech.slice(0, 6);
    }, [filteredTech, isExpanded]);

    const tabs = ["All", "Frontend", "Backend", "Mobile", "Tools"];

    return (
        <Card
            id="tech-stack"
            typeCard="tech-stack-card"
            setBgColor="bg-stone-900/30"
            className="w-full border border-white/10 backdrop-blur-md rounded-3xl relative overflow-hidden group transition-all duration-500 !pb-4 sm:!pb-5"
        >
            {/* Ambient Lighting Glows (Top-Right & Bottom-Left) */}
            <div className="absolute -top-24 -right-24 w-80 h-80 rounded-full bg-additional/10 blur-3xl pointer-events-none group-hover:bg-additional/15 transition-all duration-500" />
            <div className="absolute -bottom-24 -left-24 w-80 h-80 rounded-full bg-additional/10 blur-3xl pointer-events-none group-hover:bg-additional/15 transition-all duration-500" />
            
            {/* Layout Wrapper to bypass Card's space-y-6 */}
            <div className="flex flex-col w-full relative z-10 !mt-0">
                <header className="flex flex-col gap-4">
                    <div className="space-y-4">
                        <div className="flex items-center w-full">
                            <h2 className="heading text-nowrap text-3xl md:text-3xl lg:text-4xl ml-1">
                                {t("techStack.title")}
                            </h2>
                            <span className="inline w-full grow h-[0.05rem] bg-gradient-to-r from-stone-400 from-20% to-stone-200/0 ml-4"></span>
                        </div>
                        <p className="text-stone-400 text-lg font-light leading-relaxed">
                            {t("techStack.subtitle")}
                        </p>
                    </div>

                    {/* Categories Tabs */}
                    <div className="flex flex-wrap gap-1.5 mt-1 p-1 bg-black/25 rounded-2xl border border-white/10 w-fit">
                        {tabs.map(tab => (
                            <button
                                key={tab}
                                onClick={() => setActiveTab(tab)}
                                className={`px-4 py-2 rounded-xl text-sm md:text-base font-Archivo transition-all duration-300 ${
                                    activeTab === tab
                                        ? "bg-additional text-stone-950 font-medium shadow-md shadow-additional/15"
                                        : "text-stone-400 hover:text-stone-200"
                                }`}
                            >
                                {tab === "All" ? t("techStack.tabs.all") : 
                                 tab === "Frontend" ? t("techStack.tabs.frontend") :
                                 tab === "Backend" ? t("techStack.tabs.backend") :
                                 tab === "Mobile" ? t("techStack.tabs.mobile") :
                                 t("techStack.tabs.tools")}
                            </button>
                        ))}
                    </div>
                </header>

                {/* Grid display of technology cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 mt-3.5 relative z-10">
                    {displayedTech.map(tech => {
                        const techCount = counts[tech.name] || { projects: 0, certs: 0 };
                        const hasUsage = techCount.projects > 0 || techCount.certs > 0;

                        return (
                            <div
                                key={tech.name}
                                className="group/item relative flex flex-col p-4 rounded-3xl bg-stone-950/40 border border-white/10 overflow-hidden transition-all duration-300 hover:border-white/20 hover:bg-stone-950/70"
                            >
                                {/* Accent Glow Backplane */}
                                <div
                                    className="absolute -bottom-10 -right-10 w-24 h-24 rounded-full blur-2xl opacity-30 group-hover/item:opacity-45 transition-opacity duration-500 pointer-events-none"
                                    style={{ backgroundColor: tech.color }}
                                />

                                <div className="flex items-center gap-3">
                                    <div className="w-11 h-11 rounded-xl bg-white/5 flex items-center justify-center shrink-0 border border-white/10">
                                        <Icon icon={tech.icon} width="26" />
                                    </div>
                                    <div className="flex flex-col gap-0.5 min-w-0">
                                        <h3 className="font-Archivo text-sm md:text-base text-stone-200 group-hover/item:text-white truncate">
                                            {tech.name}
                                        </h3>
                                        {hasUsage ? (
                                            <p className="text-xs md:text-sm font-Archivo text-stone-500 truncate flex items-center gap-1">
                                                {techCount.projects > 0 && (
                                                    <span>{techCount.projects} {t("techStack.projects")}</span>
                                                )}
                                                {techCount.projects > 0 && techCount.certs > 0 && (
                                                    <span className="mx-0.5">{t("techStack.and")}</span>
                                                )}
                                                {techCount.certs > 0 && (
                                                    <span>{techCount.certs} {t("techStack.certs")}</span>
                                                )}
                                            </p>
                                        ) : (
                                            <p className="text-xs md:text-sm font-Archivo font-light text-stone-600 truncate">
                                                {t("techStack.activeStack")}
                                            </p>
                                        )}
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>

                {/* Expand / Collapse Button */}
                {filteredTech.length > 6 && (
                    <div className="flex justify-center mt-5 pt-4 border-t border-white/5 relative z-10">
                        <button
                            onClick={() => setIsExpanded(!isExpanded)}
                            className="group px-6 py-2.5 rounded-xl text-sm font-semibold transition-all border border-white/10 hover:border-additional/30 bg-stone-950/60 text-stone-300 hover:text-white flex items-center justify-center gap-2 active:scale-95 cursor-pointer"
                        >
                            <span>{isExpanded ? t("techStack.showLess") : t("techStack.showMore", { count: filteredTech.length })}</span>
                            <Icon 
                                icon="solar:alt-arrow-down-linear" 
                                className={`transition-transform duration-300 ${isExpanded ? "rotate-180 text-additional" : "group-hover:translate-y-0.5"}`} 
                                width="16"
                            />
                        </button>
                    </div>
                )}
            </div>
        </Card>
    );
};

export default TechStackCard;
