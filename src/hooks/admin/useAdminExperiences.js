import { useState, useCallback } from "react";
import { db } from "../../utils/firebase";
import { collection, addDoc, getDocs, doc, updateDoc } from "firebase/firestore";
import { sortExperiencesNewest, validateExperienceForm } from "../../utils/experienceValidation";

export const INITIAL_EXPERIENCE_FORM = {
    role_en: "",
    role_id: "",
    org: "",
    type: "Freelance",
    startYear: String(new Date().getFullYear()),
    endYear: "",
    isCurrent: false,
    highlights_en: [""],
    highlights_id: [""],
    certificateId: "",
};

export const useAdminExperiences = (showNotify) => {
    const [experiences, setExperiences] = useState([]);
    const [fetching, setFetching] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [formData, setFormData] = useState(INITIAL_EXPERIENCE_FORM);

    const fetchExperiences = useCallback(async () => {
        setFetching(true);
        try {
            const snap = await getDocs(collection(db, "experiences"));
            const data = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
            setExperiences(sortExperiencesNewest(data));
        } catch (error) {
            console.error("Error fetching experiences:", error);
            showNotify("Failed to load experiences", "error");
        } finally {
            setFetching(false);
        }
    }, [showNotify]);

    const handleInputChange = useCallback((e) => {
        const { name, value, type, checked } = e.target;
        if (name === "reset_form") {
            setFormData(INITIAL_EXPERIENCE_FORM);
            return;
        }
        setFormData((prev) => ({
            ...prev,
            [name]: type === "checkbox" ? checked : value,
        }));
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        const { error, payload } = validateExperienceForm(formData);
        if (error) {
            showNotify(error, "error");
            return false;
        }

        setUploading(true);
        try {
            const record = { ...payload, updatedAt: new Date().toISOString() };
            if (formData.id) {
                await updateDoc(doc(db, "experiences", formData.id), record);
                showNotify("Experience updated successfully!");
            } else {
                await addDoc(collection(db, "experiences"), {
                    ...record,
                    createdAt: new Date().toISOString(),
                });
                showNotify("Experience added successfully!");
            }
            setFormData(INITIAL_EXPERIENCE_FORM);
            fetchExperiences();
            return true;
        } catch (err) {
            console.error("Error saving experience:", err);
            showNotify("Failed to save experience", "error");
            return false;
        } finally {
            setUploading(false);
        }
    };

    return {
        experiences,
        setExperiences,
        fetching,
        uploading,
        formData,
        setFormData,
        handleInputChange,
        handleSubmit,
        fetchExperiences,
    };
};

