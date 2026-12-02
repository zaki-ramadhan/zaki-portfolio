/* eslint-disable react/prop-types */
import { Icon } from "@iconify-icon/react";
import ProjectSkeleton from "./ProjectSkeleton";
import AnimatedContent from "./animations/AnimatedContent";
import SingleProjectCard from "./SingleProjectCard";
import { useIsMobile } from "../hooks/useIsMobile";

export { SingleProjectCard };

const ProjectCard = ({ is_image, className, projects = [], isLoading = false, onSelectProject }) => {
  const isMobile = useIsMobile();
  return (
    <>
      {isLoading && projects.length === 0 ? (
        <>
            <ProjectSkeleton />
            <ProjectSkeleton />
        </>
      ) : (
        <>
            {isLoading && (
                <div className="lg:col-span-2 flex items-center justify-center py-2 gap-2 opacity-50">
                    <div className="w-3 h-3 border-2 border-additional/30 border-t-additional rounded-full animate-spin"></div>
                    <span className="text-secondary text-sm font-Archivo">Updating...</span>
                </div>
            )}
            
            {projects.length > 0 ? (
                projects.map((project, index) => {
                    const isOrphanLast = projects.length % 2 === 1 && index === projects.length - 1;
                    return (
                    <AnimatedContent
                        key={project.id || project.name}
                        delay={(index % 4) * 0.07}
                        distance={isMobile ? 0 : 22}
                        className={`min-w-0 ${
                            isOrphanLast ? "lg:col-span-2 lg:w-[calc(50%-0.5rem)] lg:mx-auto w-full" : ""
                        }`}
                    >
                        <SingleProjectCard
                            project={project}
                            is_image={is_image}
                            className={className}
                            onSelect={onSelectProject}
                            cardDelay={(index % 4) * 0.07}
                        />
                    </AnimatedContent>
                    );
                })
            ) : (
                <div className="lg:col-span-2 py-20 flex flex-col items-center text-stone-400">
                    <Icon icon="solar:folder-error-broken" width="60" className="opacity-60" />
                    <p className="mt-4 font-Archivo">No projects found for this selection.</p>
                </div>
            )}
        </>
      )}
    </>
  );
};

export default ProjectCard;