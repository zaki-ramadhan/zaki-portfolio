import { useState, useCallback } from 'react';
import { db } from '../../utils/firebase';
import {
    collection, addDoc, getDocs, deleteDoc,
    doc, query, orderBy, updateDoc
} from "firebase/firestore";

const EMPTY_FORM = { name: "", email: "", message: "", rating: 5 };

// Deterministic avatar color from name
const AVATAR_COLORS = [
    "#6366f1", "#8b5cf6", "#ec4899", "#f43f5e",
    "#f97316", "#eab308", "#22c55e", "#06b6d4", "#3b82f6"
];
export const getAvatarColor = (name = "") => {
    const hash = [...name].reduce((acc, c) => acc + c.charCodeAt(0), 0);
    return AVATAR_COLORS[hash % AVATAR_COLORS.length];
};

export const useAdminTestimonials = (showNotify) => {
    const [testimonials, setTestimonials] = useState([]);
    const [loading, setLoading] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    const [form, setForm] = useState(EMPTY_FORM);

    const fetchTestimonials = useCallback(async (projectId) => {
        if (!projectId) return;
        setLoading(true);
        try {
            const q = query(
                collection(db, "projects", projectId, "testimonials"),
                orderBy("createdAt", "desc")
            );
            const snap = await getDocs(q);
            setTestimonials(snap.docs.map(d => ({ id: d.id, ...d.data() })));
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    }, []);

    const addTestimonial = useCallback(async (projectId) => {
        if (!projectId) return;
        if (!form.name.trim() || !form.message.trim()) {
            showNotify("Name and message are required", "error");
            return;
        }
        setSubmitting(true);
        try {
            const avatarColor = getAvatarColor(form.name);
            const initials = form.name.trim().split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase();
            const data = {
                ...form,
                name:   form.name.trim(),
                email:  form.email.trim(),
                message: form.message.trim(),
                rating:  Number(form.rating),
                avatarColor,
                initials,
                createdAt: new Date().toISOString(),
            };
            await addDoc(collection(db, "projects", projectId, "testimonials"), data);

            // Denormalize preview onto project doc for homepage snippet
            await syncProjectPreview(projectId);

            showNotify("Testimonial added!");
            setForm(EMPTY_FORM);
            await fetchTestimonials(projectId);
        } catch (err) {
            showNotify(err.message, "error");
        } finally {
            setSubmitting(false);
        }
    }, [form, fetchTestimonials, showNotify]);

    const deleteTestimonial = useCallback(async (projectId, testimonialId) => {
        try {
            await deleteDoc(doc(db, "projects", projectId, "testimonials", testimonialId));
            await syncProjectPreview(projectId);
            showNotify("Testimonial deleted");
            setTestimonials(prev => prev.filter(t => t.id !== testimonialId));
        } catch (err) {
            showNotify(err.message, "error");
        }
    }, [showNotify]);

    return {
        testimonials, loading, submitting,
        form, setForm,
        fetchTestimonials, addTestimonial, deleteTestimonial,
    };
};

// Write a preview snapshot to the project doc so ProjectCard doesn't need sub-collection reads
async function syncProjectPreview(projectId) {
    try {
        const q = query(
            collection(db, "projects", projectId, "testimonials"),
            orderBy("createdAt", "desc")
        );
        const snap = await getDocs(q);
        const all = snap.docs.map(d => d.data());
        const latest = all[0] || null;
        const avgRating = all.length
            ? Math.round((all.reduce((s, t) => s + (t.rating || 5), 0) / all.length) * 10) / 10
            : null;

        await updateDoc(doc(db, "projects", projectId), {
            testimonialPreview: latest
                ? { name: latest.name, message: latest.message, rating: latest.rating, avatarColor: latest.avatarColor, initials: latest.initials }
                : null,
            testimonialCount: all.length,
            testimonialAvgRating: avgRating,
        });
    } catch (err) {
        console.error("syncProjectPreview failed:", err);
    }
}
