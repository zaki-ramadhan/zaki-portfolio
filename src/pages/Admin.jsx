import { useState, useEffect, useCallback, useRef } from "react";
import { useTranslation } from "react-i18next";
import { useAuth } from "../utils/useAuth";
import { useNavigate, useSearchParams } from "react-router-dom";
import { db } from "../utils/firebase";
import { auth } from "../utils/firebaseAuth";
import { deleteDoc, doc } from "firebase/firestore";

import { useAdminProjects } from "../hooks/admin/useAdminProjects";
import { useAdminCertificates } from "../hooks/admin/useAdminCertificates";
import { useAdminMessages } from "../hooks/admin/useAdminMessages";
import { useAdminTechStack } from "../hooks/admin/useAdminTechStack";
import { useAdminExperiences } from "../hooks/admin/useAdminExperiences";
import { useAdminPromo } from "../hooks/admin/useAdminPromo";

import AdminHeader from "../components/admin/AdminHeader";
import AdminToasts from "../components/admin/ui/AdminToasts";
import { DeleteModal, LogoutModal } from "../components/admin/ui/AdminModals";
import AdminViewSwitcher from "../components/admin/ui/AdminViewSwitcher";
import AdminViewPanel from "../components/admin/AdminViewPanel";
import { getProjectCategories } from "../utils/projectCategories";
import { toDateInputValue } from "../utils/projectDates";
import { deleteCloudinaryAssets } from "../utils/cloudinaryUpload";

const COLLECTION_MAP = {
    project: "projects",
    message: "messages",
    certificate: "certificates",
    tech_stack: "tech_stack",
    experience: "experiences",
};

const VALID_VIEWS = ["projects", "certificates", "tech_stack", "experiences", "promo", "messages"];

