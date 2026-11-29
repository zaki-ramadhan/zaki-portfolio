/* eslint-disable react/prop-types */
import { SingleProjectCard } from "../../ProjectCard";

const ProjectDesignPreview = ({ formData, previewUrl, extraPreviewUrls = [] }) => {
    const fallbackName = formData.name_en?.trim() || formData.name_id?.trim() || formData.name?.trim() || "Project Preview";
    const previewProject = {
        ...formData,
        id: formData.id || "preview",
        name: fallbackName,
        name_en: formData.name_en?.trim() || fallbackName,
        name_id: formData.name_id?.trim() || fallbackName,
        desc_en: formData.desc_en?.trim() || formData.desc_id?.trim() || "Live preview of how this card looks on your landing page.",
        preview: previewUrl || formData.preview || "",
        colors: {
            titleColor: "text-white",
            bgColor: "from-stone-900 to-black",
            btnColor: "bg-secondary/20",
            iconsBgColor: "bg-white/5",
            ...(formData.colors || {}),
        },
        techs: formData.techs || [],
        screenshots: [...(formData.screenshots || []), ...extraPreviewUrls],
    };

    return (
        <div className="space-y-2">
            <label className="block text-sm text-stone-400 font-medium ml-1">Live Card Preview</label>
            <div className="pointer-events-none select-none">
                <SingleProjectCard project={previewProject} is_image={false} />
            </div>
        </div>
    );
};

export default ProjectDesignPreview;
