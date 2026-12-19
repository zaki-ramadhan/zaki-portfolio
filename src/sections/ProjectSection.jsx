import ProjectCard from '@components/ProjectCard';
import ProjectGalleryModal from '@components/ProjectGalleryModal';
import PrivacyNoticeBanner from '@components/PrivacyNoticeBanner';
import ShowMoreButton from '@components/ShowMoreButton';
import AnimatedContent from '@components/animations/AnimatedContent';
import { useTranslation } from "react-i18next";
import { useState, useEffect, useRef, useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import { getProjectCategories } from "../utils/projectCategories";
import { fetchPublishedProjects, getCachedProjects } from "../utils/portfolioService";
import { useIsMobile } from "../hooks/useIsMobile";


export default function ProjectSection() {
	const { t } = useTranslation();
    const isMobile = useIsMobile();
    const [allProjects, setAllProjects] = useState(() => getCachedProjects());
    const [isLoading, setIsLoading] = useState(() => getCachedProjects().length === 0);
    const [fetchError, setFetchError] = useState(false);
    const [selectedCategory, setSelectedCategory] = useState("All");
    const [selectedProject, setSelectedProject] = useState(null);
    const [searchParams, setSearchParams] = useSearchParams();
    const scrollRef = useRef(null);

    const loadProjects = useCallback(() => {
        let cancelled = false;
        setFetchError(false);
        if (allProjects.length === 0) setIsLoading(true);
        const timeoutId = setTimeout(() => {
            if (!cancelled) setIsLoading(false);
        }, 4000);

        fetchPublishedProjects()
            .then((dynamicProjects) => {
                if (!cancelled) setAllProjects(dynamicProjects);
            })
            .catch((error) => {
                console.error("Error fetching projects:", error);
                if (!cancelled && allProjects.length === 0) setFetchError(true);
            })
            .finally(() => {
                clearTimeout(timeoutId);
                if (!cancelled) setIsLoading(false);
            });

        return () => {
            cancelled = true;
            clearTimeout(timeoutId);
        };
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useEffect(() => loadProjects(), [loadProjects]);

    // Sync ?project=<id> query param with selectedProject modal
    const projectParam = searchParams.get("project");
    useEffect(() => {
        if (!projectParam || allProjects.length === 0) return;
        const matched = allProjects.find((p) => p.id === projectParam);
        if (matched) setSelectedProject(matched);
    }, [projectParam, allProjects]);

    const handleSelectProject = (project) => {
        setSelectedProject(project);
        if (project?.id) {
            setSearchParams((prev) => {
                const next = new URLSearchParams(prev);
                next.set("project", project.id);
                return next;
            }, { replace: true });
        }
    };

    const handleCloseProject = () => {
        setSelectedProject(null);
        if (searchParams.has("project")) {
            setSearchParams((prev) => {
                const next = new URLSearchParams(prev);
                next.delete("project");
                return next;
            }, { replace: true });
        }
    };

    const getCategoryCount = (cat) => {
        if (cat === "All") return allProjects.length;
        return allProjects.filter(p => getProjectCategories(p).includes(cat)).length;
    };

    const [isExpanded, setIsExpanded] = useState(false);

    const dynamicCategories = [
        "All",
        ...Array.from(new Set(allProjects.flatMap(p => getProjectCategories(p)))).sort(),
    ];

    // Reset missing category
    useEffect(() => {
        if (selectedCategory !== "All" && !dynamicCategories.includes(selectedCategory)) {
            setSelectedCategory("All");
        }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [allProjects]);

    const filteredProjects = allProjects.filter(p =>
        selectedCategory === "All" || getProjectCategories(p).includes(selectedCategory)
    );

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollLeft = 0;
        }
    }, [selectedCategory]);

    const displayProjects = isExpanded ? filteredProjects : filteredProjects.slice(0, 6);
    const canToggleExpand = filteredProjects.length > 6;

	return (
		<section
			id="projects"
			className="container mx-auto py-4"
		>
			<div className="w-full flex flex-col space-y-6 mb-8">
				<AnimatedContent direction="horizontal" reverse distance={24} className="flex items-center w-full">
                    <h1 className="heading text-nowrap text-3xl md:text-3xl lg:text-4xl ml-1">
                        {t("projectSection.title")}
                    </h1>
                    <span className="inline w-full grow h-[0.05rem] bg-gradient-to-r from-stone-400 from-20% to-stone-200/0 ml-4"></span>
                </AnimatedContent>

                <PrivacyNoticeBanner />
                
                {/* Category Chips */}
                <div className="flex flex-wrap gap-2">
                    {dynamicCategories.map((cat, idx) => {
                        const count = getCategoryCount(cat);
                        return (
                            <AnimatedContent key={cat} delay={idx * 0.06} distance={14} duration={0.45}>
                                <button
                                    onClick={() => {
                                        setSelectedCategory(cat);
                                        setIsExpanded(false);
                                    }}
                                    className={`px-4 py-2.5 rounded-xl text-sm md:text-[15px] font-Archivo font-medium transition-all duration-300 border flex items-center gap-2 whitespace-nowrap ${
                                        selectedCategory === cat
                                            ? "bg-additional text-stone-900 border-additional shadow-lg shadow-additional/20"
                                            : "bg-stone-900/40 text-stone-400 border-white/5 hover:border-white/20 hover:text-white"
                                    }`}
                                >
                                    <span>{cat}</span>
                                    <span className={`text-[13px] md:text-[14px] font-medium px-2 py-0.5 rounded-lg transition-all ${
                                        selectedCategory === cat 
                                            ? "bg-stone-900/20 text-stone-900" 
                                            : "bg-white/10 text-stone-300"
                                    }`}>
                                        {count}
                                    </span>
                                </button>
                            </AnimatedContent>
                        );
                    })}
                </div>
			</div>
			
            {fetchError && !isLoading ? (
                <div className="rounded-2xl border border-red-500/20 bg-red-500/5 p-8 text-center space-y-3">
                    <p className="text-sm text-red-300">{t("projectSection.fetchError")}</p>
                    <button
                        type="button"
                        onClick={loadProjects}
                        className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-sm text-white border border-white/10 transition-colors cursor-pointer"
                    >
                        {t("projectSection.retry")}
                    </button>
                </div>
            ) : !isLoading && filteredProjects.length === 0 ? (
                <div className="rounded-2xl border border-white/10 bg-stone-900/40 p-8 text-center text-sm text-stone-400">
                    {t("projectSection.empty")}
                </div>
            ) : (
                <div
                    ref={scrollRef}
                    className={`grid ${
                        filteredProjects.length > 2
                            ? "grid-flow-col grid-rows-2 auto-cols-[86%] overflow-x-auto overflow-y-hidden touch-pan-x snap-x snap-mandatory scrollbar-none py-1 -my-1"
                            : "grid-cols-1"
                    } gap-4 md:grid-flow-row md:grid-rows-none md:grid-cols-1 lg:grid-cols-2 md:overflow-visible md:py-0 md:my-0`}
                >
                    <ProjectCard 
                        projects={isMobile ? filteredProjects : displayProjects}
                        isLoading={isLoading}
                        onSelectProject={handleSelectProject}
                        className="snap-start"
                    />
                </div>
            )}

            <ProjectGalleryModal
                project={selectedProject}
                onClose={handleCloseProject}
            />

            {!isMobile && canToggleExpand && (
                <ShowMoreButton
                    className="mt-12 mb-4"
                    isExpanded={isExpanded}
                    label={
                        isExpanded
                            ? t("projectSection.showLess")
                            : t("projectSection.showMore", { count: filteredProjects.length })
                    }
                    onClick={() => setIsExpanded((prev) => !prev)}
                />
            )}
		</section>
	);
}
