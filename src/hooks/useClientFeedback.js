import { useState, useEffect, useCallback } from "react";
import {
    EMPTY_TESTIMONIAL_FORM,
    sanitizeTestimonialField,
    validateTestimonialFieldKey,
    validateTestimonialFormKeys,
} from "../utils/testimonialValidation";
import {
    getFeedbackInviteContext,
    submitClientTestimonial,
} from "../utils/testimonialService";

export const useClientFeedback = (token) => {
    const [status, setStatus] = useState("loading");
    const [project, setProject] = useState(null);
    const [form, setForm] = useState(EMPTY_TESTIMONIAL_FORM);
    const [errors, setErrors] = useState({});
    const [submitErrorKey, setSubmitErrorKey] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const loadContext = useCallback(async () => {
        setStatus("loading");
        setSubmitErrorKey("");
        try {
            const ctx = await getFeedbackInviteContext(token);
            setProject(ctx.project || null);
            setStatus(ctx.status);
        } catch {
            setStatus("error");
        }
    }, [token]);

    useEffect(() => {
        loadContext();
    }, [loadContext]);

    const updateField = useCallback((field, value) => {
        setForm((prev) => ({ ...prev, [field]: value }));
        setSubmitErrorKey("");
        setErrors((prev) => {
            if (!prev[field]) return prev;
            const errKey = validateTestimonialFieldKey(field, value);
            return { ...prev, [field]: errKey };
        });
    }, []);

    const blurField = useCallback((field) => {
        setForm((prev) => {
            const cleaned = sanitizeTestimonialField(field, prev[field]);
            const errKey = validateTestimonialFieldKey(field, cleaned);
            setErrors((ePrev) => ({ ...ePrev, [field]: errKey }));
            return cleaned === prev[field] ? prev : { ...prev, [field]: cleaned };
        });
    }, []);

    const submitFeedback = useCallback(async (e) => {
        e?.preventDefault();
        const { errorKeys, sanitized } = validateTestimonialFormKeys(form);

        if (Object.keys(errorKeys).length > 0) {
            setErrors(errorKeys);
            return false;
        }

        setSubmitting(true);
        setSubmitErrorKey("");
        try {
            await submitClientTestimonial(token, sanitized);
            setStatus("success");
            return true;
        } catch (err) {
            if (err.message === "INVITE_USED") {
                setStatus("used");
            } else if (err.message === "INVITE_EXPIRED") {
                setStatus("expired");
            } else if (err.message === "INVITE_NOT_FOUND") {
                setStatus("not_found");
            } else {
                setSubmitErrorKey("submitFailed");
            }
            return false;
        } finally {
            setSubmitting(false);
        }
    }, [form, token]);

    return {
        status,
        project,
        form,
        errors,
        submitErrorKey,
        submitting,
        updateField,
        blurField,
        submitFeedback,
        retryLoad: loadContext,
    };
};
