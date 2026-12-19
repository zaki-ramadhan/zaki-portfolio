import { useState, useRef } from "react";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../utils/firebase";
import {
    CONTACT_COOLDOWN_MS,
    validateContactFieldKey,
    validateContactFormKeys,
} from "../utils/contactValidation";

export const useContactForm = () => {
    const [formData, setFormData] = useState({ name: "", email: "", message: "" });
    const [honeypot, setHoneypot] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [status, setStatus] = useState(null);
    const [errors, setErrors] = useState({});
    const lastSubmittedAtRef = useRef(0);

    const handleFieldChange = (field, value) => {
        setFormData((prev) => ({ ...prev, [field]: value }));
        if (errors[field]) setErrors((prev) => ({ ...prev, [field]: "" }));
        if (status === "cooldown" || status === "error") setStatus(null);
    };

    const handleFieldBlur = (field) => {
        const key = validateContactFieldKey(field, formData[field]);
        setErrors((prev) => ({ ...prev, [field]: key }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        // Silently drop automated bot submissions that fill the hidden honeypot
        if (honeypot.trim()) {
            setStatus("success");
            setFormData({ name: "", email: "", message: "" });
            setHoneypot("");
            setErrors({});
            return;
        }

        if (Date.now() - lastSubmittedAtRef.current < CONTACT_COOLDOWN_MS) {
            setStatus("cooldown");
            return;
        }

        const { errorKeys, sanitized } = validateContactFormKeys(formData);
        if (Object.keys(errorKeys).length > 0) {
            setErrors(errorKeys);
            return;
        }

        setIsSubmitting(true);
        setStatus(null);
        try {
            await addDoc(collection(db, "messages"), {
                ...sanitized,
                createdAt: serverTimestamp(),
            });

            const notifyUrl = String(import.meta.env.VITE_CONTACT_NOTIFY_URL || "").trim();
            if (/^https?:\/\//i.test(notifyUrl)) {
                fetch(notifyUrl, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(sanitized),
                }).catch(() => {});
            }

            lastSubmittedAtRef.current = Date.now();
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
        honeypot,
        setHoneypot,
        isSubmitting,
        status,
        errors,
        handleFieldChange,
        handleFieldBlur,
        handleSubmit,
    };
};
