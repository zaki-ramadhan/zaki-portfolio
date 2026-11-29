/* eslint-disable react/prop-types */
import { useState, useEffect, useRef } from "react";
import { Icon } from "@iconify-icon/react";
import { useTranslation } from "react-i18next";

// Sub-components
import ContentTab from "./project/ContentTab";
import MediaTab from "./project/MediaTab";
import DesignTab from "./project/DesignTab";
import TestimonialsTab from "./project/TestimonialsTab";
import AdminFormSubmit from "./ui/AdminFormSubmit";
import { handleEnterNavigation } from "../../utils/formKeyboard";

const ProjectForm = ({ 
    isDrawerOpen = false,
    formData,
    onInputChange,
    handleSubmit,
    uploading,
    techInput,
    setTechInput,
    techColor,
    setTechColor,
    handleAddTech,
    removeTech,
    setImageFile,
    imageFile,
    extraImageFiles = [],
    addExtraImages,
    removeNewScreenshot,
    removeExistingScreenshot,
    suggestions,
    errors = {},
    showNotify,
}) => {
    const { t } = useTranslation();
    const fileInputRef = useRef(null);
    const [previewUrl, setPreviewUrl] = useState(null);
    const [extraPreviewUrls, setExtraPreviewUrls] = useState([]);
    const [formLang, setFormLang] = useState("en");
    const [activeTab, setActiveTab] = useState("content");

    useEffect(() => {
        if (!isDrawerOpen) return;
        setFormLang("en");
        setActiveTab("content");
    }, [isDrawerOpen, formData.id]);

    // Handle Image Preview
    useEffect(() => {
        if (!imageFile) { setPreviewUrl(null); return; }
        const url = URL.createObjectURL(imageFile);
        setPreviewUrl(url);
        return () => URL.revokeObjectURL(url);
    }, [imageFile]);

    // Handle Additional Screenshots Preview
    useEffect(() => {
        if (!extraImageFiles || extraImageFiles.length === 0) {
            setExtraPreviewUrls([]);
            return;
        }
        const urls = extraImageFiles.map((file) => URL.createObjectURL(file));
        setExtraPreviewUrls(urls);
        return () => urls.forEach((url) => URL.revokeObjectURL(url));
    }, [extraImageFiles]);

    // Simple URL Validation
    const isUrl = (string) => {
        try {
            new URL(string);
            return true;
        } catch {
            return false;
        }
    };

    const localHandleChange = (e) => {
        const { name, value } = e.target;
        if (name === "colors_preset") {
            onInputChange({ target: { name: 'colors_preset', value } });
        } else {
            onInputChange(e);
        }
    };

    return (
        <form onSubmit={handleSubmit} onKeyDown={handleEnterNavigation} className="w-full min-w-0 max-w-full min-h-full flex flex-col">
            {/* Tabs */}
            <div className="px-6 py-4 border-b border-white/5 bg-stone-900/30">
                <div className="flex p-1 bg-black/40 rounded-2xl w-full gap-0.5">
                    {[
                        { id: 'content', icon: 'solar:document-text-bold', label: t("admin.projects.tabs.content") },
                        { id: 'media', icon: 'solar:gallery-wide-bold', label: t("admin.projects.tabs.media") },
                        { id: 'design', icon: 'solar:palette-bold', label: t("admin.projects.tabs.design") },
                        ...(formData.id ? [{ id: 'testimonials', icon: 'solar:chat-square-like-bold', label: t("admin.projects.tabs.reviews") }] : [])
                    ].map(tab => (
                        <button
                            key={tab.id}
                            type="button"
                            onClick={() => setActiveTab(tab.id)}
                            className={`relative flex-1 flex items-center justify-center gap-1.5 py-3 rounded-xl text-xs sm:text-sm font-medium transition-all duration-300 ${
                                activeTab === tab.id 
                                ? 'bg-stone-800 text-white shadow-lg ring-1 ring-white/10' 
                                : 'text-stone-500 hover:text-stone-300'
                            }`}
                        >
                            <Icon icon={tab.icon} width="16" />
                            <span className="hidden sm:inline">{tab.label}</span>
                            {tab.id === 'testimonials' && formData.testimonialCount > 0 && (
                                <span className="absolute top-1 right-1 min-w-[16px] h-4 px-1 rounded-lg bg-additional text-stone-900 text-xs font-medium flex items-center justify-center">{formData.testimonialCount}</span>
                            )}
                        </button>
                    ))}
                </div>
            </div>

            {/* Form Content Area */}
            <div className="p-6 flex-1 overflow-y-auto scrollbar-none space-y-6">
                {activeTab === 'content' && (
                    <ContentTab 
                        formData={formData}
                        formLang={formLang}
                        setFormLang={setFormLang}
                        localHandleChange={localHandleChange}
                        errors={errors}
                        isUrl={isUrl}
                        suggestions={suggestions}
                        onInputChange={onInputChange}
                        showNotify={showNotify}
                    />
                )}

                {activeTab === 'media' && (
                    <MediaTab 
                        errors={errors}
                        fileInputRef={fileInputRef}
                        setImageFile={setImageFile}
                        previewUrl={previewUrl}
                        formData={formData}
                        imageFile={imageFile}
                        extraImageFiles={extraImageFiles}
                        extraPreviewUrls={extraPreviewUrls}
                        addExtraImages={addExtraImages}
                        removeNewScreenshot={removeNewScreenshot}
                        removeExistingScreenshot={removeExistingScreenshot}
                    />
                )}

                {activeTab === 'design' && (
                    <DesignTab 
                        formData={formData}
                        previewUrl={previewUrl}
                        extraPreviewUrls={extraPreviewUrls}
                        onInputChange={onInputChange}
                        localHandleChange={localHandleChange}
                        suggestions={suggestions}
                        techInput={techInput}
                        setTechInput={setTechInput}
                        techColor={techColor}
                        setTechColor={setTechColor}
                        handleAddTech={handleAddTech}
                        removeTech={removeTech}
                        errors={errors}
                    />
                )}

                {activeTab === 'testimonials' && (
                    <TestimonialsTab projectId={formData.id} showNotify={showNotify} />
                )}
            </div>

            <AdminFormSubmit uploading={uploading} label={formData.id ? t("admin.projects.updateBtn") : t("admin.projects.createBtn")} />
        </form>
    );
};

export default ProjectForm;
