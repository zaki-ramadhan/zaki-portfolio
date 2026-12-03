/* eslint-disable react/prop-types */
import { useState, useEffect, useMemo } from "react";
import { Icon } from "@iconify-icon/react";
import { useTranslation } from "react-i18next";
import TechLogo from "./TechLogo";
import ProtectedImage from "./ui/ProtectedImage";
import AdminQuickEditButton from "./ui/AdminQuickEditButton";
import ProjectFeedbackList from "./ProjectFeedbackList";
import { getProjectCategories } from "../utils/projectCategories";
import { getProjectTitle } from "../utils/strings";
import { useBackToClose } from "../hooks/useBackToClose";
import { useIsPortraitImage } from "../hooks/useIsPortraitImage";

const ProjectGalleryModal = ({ project, onClose }) => {
    const { t, i18n } = useTranslation();
    const [renderedProject, setRenderedProject] = useState(null);
    const [isVisible, setIsVisible] = useState(false);
    const [portraitMap, setPortraitMap] = useState({});
    const isPreviewPortrait = useIsPortraitImage(renderedProject?.preview);

    useBackToClose(Boolean(project), onClose);

    useEffect(() => {
        setPortraitMap({});
    }, [renderedProject?.id]);

    useEffect(() => {
        if (project) {
            setRenderedProject(project);
            const raf = requestAnimationFrame(() => {
                requestAnimationFrame(() => setIsVisible(true));
            });
            return () => cancelAnimationFrame(raf);
        } else {
            setIsVisible(false);
            const timer = setTimeout(() => setRenderedProject(null), 250);
            return () => clearTimeout(timer);
        }
    }, [project]);

    const images = useMemo(() => {
        if (!renderedProject) return [];
        const gallery = renderedProject.screenshots || [];
        return (isPreviewPortrait ? [renderedProject.preview, ...gallery] : gallery).filter(Boolean);
    }, [renderedProject, isPreviewPortrait]);

    useEffect(() => {
        if (!project) return;
        const handleKey = (e) => {
            if (e.key === "Escape") onClose();
        };
        document.body.style.overflow = "hidden";
        window.addEventListener("keydown", handleKey);
        return () => {
            document.body.style.overflow = "";
            window.removeEventListener("keydown", handleKey);
        };
    }, [project, onClose]);

    if (!renderedProject) return null;

    const currentLang = i18n.language;
    const projectTitle = getProjectTitle(renderedProject, currentLang);
    const projectDesc =
        renderedProject[`desc_${currentLang}`] ||
        renderedProject.desc_en ||
        (renderedProject.desc?.startsWith("projectCard") ? "" : renderedProject.desc);
    const langFeatures = renderedProject[`features_${currentLang}`];
    const projectFeatures = Array.isArray(langFeatures) && langFeatures.length > 0
        ? langFeatures.filter(Boolean)
        : (Array.isArray(renderedProject.features_en) ? renderedProject.features_en.filter(Boolean) : []);

    const hasPortrait = Boolean(portraitMap[0]);

    const gridColsClass =
        images.length === 1
            ? (hasPortrait ? "sm:grid-cols-1 max-w-[220px] mx-auto" : "sm:grid-cols-1")
            : images.length === 2
                ? (hasPortrait ? "sm:grid-cols-2 max-w-md mx-auto" : "sm:grid-cols-2")
                : (hasPortrait ? "sm:grid-cols-3" : "sm:grid-cols-2 lg:grid-cols-3");

    const mobileGalleryClass =
        images.length > 3
            ? "grid-flow-col grid-rows-3 auto-cols-[82%] overflow-x-auto overflow-y-hidden touch-pan-x snap-x snap-mandatory scrollbar-none py-1 -my-1"
            : "grid-cols-1";

    return (
        <div
            className={`fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-6 transition-opacity duration-250 ease-out ${
                isVisible ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
            }`}
        >
            <div
                onClick={onClose}
                className={`fixed inset-0 bg-black/80 backdrop-blur-md transition-opacity duration-250 ease-out ${
                    isVisible ? "opacity-100" : "opacity-0"
                }`}
            />

            <div
                className={`relative z-10 w-full ${hasPortrait ? "max-w-3xl" : "max-w-5xl"} max-h-[88vh] overflow-y-auto custom-scrollbar bg-stone-950 border border-white/10 rounded-3xl shadow-2xl flex flex-col transition-all duration-250 ease-out ${
                    isVisible ? "opacity-100 scale-100 translate-y-0" : "opacity-0 scale-95 translate-y-3"
                }`}
            >
                {/* Header */}
                <div className="sticky top-0 z-20 flex items-start sm:items-center justify-between gap-3 px-5 sm:px-6 py-4 bg-stone-950/90 backdrop-blur-xl border-b border-white/10">
                    <div className="flex flex-wrap items-center gap-2 min-w-0 flex-1">
                        <h3 className="text-lg sm:text-xl font-medium text-white break-words">{projectTitle}</h3>
                        {getProjectCategories(renderedProject).map((cat) => (
                            <span
                                key={cat}
                                className="px-2.5 py-0.5 rounded-lg bg-white/5 border border-white/10 text-sm text-stone-300 shrink-0 whitespace-nowrap"
                            >
                                {cat}
                            </span>
                        ))}
                        {images.length > 1 && (
                            <span className="text-sm text-stone-500 font-medium whitespace-nowrap">
                                {images.length} photos
                            </span>
                        )}
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                        {renderedProject?.id && (
                            <AdminQuickEditButton
                                to={`/0/admin?editProject=${encodeURIComponent(renderedProject.id)}`}
                                onBeforeNavigate={onClose}
                                ariaLabel="Edit project in admin"
                            />
                        )}
                        <button
                            type="button"
                            onClick={onClose}
                            className="w-9 h-9 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center text-stone-400 hover:text-white transition-colors cursor-pointer"
                            aria-label="Close modal"
                        >
                            <Icon icon="lucide:x" width="20" />
                        </button>
                    </div>
                </div>

                {/* Responsive Gallery Grid */}
                <div className="p-4 sm:p-6 space-y-5">
                    {images.length > 0 && (
                        <div
                            className={`grid gap-3 ${mobileGalleryClass} sm:grid-flow-row sm:grid-rows-none sm:auto-cols-auto sm:overflow-visible sm:pb-0 ${gridColsClass}`}
                        >
                            {images.map((src, idx) => {
                                const isItemPortrait = Boolean(portraitMap[idx]);
                                return (
                                    <div
                                        key={idx}
                                        className={`snap-start relative w-full bg-stone-900/50 border border-white/10 rounded-2xl overflow-hidden ${
                                            isItemPortrait ? "h-64 sm:h-72 p-2" : "aspect-video"
                                        }`}
                                    >
                                        <ProtectedImage
                                            src={src}
                                            alt={`${projectTitle} screenshot ${idx + 1}`}
                                            autoFit
                                            onOrientationChange={(portrait) =>
                                                setPortraitMap((prev) =>
                                                    prev[idx] === portrait ? prev : { ...prev, [idx]: portrait }
                                                )
                                            }
                                            wrapperClassName="w-full h-full flex items-center justify-center"
                                            className={isItemPortrait ? "max-w-full max-h-full w-auto h-full object-contain" : "w-full h-full"}
                                        />
                                    </div>
                                );
                            })}
                        </div>
                    )}

                    {/* Description & Techs + Links */}
                    <div className={`${images.length > 0 ? "pt-5 sm:pt-6" : ""} space-y-4`}>
                        {projectDesc && (
                            <p className="text-stone-300 text-sm sm:text-base leading-relaxed">
                                {projectDesc}
                            </p>
                        )}

                        {projectFeatures.length > 0 && (
                            <div className="space-y-2 pt-1">
                                <h4 className="text-sm text-stone-300 font-semibold">
                                    {t("projectModal.keyFeatures")}
                                </h4>
                                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5">
                                    {projectFeatures.map((feature, idx) => (
                                        <li key={idx} className="flex items-start gap-2 text-sm text-stone-300">
                                            <Icon icon="solar:check-circle-bold" width="16" className="text-additional shrink-0 mt-0.5" />
                                            <span>{feature}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}

                        <ProjectFeedbackList project={renderedProject} />

                        <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-white/5">
                            <div className="flex flex-wrap items-center gap-2">
                                {(renderedProject.techs || []).map((tech, idx) => (
                                    <span
                                        key={idx}
                                        className="w-9 h-9 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center"
                                    >
                                        <TechLogo icon={tech.icon} variant="dark" className="w-5 h-5" />
                                    </span>
                                ))}
                            </div>

                            <div className="flex items-center gap-2.5">
                                {renderedProject.liveUrl && (
                                    <a
                                        href={renderedProject.liveUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="relative overflow-hidden group/btn px-4 py-2.5 rounded-xl bg-additional text-stone-950 text-sm font-medium flex items-center gap-2 hover:opacity-95 transition-opacity"
                                    >
                                        <span className="pointer-events-none absolute inset-0 animate-shiny-sweep md:animate-none md:-translate-x-full md:group-hover/btn:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-white/35 to-transparent -skew-x-12" />
                                        <span className="relative z-10">Live Preview</span>
                                        <Icon icon="solar:arrow-right-up-linear" width="16" className="relative z-10" />
                                    </a>
                                )}
                                {renderedProject.link && (
                                    <a
                                        href={renderedProject.link}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="relative overflow-hidden group/btn px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white text-sm font-medium flex items-center gap-2 transition-colors"
                                    >
                                        <span className="pointer-events-none absolute inset-0 -translate-x-full group-hover/btn:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-white/15 to-transparent -skew-x-12" />
                                        <span className="relative z-10">{!renderedProject.liveUrl && renderedProject.is_published ? "View Project" : "Source Code"}</span>
                                        <Icon icon={!renderedProject.liveUrl && renderedProject.is_published ? "solar:arrow-right-up-linear" : "mdi:github"} width="18" className="relative z-10" />
                                    </a>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProjectGalleryModal;
