import { useState, useCallback } from 'react';
import { db } from '../../utils/firebase';
import { collection, addDoc, getDocs, doc, deleteDoc, updateDoc, writeBatch } from "firebase/firestore";

const DEFAULT_SEEDS = [
    { name: "React", icon: "logos:react", category: "Frontend", color: "#61DAFB", searchKeys: ["react", "react.js"] },
    { name: "Tailwind CSS", icon: "logos:tailwindcss-icon", category: "Frontend", color: "#38BDF8", searchKeys: ["tailwind", "tailwindcss"] },
    { name: "JavaScript", icon: "logos:javascript", category: "Frontend", color: "#F7DF1E", searchKeys: ["javascript", "js", "es6"] },
    { name: "HTML5 & CSS3", icon: "devicon:html5", category: "Frontend", color: "#E34F26", searchKeys: ["html", "html5", "css", "css3"] },
    { name: "Livewire", icon: "logos:livewire", category: "Frontend", color: "#FB70A6", searchKeys: ["livewire"] },
    { name: "Laravel", icon: "logos:laravel", category: "Backend", color: "#FF2D20", searchKeys: ["laravel", "blade"] },
    { name: "Node.js", icon: "devicon:nodejs", category: "Backend", color: "#339933", searchKeys: ["node", "nodejs", "express", "hapi"] },
    { name: "Firebase", icon: "logos:firebase", category: "Backend", color: "#FFCA28", searchKeys: ["firebase", "firestore", "auth"] },
    { name: "PHP", icon: "logos:php", category: "Backend", color: "#777BB3", searchKeys: ["php", "php 8"] },
    { name: "MySQL", icon: "logos:mysql", category: "Backend", color: "#00758F", searchKeys: ["mysql", "sql"] },
    { name: "React Native", icon: "logos:react", category: "Mobile", color: "#61DAFB", searchKeys: ["react native", "native", "expo"] },
    { name: "Flutter", icon: "logos:flutter", category: "Mobile", color: "#02569B", searchKeys: ["flutter", "dart"] },
    { name: "Git & GitHub", icon: "devicon:github", category: "Tools", color: "#F05032", searchKeys: ["git", "github"] },
    { name: "AWS", icon: "logos:aws", category: "Tools", color: "#FF9900", searchKeys: ["aws", "cloud", "s3", "ec2"] },
    { name: "Docker", icon: "logos:docker-icon", category: "Tools", color: "#2496ED", searchKeys: ["docker", "container"] },
];

export const useAdminTechStack = (showNotify) => {
    const [techStacks, setTechStacks] = useState([]);
    const [loading, setLoading] = useState(false);
    const [uploading, setUploading] = useState(false);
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
            const snap = await getDocs(collection(db, "tech_stack"));
            const data = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            
            // If completely empty, auto-seed defaults for seamless experience
            if (data.length === 0) {
                await seedDefaults();
            } else {
                setTechStacks(data.sort((a, b) => a.name.localeCompare(b.name)));
            }
        } catch (error) {
            console.error("Error fetching tech stacks:", error);
            showNotify("Failed to load tech stacks", "error");
        } finally {
            setLoading(false);
        }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [showNotify]);

    const seedDefaults = async () => {
        setUploading(true);
        try {
            const batch = writeBatch(db);
            const colRef = collection(db, "tech_stack");
            
            DEFAULT_SEEDS.forEach(tech => {
                const docRef = doc(colRef);
                batch.set(docRef, {
                    ...tech,
                    createdAt: new Date().toISOString()
                });
            });

            await batch.commit();
            showNotify("Default tech stacks seeded successfully!");
            
            // Re-fetch
            const snap = await getDocs(colRef);
            const data = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            setTechStacks(data.sort((a, b) => a.name.localeCompare(b.name)));
        } catch (error) {
            console.error("Error seeding tech stacks:", error);
            showNotify("Failed to seed default tech stacks", "error");
        } finally {
            setUploading(false);
        }
    };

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
            // Process searchKeys safely as array or string splits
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

    return {
        techStacks,
        setTechStacks,
        loading,
        uploading,
        formData,
        setFormData,
        handleInputChange,
        handleSubmit,
        fetchTechStacks,
        seedDefaults,
        cleanDuplicates
    };
};