const Admin = () => {
    const { user, loading } = useAuth();
    const navigate = useNavigate();
    const [searchParams, setSearchParams] = useSearchParams();
    const deepLinkTarget = [
        { param: "editProject", view: "projects" },
        { param: "editCertificate", view: "certificates" },
        { param: "editExperience", view: "experiences" },
    ].find(({ param }) => Boolean(searchParams.get(param)));
    const deepLinkParam = deepLinkTarget?.param || "";
    const deepLinkId = deepLinkTarget ? searchParams.get(deepLinkParam) : "";
    const handledDeepLinkRef = useRef("");
    const [activeView, setActiveView] = useState(() => {
        if (deepLinkTarget) return deepLinkTarget.view;
        try {
            const saved = localStorage.getItem("admin_active_view");
            return VALID_VIEWS.includes(saved) ? saved : "projects";
        } catch {
            return "projects";
        }
    });

    useEffect(() => {
        try {
            localStorage.setItem("admin_active_view", activeView);
        } catch {
            // Ignore storage errors
        }
    }, [activeView]);
    const [notifications, setNotifications] = useState([]);
    const [deleteConfirm, setDeleteConfirm] = useState(null);
    const [deleteType, setDeleteType] = useState("project");
    const [logoutConfirm, setLogoutConfirm] = useState(false);
    const [isDrawerOpen, setIsDrawerOpen] = useState(false);

    const showNotify = useCallback((message, type = "success") => {
        const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
        setNotifications((prev) => [{ id, message, type }, ...prev].slice(0, 4));
    }, []);

    const dismissNotify = useCallback((id) => {
        setNotifications((prev) => prev.filter((item) => item.id !== id));
    }, []);

    const proj = useAdminProjects(showNotify);
    const cert = useAdminCertificates(showNotify);
    const msg = useAdminMessages(showNotify);
    const tech = useAdminTechStack(showNotify);
    const exp = useAdminExperiences(showNotify);
    const promo = useAdminPromo(showNotify);

    useEffect(() => {
        if (!loading && !user) navigate("/login");
    }, [user, loading, navigate]);

    useEffect(() => {
        if (!user) return;
        const fetchers = {
            projects: proj.fetchProjects,
            messages: msg.fetchMessages,
            certificates: cert.fetchCertificates,
            tech_stack: tech.fetchTechStacks,
            experiences: exp.fetchExperiences,
            promo: promo.fetchPromo,
        };
        fetchers[activeView]?.();
        if (activeView === "experiences" && cert.certificates.length === 0) {
            cert.fetchCertificates();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [user, activeView]);

    const handleEdit = useCallback((project) => {
        proj.setFormData({
            ...project,
            name_en: project.name_en || project.name || "",
            name_id: project.name_id || project.name || "",
            categories: getProjectCategories(project),
            projectDate: toDateInputValue(project.projectDate || project.createdAt),
            dateSynced: Boolean(project.dateSynced),
            dateSyncedLink: project.dateSyncedLink || "",
            dateSyncedDate: project.dateSyncedDate || "",
            liveUrl: project.liveUrl || "",
            screenshots: project.screenshots || [],
            desc_en: project.desc_en || (project.desc?.includes("projectCard") ? "" : project.desc) || "",
            desc_id: project.desc_id || (project.desc?.includes("projectCard") ? "" : project.desc) || "",
        });
        proj.setInitialGalleryUrls(project.screenshots || []);
        setActiveView("projects");
        setIsDrawerOpen(true);
    }, [proj]);

    const handleCertEdit = useCallback((certificate) => {
        cert.setFormData(certificate);
        setActiveView("certificates");
        setIsDrawerOpen(true);
    }, [cert]);

    const handleExpEdit = useCallback((experience) => {
        exp.setFormData(experience);
        setActiveView("experiences");
        setIsDrawerOpen(true);
    }, [exp]);

    useEffect(() => {
        if (!user || !deepLinkParam || !deepLinkId) return;
        const handlers = {
            editProject: { items: proj.projects, onEdit: handleEdit, label: "Project" },
            editCertificate: { items: cert.certificates, onEdit: handleCertEdit, label: "Certificate" },
            editExperience: { items: exp.experiences, onEdit: handleExpEdit, label: "Experience" },
        };
        const cfg = handlers[deepLinkParam];
        if (!cfg || cfg.items.length === 0) return;

        const key = `${deepLinkParam}:${deepLinkId}`;
        if (handledDeepLinkRef.current === key) return;
        handledDeepLinkRef.current = key;

        const target = cfg.items.find((item) => item.id === deepLinkId);
        if (target) {
            cfg.onEdit(target);
        } else {
            showNotify(`${cfg.label} not found`, "error");
        }
        setSearchParams({}, { replace: true });
    }, [
        user,
        deepLinkParam,
        deepLinkId,
        proj.projects,
        cert.certificates,
        exp.experiences,
        handleEdit,
        handleCertEdit,
        handleExpEdit,
        setSearchParams,
        showNotify,
    ]);

    const openAddDrawer = (view) => {
        if (view === "projects") proj.handleInputChange({ target: { name: "reset_form", value: null } });
        if (view === "certificates") cert.handleInputChange({ target: { name: "reset_form", value: null } });
        if (view === "experiences") exp.handleInputChange({ target: { name: "reset_form", value: null } });
        setIsDrawerOpen(true);
    };

    const handleDelete = (id, type) => {
        setDeleteType(type);
        setDeleteConfirm(id);
    };

    const confirmDelete = async () => {
        const idToDelete = deleteConfirm;
        const typeToDelete = deleteType;
        setDeleteConfirm(null);

        const setters = {
            project: proj.setProjects,
            message: msg.setMessages,
            certificate: cert.setCertificates,
            tech_stack: tech.setTechStacks,
            experience: exp.setExperiences,
        };
        const fetchers = {
            project: proj.fetchProjects,
            message: msg.fetchMessages,
            certificate: cert.fetchCertificates,
            tech_stack: tech.fetchTechStacks,
            experience: exp.fetchExperiences,
        };

        const urlsToDelete = [];
        if (typeToDelete === "project") {
            const target = proj.projects.find((p) => p.id === idToDelete);
            if (target) urlsToDelete.push(target.preview, ...(target.screenshots || []));
        } else if (typeToDelete === "certificate") {
            const target = cert.certificates.find((c) => c.id === idToDelete);
            if (target?.fileUrl) urlsToDelete.push(target.fileUrl);
        }

        try {
            setters[typeToDelete]?.((prev) => prev.filter((item) => item.id !== idToDelete));
            await deleteDoc(doc(db, COLLECTION_MAP[typeToDelete] || "tech_stack", idToDelete));
            if (urlsToDelete.length > 0) {
                deleteCloudinaryAssets(urlsToDelete);
            }
            const displayType = typeToDelete === "tech_stack" ? "Tech stack" : typeToDelete.charAt(0).toUpperCase() + typeToDelete.slice(1);
            showNotify(`${displayType} deleted successfully!`);
            fetchers[typeToDelete]?.();
        } catch (error) {
            console.error("Deletion error:", error);
            showNotify("Delete failed", "error");
            fetchers[typeToDelete]?.();
        }
    };

    const { t } = useTranslation();

    if (loading) {
        return (
            <div className="min-h-screen bg-stone-950 flex flex-col items-center justify-center text-white gap-4 font-Archivo">
                <div className="w-12 h-12 border-4 border-additional/30 border-t-additional rounded-full animate-spin" />
                <p className="text-stone-400 animate-pulse">{t("admin.header.authenticating")}</p>
            </div>
        );
    }

    const views = [
        { id: "projects", icon: "solar:folder-with-files-bold", label: t("admin.tabs.projects") },
        { id: "certificates", icon: "solar:medal-star-bold", label: t("admin.tabs.certificates") },
        { id: "tech_stack", icon: "solar:code-circle-bold-duotone", label: t("admin.tabs.tech_stack") },
        { id: "experiences", icon: "solar:case-minimalistic-bold", label: t("admin.tabs.experiences") },
        { id: "promo", icon: "solar:stars-bold", label: t("admin.tabs.promo") },
        { id: "messages", icon: "solar:letter-bold", label: t("admin.tabs.messages") },
    ];

    return (
        <div className="min-h-screen bg-stone-950 text-white font-Archivo px-2.5 pb-4 md:px-8 md:pb-6 selection:bg-emerald-500/30 relative">
            <AdminToasts notifications={notifications} onDismiss={dismissNotify} />

            <div className="w-full max-w-7xl mx-auto overflow-x-clip">
                <DeleteModal isOpen={!!deleteConfirm} type={deleteType} onClose={() => setDeleteConfirm(null)} onConfirm={confirmDelete} />
                <LogoutModal isOpen={logoutConfirm} onClose={() => setLogoutConfirm(false)} onConfirm={() => { auth.signOut(); setLogoutConfirm(false); }} />
                <AdminHeader onLogout={() => setLogoutConfirm(true)} onNotify={showNotify} />

                <AdminViewSwitcher
                    views={views}
                    activeView={activeView}
                    onChange={(id) => {
                        setIsDrawerOpen(false);
                        setActiveView(id);
                    }}
                />

                <AdminViewPanel
                    activeView={activeView}
                    isDrawerOpen={isDrawerOpen}
                    setIsDrawerOpen={setIsDrawerOpen}
                    openAddDrawer={openAddDrawer}
                    handleDelete={handleDelete}
                    handleEdit={handleEdit}
                    handleCertEdit={handleCertEdit}
                    proj={proj}
                    cert={cert}
                    tech={tech}
                    exp={exp}
                    promo={promo}
                    msg={msg}
                    showNotify={showNotify}
                />
            </div>
        </div>
    );
};

export default Admin;
