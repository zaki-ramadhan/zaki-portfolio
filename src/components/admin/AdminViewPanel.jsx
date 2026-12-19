/* eslint-disable react/prop-types */
import { lazy, Suspense } from "react";
import { useTranslation } from "react-i18next";
import AdminDrawer from "./ui/AdminDrawer";

const ProjectForm = lazy(() => import("./ProjectForm"));
const ProjectList = lazy(() => import("./ProjectList"));
const MessageList = lazy(() => import("./MessageList"));
const CertificateForm = lazy(() => import("./CertificateForm"));
const CertificateList = lazy(() => import("./CertificateList"));
const TechStackForm = lazy(() => import("./TechStackForm"));
const TechStackList = lazy(() => import("./TechStackList"));
const ExperienceForm = lazy(() => import("./ExperienceForm"));
const ExperienceList = lazy(() => import("./ExperienceList"));
const PromoManager = lazy(() => import("./PromoManager"));

const AdminViewFallback = () => (
    <div className="flex justify-center py-20">
        <div className="w-8 h-8 border-4 border-additional/25 border-t-additional rounded-full animate-spin" />
    </div>
);

const AdminViewContent = ({
    activeView,
    isDrawerOpen,
    setIsDrawerOpen,
    openAddDrawer,
    handleDelete,
    handleEdit,
    handleCertEdit,
    proj,
    cert,
    tech,
    exp,
    promo,
    msg,
    showNotify,
}) => {
    const { t } = useTranslation();

    if (activeView === "projects") {
        return (
            <div className="animate-in fade-in slide-in-from-bottom duration-500 w-full max-w-full min-w-0">
                <ProjectList
                    projects={proj.projects}
                    totalData={proj.projects.length}
                    onDelete={(id) => handleDelete(id, "project")}
                    onEdit={handleEdit}
                    onToggleVisibility={proj.toggleVisibility}
                    onAddNew={() => openAddDrawer("projects")}
                />
                <AdminDrawer isOpen={isDrawerOpen} onClose={() => setIsDrawerOpen(false)} title={proj.formData.id ? t("admin.projects.editDrawer") : t("admin.projects.addDrawer")}>
                    <ProjectForm
                        isDrawerOpen={isDrawerOpen}
                        formData={proj.formData}
                        onInputChange={proj.handleInputChange}
                        handleSubmit={async (e) => {
                            const ok = await proj.handleSubmit(e, proj.projects);
                            if (ok !== false) setIsDrawerOpen(false);
                        }}
                        uploading={proj.uploading}
                        handleAddTech={proj.handleAddTech}
                        removeTech={proj.removeTech}
                        setImageFile={proj.setImageFile}
                        imageFile={proj.imageFile}
                        galleryItems={proj.galleryItems}
                        addExtraImages={proj.addExtraImages}
                        removeGalleryItem={proj.removeGalleryItem}
                        reorderGalleryItems={proj.reorderGalleryItems}
                        suggestions={proj.suggestions}
                        techInput={proj.techInput}
                        setTechInput={proj.setTechInput}
                        techColor={proj.techColor}
                        setTechColor={proj.setTechColor}
                        showNotify={showNotify}
                    />
                </AdminDrawer>
            </div>
        );
    }

    if (activeView === "certificates") {
        return (
            <div className="animate-in fade-in slide-in-from-bottom duration-500 w-full max-w-full min-w-0">
                <CertificateList
                    certificates={cert.certificates}
                    fetching={cert.fetching}
                    totalData={cert.certificates.length}
                    onDelete={(id) => handleDelete(id, "certificate")}
                    onEdit={handleCertEdit}
                    onAddNew={() => openAddDrawer("certificates")}
                />
                <AdminDrawer isOpen={isDrawerOpen} onClose={() => setIsDrawerOpen(false)} title={cert.formData.id ? t("admin.certificates.editDrawer") : t("admin.certificates.addDrawer")}>
                    <CertificateForm
                        formData={cert.formData}
                        onInputChange={cert.handleInputChange}
                        handleSubmit={async (e) => {
                            await cert.handleSubmit(e);
                            setIsDrawerOpen(false);
                        }}
                        uploading={cert.uploading}
                        handleAddTech={cert.handleAddSkill}
                        removeTech={cert.removeSkill}
                        setCertificateFile={cert.setFile}
                        certificateFile={cert.file}
                        suggestions={proj.suggestions}
                        certSuggestions={cert.suggestions}
                        techInput={cert.techInput}
                        setTechInput={cert.setTechInput}
                        techColor={cert.techColor}
                        setTechColor={cert.setTechColor}
                    />
                </AdminDrawer>
            </div>
        );
    }

    if (activeView === "tech_stack") {
        return (
            <div className="animate-in fade-in slide-in-from-bottom duration-500 w-full max-w-full min-w-0">
                <TechStackList
                    techStacks={tech.techStacks}
                    onEdit={(item) => { tech.setFormData(item); setIsDrawerOpen(true); }}
                    onDelete={(id) => handleDelete(id, "tech_stack")}
                    onCleanDuplicates={tech.cleanDuplicates}
                    onSyncFromProjects={tech.syncFromProjects}
                    onAiOrganize={tech.aiOrganizeTechStacks}
                    syncing={tech.uploading}
                    organizing={tech.organizing}
                    isProjectsSynced={tech.isProjectsSynced}
                />
                <AdminDrawer isOpen={isDrawerOpen} onClose={() => setIsDrawerOpen(false)} title={tech.formData.id ? t("admin.techStack.editDrawer") : t("admin.techStack.addDrawer")}>
                    <TechStackForm
                        formData={tech.formData}
                        onInputChange={tech.handleInputChange}
                        handleSubmit={async (e) => {
                            const ok = await tech.handleSubmit(e);
                            if (ok !== false) setIsDrawerOpen(false);
                        }}
                        uploading={tech.uploading}
                        setFormData={tech.setFormData}
                        techStacks={tech.techStacks}
                        showNotify={showNotify}
                    />
                </AdminDrawer>
            </div>
        );
    }

    if (activeView === "experiences") {
        return (
            <div className="animate-in fade-in slide-in-from-bottom duration-500 w-full max-w-full min-w-0">
                <ExperienceList
                    experiences={exp.experiences}
                    fetching={exp.fetching}
                    onEdit={(item) => { exp.setFormData(item); setIsDrawerOpen(true); }}
                    onDelete={(id) => handleDelete(id, "experience")}
                    onAddNew={() => openAddDrawer("experiences")}
                    showNotify={showNotify}
                />
                <AdminDrawer isOpen={isDrawerOpen} onClose={() => setIsDrawerOpen(false)} title={exp.formData.id ? t("admin.experiences.editDrawer") : t("admin.experiences.addDrawer")}>
                    <ExperienceForm
                        isDrawerOpen={isDrawerOpen}
                        formData={exp.formData}
                        onInputChange={exp.handleInputChange}
                        setFormData={exp.setFormData}
                        handleSubmit={async (e) => {
                            const ok = await exp.handleSubmit(e);
                            if (ok !== false) setIsDrawerOpen(false);
                        }}
                        uploading={exp.uploading}
                        showNotify={showNotify}
                        existingExperiences={exp.experiences}
                        certificates={cert.certificates}
                    />
                </AdminDrawer>
            </div>
        );
    }

    if (activeView === "promo") {
        return <PromoManager promo={promo} showNotify={showNotify} />;
    }

    return (
        <div className="w-full max-w-full min-w-0 animate-in fade-in slide-in-from-bottom duration-500">
            <MessageList messages={msg.messages} onDelete={(id) => handleDelete(id, "message")} fetching={msg.fetching} />
        </div>
    );
};

const AdminViewPanel = (props) => (
    <Suspense fallback={<AdminViewFallback />}>
        <AdminViewContent {...props} />
    </Suspense>
);

export default AdminViewPanel;

