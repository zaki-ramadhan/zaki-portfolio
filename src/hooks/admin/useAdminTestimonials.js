import { useState, useCallback } from "react";
import {
    EMPTY_TESTIMONIAL_FORM,
    validateTestimonialFormKeys,
} from "../../utils/testimonialValidation";
import {
    buildInviteUrl,
    createAdminTestimonial,
    createTestimonialInvite,
    deleteProjectTestimonial,
    fetchProjectInvites,
    fetchProjectTestimonials,
    revokeTestimonialInvite,
    setTestimonialApproval,
} from "../../utils/testimonialService";

export { MAX_TESTIMONIAL_LEN } from "../../utils/testimonialValidation";

export const useAdminTestimonials = (showNotify) => {
    const [testimonials, setTestimonials] = useState([]);
    const [invites, setInvites] = useState([]);
    const [loading, setLoading] = useState(false);
    const [fetchError, setFetchError] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [creatingInvite, setCreatingInvite] = useState(false);

    const [form, setForm] = useState(EMPTY_TESTIMONIAL_FORM);
    const [errors, setErrors] = useState({});

    const updateField = useCallback((field, value) => {
        setForm((prev) => ({ ...prev, [field]: value }));
        setErrors((prev) => (prev[field] ? { ...prev, [field]: "" } : prev));
    }, []);

    const fetchTestimonials = useCallback(async (projectId) => {
        if (!projectId) return;
        setLoading(true);
        setFetchError("");
        try {
            const [items, inviteItems] = await Promise.all([
                fetchProjectTestimonials(projectId),
                fetchProjectInvites(projectId),
            ]);
            setTestimonials(items);
            setInvites(inviteItems);
        } catch (err) {
            console.error(err);
            setFetchError("Failed to load testimonials. Please try again.");
        } finally {
            setLoading(false);
        }
    }, []);

    const addTestimonial = useCallback(async (projectId) => {
        if (!projectId) return false;
        const { errorKeys, sanitized } = validateTestimonialFormKeys(form);
        if (Object.keys(errorKeys).length > 0) {
            setErrors(errorKeys);
            showNotify("Please fix the highlighted fields.", "error");
            return false;
        }
        setSubmitting(true);
        try {
            await createAdminTestimonial(projectId, sanitized);
            showNotify("Testimonial added!");
            setForm(EMPTY_TESTIMONIAL_FORM);
            setErrors({});
            await fetchTestimonials(projectId);
            return true;
        } catch (err) {
            showNotify(err.message, "error");
            return false;
        } finally {
            setSubmitting(false);
        }
    }, [form, fetchTestimonials, showNotify]);

    const toggleApproval = useCallback(async (projectId, testimonialId, nextApproved) => {
        try {
            await setTestimonialApproval(projectId, testimonialId, nextApproved);
            setTestimonials((prev) =>
                prev.map((item) =>
                    item.id === testimonialId ? { ...item, approved: nextApproved } : item
                )
            );
            showNotify(nextApproved ? "Testimonial shown to public!" : "Testimonial hidden from public.");
        } catch (err) {
            showNotify(err.message, "error");
        }
    }, [showNotify]);

    const deleteTestimonial = useCallback(async (projectId, testimonialId) => {
        try {
            await deleteProjectTestimonial(projectId, testimonialId);
            showNotify("Testimonial deleted");
            setTestimonials((prev) => prev.filter((t) => t.id !== testimonialId));
        } catch (err) {
            showNotify(err.message, "error");
        }
    }, [showNotify]);

    const generateInvite = useCallback(async ({ projectId, projectTitle, expiryDays }) => {
        if (!projectId) return null;
        setCreatingInvite(true);
        try {
            const { invite, replacedActive } = await createTestimonialInvite({
                projectId,
                projectTitle,
                expiryDays,
            });
            setInvites((prev) => [invite, ...prev.filter((item) => item.used)]);
            const url = buildInviteUrl(invite.id);
            if (navigator.clipboard?.writeText) {
                await navigator.clipboard.writeText(url).catch(() => {});
            }
            showNotify(replacedActive ? "Previous active link replaced & copied!" : "Invite link created & copied!");
            return url;
        } catch (err) {
            showNotify(err.message, "error");
            return null;
        } finally {
            setCreatingInvite(false);
        }
    }, [showNotify]);

    const revokeInvite = useCallback(async (token) => {
        try {
            await revokeTestimonialInvite(token);
            setInvites((prev) => prev.filter((inv) => inv.id !== token));
            showNotify("Invite link revoked");
        } catch (err) {
            showNotify(err.message, "error");
        }
    }, [showNotify]);

    return {
        testimonials,
        invites,
        loading,
        fetchError,
        submitting,
        creatingInvite,
        form,
        errors,
        setErrors,
        updateField,
        fetchTestimonials,
        addTestimonial,
        toggleApproval,
        deleteTestimonial,
        generateInvite,
        revokeInvite,
    };
};
