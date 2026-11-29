import { useState, useCallback, useMemo } from 'react';
import { db } from '../../utils/firebase';
import { collection, addDoc, getDocs, doc, query, orderBy, updateDoc } from "firebase/firestore";
import { uploadToCloudinary } from '../../utils/cloudinaryUpload';
import { getProjectCategories, normalizeProjectCategories } from '../../utils/projectCategories';
import { syncMissingTechStacksToFirestore } from '../../utils/techStackSync';
import { getTodayDateInput, sortProjectsByDate, toDateInputValue } from '../../utils/projectDates';

export const useAdminProjects = (showNotify) => {
    const [projects, setProjects] = useState([]);
    const [uploading, setUploading] = useState(false);
    const [formData, setFormData] = useState({
        name: "",
        name_en: "",
        name_id: "",
        desc_en: "",
        desc_id: "",
        features_en: [],
        features_id: [],
        link: "",
        liveUrl: "",
        projectDate: getTodayDateInput(),
        dateSynced: false,
        dateSyncedLink: "",
        dateSyncedDate: "",
        category: "Web",
        categories: ["Web"],
        is_published: true,
        styleName: "Frost White",
        screenshots: [],
        colors: {
            titleColor: "text-primary",
            bgColor: "from-white to-slate-200",
            btnColor: "bg-secondary/10",
            iconsBgColor: "bg-white/20",
            overlayColor: "from-slate-200 to-slate-200/0",
            customBgFrom: "#ffffff",
            customBgTo: "#e2e8f0",
            customTitleHex: "#1c1917",
        },
        techs: []
    });
    const [imageFile, setImageFile] = useState(null);
    const [extraImageFiles, setExtraImageFiles] = useState([]);
    const [techInput, setTechInput] = useState("");
    const [techColor, setTechColor] = useState("#61DAFB");

    const fetchProjects = useCallback(async () => {
        try {
            const q = query(collection(db, "projects"), orderBy("createdAt", "desc"));
            const querySnapshot = await getDocs(q);
            const projectsData = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            setProjects(sortProjectsByDate(projectsData, "desc"));
        } catch (error) {
            console.error("Error fetching projects:", error);
            showNotify("Failed to fetch projects database", "error");
        }
    }, [showNotify]);

    const resetForm = useCallback(() => {
        setFormData({
            name: "", name_en: "", name_id: "", desc_en: "", desc_id: "", features_en: [], features_id: [], link: "", liveUrl: "", projectDate: getTodayDateInput(), dateSynced: false, dateSyncedLink: "", dateSyncedDate: "", 
            category: "Web", is_published: true, styleName: "Frost White", screenshots: [],
            colors: { 
                titleColor: "text-primary", bgColor: "from-white to-slate-200", 
                btnColor: "bg-secondary/10", iconsBgColor: "bg-white/20", 
                overlayColor: "from-slate-200 to-slate-200/0",
                customBgFrom: "#ffffff", customBgTo: "#e2e8f0", customTitleHex: "#1c1917"
            },
            techs: []
        });
        setImageFile(null);
        setExtraImageFiles([]);
    }, []);

    const handleInputChange = useCallback((e) => {
        const { name, value, type, checked } = e.target;
        if (name === "reset_form") {
            resetForm();
            return;
        }
        if (name === "colors_preset") {
            setFormData(prev => ({ ...prev, colors: value }));
        } else if (name.includes("colors.")) {
            const colorField = name.split(".")[1];
            setFormData(prev => ({
                ...prev,
                colors: { ...prev.colors, [colorField]: value }
            }));
        } else {
            setFormData(prev => ({ ...prev, [name]: type === "checkbox" ? checked : value }));
        }
    }, [resetForm]);

    const handleAddTech = useCallback((icon, color) => {
        if (icon) {
            setFormData(prev => ({ 
                ...prev, 
                techs: [...prev.techs, { icon, color }] 
            }));
            setTechInput(""); // Reset after add
        }
    }, []);

    const removeTech = useCallback((index) => {
        setFormData(prev => ({ ...prev, techs: prev.techs.filter((_, i) => i !== index) }));
    }, []);

    const addExtraImages = useCallback((files) => {
        const list = Array.from(files || []).filter(f => f.type?.startsWith("image/"));
        if (list.length > 0) setExtraImageFiles(prev => [...prev, ...list]);
    }, []);

    const removeNewScreenshot = useCallback((index) => {
        setExtraImageFiles(prev => prev.filter((_, i) => i !== index));
    }, []);

    const removeExistingScreenshot = useCallback((index) => {
        setFormData(prev => ({
            ...prev,
            screenshots: (prev.screenshots || []).filter((_, i) => i !== index)
        }));
    }, []);

    const uploadImage = async (file) => {
        const data = await uploadToCloudinary(file, {
            uploadPreset: import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET,
            resourceType: "image",
        });
        return data.secure_url;
    };

    const handleSubmit = async (e, projects) => {
        e.preventDefault();
        
        const finalNameEn = (formData.name_en || formData.name || "").trim() || (formData.name_id || "").trim();
        const finalNameId = (formData.name_id || "").trim() || finalNameEn;

        if (!finalNameEn) {
            showNotify("Project Name is required", "error");
            return false;
        }

        const normalizedName = finalNameEn.toLowerCase();
        const duplicate = projects.find(
            p => (p.name_en || p.name || "").trim().toLowerCase() === normalizedName && p.id !== formData.id
        );
        if (duplicate) {
            showNotify(`Project name "${finalNameEn}" already exists!`, "error");
            return false;
        }

        // Bilingual Sync
        const finalDescEn = formData.desc_en?.trim() || formData.desc_id?.trim();
        const finalDescId = formData.desc_id?.trim() || formData.desc_en?.trim();
        const cleanFeatures = (list) => (Array.isArray(list) ? list.map((s) => String(s || "").trim()).filter(Boolean) : []);
        const finalFeaturesEn = cleanFeatures(formData.features_en);
        const finalFeaturesId = cleanFeatures(formData.features_id);

        if (!finalDescEn) {
            showNotify("Description is required", "error");
            return false;
        }

        setUploading(true);
        try {
            let imageUrl = formData.preview || "";
            if (imageFile) {
                imageUrl = await uploadImage(imageFile);
            }

            const uploadedExtras = extraImageFiles.length > 0
                ? await Promise.all(extraImageFiles.map(uploadImage))
                : [];
            const finalScreenshots = [...(formData.screenshots || []), ...uploadedExtras];

            const normalizedCategories = normalizeProjectCategories(getProjectCategories(formData));
            if (normalizedCategories.length === 0) {
                showNotify("Add at least 1 project category", "error");
                setUploading(false);
                return false;
            }

            const projectToSave = {
                ...formData,
                name: finalNameEn,
                name_en: finalNameEn,
                name_id: finalNameId,
                link: formData.link?.trim() || "",
                liveUrl: formData.liveUrl?.trim() || "",
                projectDate: toDateInputValue(formData.projectDate) || toDateInputValue(formData.createdAt) || getTodayDateInput(),
                desc_en: finalDescEn,
                desc_id: finalDescId,
                features_en: finalFeaturesEn,
                features_id: finalFeaturesId,
                categories: normalizedCategories,
                category: normalizedCategories[0] || String(formData.category || "").trim(),
                preview: imageUrl,
                screenshots: finalScreenshots,
                updatedAt: new Date().toISOString()
            };

            if (formData.id) {
                const { id, ...dataToUpdate } = projectToSave;
                await updateDoc(doc(db, "projects", id), dataToUpdate);
            } else {
                await addDoc(collection(db, "projects"), {
                    ...projectToSave,
                    createdAt: new Date().toISOString()
                });
            }

            let syncResult = { addedCount: 0, addedNames: [] };
            try {
                syncResult = await syncMissingTechStacksToFirestore(projectToSave.techs);
            } catch (syncErr) {
                console.error("Auto-sync tech stack failed:", syncErr);
            }

            const baseMsg = formData.id ? "Project successfully updated!" : "Project successfully added!";
            if (syncResult.addedCount > 0) {
                showNotify(`${baseMsg} (+${syncResult.addedCount} tech stack: ${syncResult.addedNames.join(", ")})`);
            } else {
                showNotify(baseMsg);
            }

            resetForm();
            fetchProjects();
            return true;
        } catch (error) {
            console.error("Submit Error:", error);
            showNotify(error.message, "error");
            return false;
        } finally {
            setUploading(false);
        }
    };

    const toggleVisibility = useCallback(async (project) => {
        if (!project?.id) return;
        const nextStatus = !project.is_published;
        setProjects(prev => prev.map(p => (p.id === project.id ? { ...p, is_published: nextStatus } : p)));
        try {
            await updateDoc(doc(db, "projects", project.id), {
                is_published: nextStatus,
                updatedAt: new Date().toISOString(),
            });
            showNotify(nextStatus ? `"${project.name}" is now visible` : `"${project.name}" hidden (Draft)`);
        } catch (error) {
            console.error("Visibility toggle error:", error);
            setProjects(prev => prev.map(p => (p.id === project.id ? { ...p, is_published: !nextStatus } : p)));
            showNotify("Failed to update project visibility", "error");
        }
    }, [showNotify]);

    const suggestions = useMemo(() => ({
        icons: Array.from(new Set(projects.flatMap(p => p.techs?.map(t => t.icon) || []))),
        categories: Array.from(new Set(projects.flatMap(p => getProjectCategories(p)))),
        colorPresets: Array.from(new Map(projects.map(p => [JSON.stringify(p.colors), p.colors])).values())
    }), [projects]);

    return {
        projects,
        setProjects,
        formData,
        setFormData,
        imageFile,
        setImageFile,
        extraImageFiles,
        setExtraImageFiles,
        addExtraImages,
        removeNewScreenshot,
        removeExistingScreenshot,
        uploading,
        fetchProjects,
        handleInputChange,
        handleSubmit,
        toggleVisibility,
        handleAddTech,
        removeTech,
        resetForm,
        suggestions,
        techInput,
        setTechInput,
        techColor,
        setTechColor
    };
};
