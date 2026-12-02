import { useRef, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { handleSpotlightMove, getSpotlightColor } from "../utils/spotlight";
import TechLogo from "./TechLogo";
import ShowMoreButton from "./ShowMoreButton";
import AnimatedContent from "./animations/AnimatedContent";
import DotGridReveal from "./ui/DotGridReveal";
import { useTechStackCatalog } from "../hooks/useTechStackCatalog";
import { useIsMobile } from "../hooks/useIsMobile";

const TechStackCard = () => {
    const { t } = useTranslation();
    const isMobile = useIsMobile();
    const scrollRef = useRef(null);
    const {
        tabs,
        activeTab,
        setActiveTab,
        counts,
        filteredTech,
        displayedTech,
        isExpanded,
        setIsExpanded,
    } = useTechStackCatalog();

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollLeft = 0;
        }
    }, [activeTab]);

    const getTabLabel = (tab) => {
        if (tab === "All") return t("techStack.tabs.all");
        if (tab === "Frontend") return t("techStack.tabs.frontend");
        if (tab === "Backend") return t("techStack.tabs.backend");
        if (tab === "Database & Storage") return t("techStack.tabs.database");
        if (tab === "Mobile") return t("techStack.tabs.mobile");
        if (tab === "UI/UX") return t("techStack.tabs.uiux");
        if (tab === "DevOps & Tools") return t("techStack.tabs.devops");
        return tab;
    };

    return (
        <section id="tech-stack" className="container mx-auto py-4">
            <div className="flex flex-col w-full gap-6">
                <header className="flex flex-col gap-6">
                    <AnimatedContent direction="horizontal" reverse distance={24} className="flex items-center w-full">
                        <h2 className="heading text-nowrap text-3xl md:text-3xl lg:text-4xl ml-1">
                            {t("techStack.title")}
                        </h2>
                        <span className="inline w-full grow h-[0.05rem] bg-gradient-to-r from-stone-400 from-20% to-stone-200/0 ml-4"></span>
                    </AnimatedContent>

                    {/* Categories Tabs */}
                    <div className="flex flex-wrap gap-1.5 p-1 bg-black/25 rounded-2xl border border-white/10 w-fit">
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
                                {getTabLabel(tab)}
                            </button>
                        ))}
                    </div>
                </header>

                {/* Grid display of technology cards */}
                {(() => {
                    const mobileItems = isMobile ? filteredTech : displayedTech;
                    const useMobileCarousel = filteredTech.length > 3;
                    const mobileRows = filteredTech.length >= 5 ? "grid-rows-3" : "grid-rows-2";
                    const mobileGridClass = useMobileCarousel
                        ? `grid-flow-col ${mobileRows} auto-cols-[78%] overflow-x-auto overflow-y-hidden touch-pan-x snap-x snap-mandatory scrollbar-none py-1 -my-1`
                        : "grid-cols-1";
                    return (
                        <div
                            ref={scrollRef}
                            className={`grid ${mobileGridClass} gap-3.5 md:grid-flow-row md:grid-rows-none md:grid-cols-2 lg:grid-cols-3 md:overflow-visible md:py-0 md:my-0`}
                        >
                            {mobileItems.map((tech, idx) => {
                                const techCount = counts[tech.name] || { projects: 0, certs: 0 };
                                const hasUsage = techCount.projects > 0 || techCount.certs > 0;

                                return (
                                    <AnimatedContent
                                        key={tech.name}
                                        delay={(idx % 6) * 0.05}
                                        distance={isMobile ? 0 : 18}
                                        className="h-full snap-start min-w-0"
                                    >
                            <div
                                onMouseMove={handleSpotlightMove}
                                className="group/item relative flex flex-col p-4 rounded-3xl bg-stone-900/40 border border-white/10 overflow-hidden transition-all duration-300 hover:border-white/20 hover:bg-stone-900/70 h-full"
                            >
                                <DotGridReveal groupClass="group-hover/item:opacity-100" />
                                {/* Cursor Spotlight Glow */}
                                <div
                                    className="pointer-events-none absolute inset-0 opacity-0 group-hover/item:opacity-100 transition-opacity duration-300 z-0"
                                    style={{
                                        background: `radial-gradient(220px circle at var(--spot-x, 50%) var(--spot-y, 50%), ${getSpotlightColor(tech.color, 0.22)}, transparent 75%)`,
                                    }}
                                />

                                {/* Accent Glow Backplane */}
                                <div
                                    className="absolute -bottom-10 -right-10 w-24 h-24 rounded-full blur-2xl opacity-30 group-hover/item:opacity-45 transition-opacity duration-500 pointer-events-none"
                                    style={{ backgroundColor: tech.color }}
                                />

                                <div className="flex items-center gap-3 relative z-10">
                                    <div className="w-11 h-11 rounded-xl bg-white/5 flex items-center justify-center shrink-0 border border-white/10">
                                        <TechLogo icon={tech.icon} variant="dark" className="w-[26px] h-[26px]" />
                                    </div>
                                    <div className="flex flex-col gap-0.5 min-w-0">
                                        <h3 className="font-Archivo text-base font-medium text-stone-200 group-hover/item:text-white truncate">
                                            {tech.name}
                                        </h3>
                                        {hasUsage ? (
                                            <p className="text-sm font-medium font-Archivo text-stone-400 truncate flex items-center gap-1">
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
                                            <p className="text-sm font-medium font-Archivo text-stone-400 truncate">
                                                {t("techStack.activeStack")}
                                            </p>
                                        )}
                                    </div>
                                </div>
                            </div>
                            </AnimatedContent>
                                );
                            })}
                        </div>
                    );
                })()}

                {/* Expand / Collapse Button */}
                {!isMobile && filteredTech.length > 6 && (
                    <ShowMoreButton
                        className="mt-2"
                        isExpanded={isExpanded}
                        label={isExpanded ? t("techStack.showLess") : t("techStack.showMore", { count: filteredTech.length })}
                        onClick={() => setIsExpanded(!isExpanded)}
                    />
                )}
            </div>
        </section>
    );
};

export default TechStackCard;
