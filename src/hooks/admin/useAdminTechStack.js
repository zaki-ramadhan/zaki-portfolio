import { useState, useCallback, useMemo } from 'react';
import { db } from '../../utils/firebase';
import { collection, addDoc, getDocs, doc, updateDoc, writeBatch } from "firebase/firestore";
import { findMissingTechStacks, syncMissingTechStacksToFirestore } from '../../utils/techStackSync';
import { organizeTechStacksWithAI } from '../../utils/techCategorySuggest';

export const useAdminTechStack = (showNotify) => {
    const [techStacks, setTechStacks] = useState([]);
    const [projectTechs, setProjectTechs] = useState([]);
    const [loading, setLoading] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [organizing, setOrganizing] = useState(false);
    const [formData, setFormData] = useState({
        name: "",
        icon: "",
        category: "Frontend",
        color: "rgba(196, 177, 172, 0.3)",
        searchKeys: []
    });

    const fetchTechStacks = useCallback(async () => {
        setLoading(true);
        try {
            const [techSnap, projectsSnap] = await Promise.all([
                getDocs(collection(db, "tech_stack")),
                getDocs(collection(db, "projects")),
            ]);
            const data = techSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            const allProjectTechs = projectsSnap.docs.flatMap(d => d.data().techs || []);
            setTechStacks(data.sort((a, b) => a.name.localeCompare(b.name)));
            setProjectTechs(allProjectTechs);
        } catch (error) {
            console.error("Error fetching tech stacks:", error);
            showNotify("Failed to load tech stacks", "error");
        } finally {
            setLoading(false);
        }
    }, [showNotify]);

    const isProjectsSynced = useMemo(
        () => !loading && findMissingTechStacks(projectTechs, techStacks).length === 0,
        [loading, projectTechs, techStacks]
    );

    const handleInputChange = useCallback((e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!formData.name?.trim() || !formData.icon?.trim()) {
            showNotify("Name and Icon are required", "error");
            return false;
        }

        const nameLower = formData.name.trim().toLowerCase();
        const isDuplicate = techStacks.some(tech => {
            if (formData.id && tech.id === formData.id) return false;
            return tech.name?.trim().toLowerCase() === nameLower;
        });

        if (isDuplicate) {
            showNotify(`"${formData.name.trim()}" already exists in your Tech Stack!`, "error");
            return false;
        }

        setUploading(true);
        try {
            const keysArray = Array.isArray(formData.searchKeys)
                ? formData.searchKeys
                : typeof formData.searchKeys === "string" 
                    ? formData.searchKeys.split(",").map(k => k.trim().toLowerCase()).filter(Boolean)
                    : [];

            if (keysArray.length === 0 && formData.name) {
                keysArray.push(formData.name.trim().toLowerCase());
            }

            const techToSave = {
                name: formData.name.trim(),
                icon: formData.icon.trim(),
                category: formData.category,
                color: formData.color.trim() || "rgba(196, 177, 172, 0.3)",
                searchKeys: keysArray,
                updatedAt: new Date().toISOString()
            };

            if (formData.id) {
                await updateDoc(doc(db, "tech_stack", formData.id), techToSave);
                showNotify("Tech stack updated successfully!");
            } else {
                await addDoc(collection(db, "tech_stack"), {
                    ...techToSave,
                    createdAt: new Date().toISOString()
                });
                showNotify("Tech stack added successfully!");
            }

            setFormData({
                name: "",
                icon: "",
                category: "Frontend",
                color: "rgba(196, 177, 172, 0.3)",
                searchKeys: []
            });
            fetchTechStacks();
            return true;
        } catch (error) {
            console.error("Tech stack submit error:", error);
            showNotify("Failed to save tech stack", "error");
            return false;
        } finally {
            setUploading(false);
        }
    };

    const cleanDuplicates = async () => {
        setUploading(true);
        try {
            const snap = await getDocs(collection(db, "tech_stack"));
            const data = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            
            const seen = new Set();
            const duplicateIds = [];
            
            data.forEach(tech => {
                const nameLower = tech.name?.toLowerCase().trim();
                if (seen.has(nameLower)) {
                    duplicateIds.push(tech.id);
                } else {
                    seen.add(nameLower);
                }
            });
            
            if (duplicateIds.length === 0) {
                showNotify("No duplicate tech stacks found.");
                return;
            }
            
            const batch = writeBatch(db);
            duplicateIds.forEach(id => {
                batch.delete(doc(db, "tech_stack", id));
            });
            
            await batch.commit();
            showNotify(`Successfully removed ${duplicateIds.length} duplicate entries!`);
            fetchTechStacks();
        } catch (error) {
            console.error("Error cleaning duplicates:", error);
            showNotify("Failed to clean up duplicates.", "error");
        } finally {
            setUploading(false);
        }
    };

    const syncFromProjects = async () => {
        setUploading(true);
        try {
            const [projectsSnap, techSnap] = await Promise.all([
                getDocs(collection(db, "projects")),
                getDocs(collection(db, "tech_stack")),
            ]);
            const allProjectTechs = projectsSnap.docs.flatMap((d) => d.data().techs || []);
            const currentCatalog = techSnap.docs.map((d) => ({ id: d.id, ...d.data() }));

            const { addedCount, addedNames } = await syncMissingTechStacksToFirestore(allProjectTechs, currentCatalog);
            if (addedCount === 0) {
                showNotify("All project tech stacks are already synced!");
                return;
            }
            showNotify(`Synced ${addedCount} tech stack(s): ${addedNames.join(", ")}`);
            fetchTechStacks();
        } catch (error) {
            console.error("Error syncing from projects:", error);
            showNotify("Failed to sync tech stacks from projects.", "error");
        } finally {
            setUploading(false);
        }
    };

    const aiOrganizeTechStacks = async () => {
        if (organizing || techStacks.length === 0) return;
        setOrganizing(true);
        try {
            const { updates, verified } = await organizeTechStacksWithAI(techStacks);
            if (updates.length > 0 || verified.length > 0) {
                const batch = writeBatch(db);
                const now = new Date().toISOString();
                updates.forEach((item) => {
                    batch.update(doc(db, "tech_stack", item.id), {
                        category: item.category,
                        searchKeys: item.searchKeys,
                        aiCheckedSig: item.aiCheckedSig,
                        updatedAt: now,
                    });
                });
                verified.forEach((item) => {
                    batch.update(doc(db, "tech_stack", item.id), {
                        aiCheckedSig: item.aiCheckedSig,
                    });
                });
                await batch.commit();
                fetchTechStacks();
            }
            if (updates.length === 0) {
                showNotify("All tech stacks are already well-organized!");
                return;
            }
            showNotify(`AI organized ${updates.length} tech stack(s)!`);
        } catch (error) {
            console.error("AI organize failed:", error);
            showNotify(error?.message || "Failed to organize tech stacks with AI.", "error");
        } finally {
            setOrganizing(false);
        }
    };

    return {
        techStacks,
        setTechStacks,
        loading,
        uploading,
        organizing,
        isProjectsSynced,
        formData,
        setFormData,
        handleInputChange,
        handleSubmit,
        fetchTechStacks,
        cleanDuplicates,
        syncFromProjects,
        aiOrganizeTechStacks,
    };
};
