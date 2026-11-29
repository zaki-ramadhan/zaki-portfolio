/* eslint-disable react/prop-types */
import { Icon } from "@iconify-icon/react";
import { useTranslation } from "react-i18next";
import { handleSpotlightMove } from "../../utils/spotlight";
import TechLogo from "../TechLogo";
import ProjectPreviewStage from "../ui/ProjectPreviewStage";
import { getProjectTitle } from "../../utils/strings";
import { formatProjectDate } from "../../utils/projectDates";
import LastUpdatedBadge from "./ui/LastUpdatedBadge";

const ProjectListItem = ({ project, isLastUpdated = false, onDelete, onEdit, onToggleVisibility }) => {
    const { i18n } = useTranslation();
    const currentLang = i18n.language;
    const projectTitle = getProjectTitle(project, currentLang);
    const projectDesc = project[`desc_${currentLang}`] || project.desc_en || (project.desc?.startsWith('projectCard') ? '' : project.desc);

    return (
        <div
            onMouseMove={handleSpotlightMove}
            className={`p-4 rounded-3xl group relative overflow-hidden transition-all border cursor-pointer ${
                isLastUpdated
                    ? "bg-stone-900/60 border-additional/35 hover:border-additional/55"
                    : "bg-stone-900/40 border-white/5 hover:bg-stone-900/60 hover:border-white/10"
            }`}
            onClick={() => onEdit(project)}
        >
            <div
                className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                style={{
                    background: "radial-gradient(280px circle at var(--spot-x, 50%) var(--spot-y, 50%), rgba(196, 177, 172, 0.10), transparent 75%)",
                }}
            />

            <div className={`absolute left-0 top-1/4 bottom-1/4 w-1 bg-gradient-to-b ${project.colors?.bgColor || 'from-stone-700 to-stone-900'} opacity-40 group-hover:opacity-100 transition-all duration-500 rounded-r-full shadow-[0_0_10px_rgba(0,0,0,0.5)]`} />

            <div className="mb-4 pl-2 min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
                    <h3 className="font-medium text-lg transition-colors truncate text-white">
                        {projectTitle}
                    </h3>
                    {isLastUpdated && <LastUpdatedBadge className="ml-auto" />}
                </div>
                <p className="text-stone-500 text-sm font-medium line-clamp-1">{projectDesc}</p>
            </div>
            <div className="relative aspect-video rounded-2xl overflow-hidden mb-3 border border-white/5 bg-stone-950 p-2 pb-0">
                <ProjectPreviewStage
                    preview={project.preview}
                    screenshots={project.screenshots || []}
                    alt={projectTitle}
                    shadowHex={project.colors?.customBgFrom}
                    animateEntrance={false}
                    className="w-full h-full"
                    imageClassName="opacity-80 group-hover:opacity-100 transition-opacity duration-500"
                />
            </div>

            <div className="grid grid-cols-7 gap-1.5 mb-3 min-h-[32px]">
                {project.techs?.length > 0 ? (
                    project.techs.slice(0, 7).map((tech, idx) => (
                        <span
                            key={idx}
                            className="w-full aspect-square rounded-xl bg-stone-950/70 border border-white/10 flex items-center justify-center p-2"
                        >
                            <TechLogo icon={tech.icon} variant="dark" className="w-full h-full" />
                        </span>
                    ))
                ) : (
                    <span className="col-span-7 flex items-center text-sm text-stone-500 font-medium">No tech stack</span>
                )}
            </div>
            <div className="relative z-10 flex justify-between items-center text-sm">
                <span className="text-stone-400">
                    {formatProjectDate(project.projectDate || project.createdAt) || 'N/A'}
                </span>
                <div className="flex items-center gap-1.5">
                    <button
                        type="button"
                        onMouseDown={(e) => e.stopPropagation()}
                        onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            onToggleVisibility?.(project);
                        }}
                        title={project.is_published ? "Visible to public (click to hide)" : "Hidden / Draft (click to publish)"}
                        aria-label={project.is_published ? "Hide project" : "Publish project"}
                        className={`w-9 h-9 flex items-center justify-center rounded-xl border active:scale-95 transition-all cursor-pointer ${
                            project.is_published
                                ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20 hover:bg-emerald-500/20"
                                : "bg-stone-950/50 text-stone-400 border-white/5 hover:text-white"
                        }`}
                    >
                        <Icon icon={project.is_published ? "solar:eye-bold" : "solar:eye-closed-bold"} width="18" className="pointer-events-none" />
                    </button>
                    <button
                        type="button"
                        onMouseDown={(e) => e.stopPropagation()}
                        onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            onDelete(project.id);
                        }}
                        aria-label="Delete project"
                        className="w-9 h-9 rounded-xl bg-stone-800 text-stone-400 hover:bg-red-500 hover:text-white transition-all flex items-center justify-center shadow-xl active:scale-90 cursor-pointer"
                    >
                        <Icon icon="solar:trash-bin-minimalistic-bold" width="16" className="pointer-events-none" />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ProjectListItem;
