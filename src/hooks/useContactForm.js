import { useState } from "react";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../utils/firebase";
import { sanitizeText } from "../utils/experienceValidation";
import { validateEmailKey } from "../utils/testimonialValidation";

export const useContactForm = () => {
    const [formData, setFormData] = useState({ name: "", email: "", message: "" });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [status, setStatus] = useState(null);
    const [errors, setErrors] = useState({});

    const validate = () => {
        const newErrors = {};
        if (!sanitizeText(formData.name) || sanitizeText(formData.name).length < 3) newErrors.name = true;
        const emailErr = validateEmailKey(formData.email, { required: true });
        if (emailErr) newErrors.email = emailErr;
        if (!sanitizeText(formData.message)) newErrors.message = true;
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleFieldChange = (field, value) => {
        setFormData((prev) => ({ ...prev, [field]: value }));
        if (errors[field]) setErrors((prev) => ({ ...prev, [field]: false }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!validate()) return;

        setIsSubmitting(true);
        setStatus(null);
        try {
            await addDoc(collection(db, "messages"), {
                name: sanitizeText(formData.name),
                email: String(formData.email || "").trim(),
                message: sanitizeText(formData.message),
                createdAt: serverTimestamp(),
            });
            setStatus("success");
            setFormData({ name: "", email: "", message: "" });
            setErrors({});
            setTimeout(() => setStatus(null), 5000);
        } catch (error) {
            console.error("Error sending message:", error);
            setStatus("error");
        } finally {
            setIsSubmitting(false);
        }
    };

    return {
        formData,
        isSubmitting,
        status,
        errors,
        handleFieldChange,
        handleSubmit,
    };
};
