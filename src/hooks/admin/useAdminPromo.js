import { useState, useCallback, useRef } from "react";
import { deleteCloudinaryAssets, uploadToCloudinary } from "../../utils/cloudinaryUpload";
import { fetchPromoConfig, savePromoConfig } from "../../utils/promoService";
import {
    MAX_PROMO_STEPS,
    MIN_PROMO_STEPS,
    createDefaultPromoConfig,
    createEmptyPromoStep,
    validatePromoConfig,
} from "../../utils/promoValidation";

const collectPromoUrls = (cfg) => {
    if (!cfg) return [];
    const stepImages = Array.isArray(cfg.steps) ? cfg.steps.map((s) => s.image) : [];
    return [cfg.sharedImage, ...stepImages].filter(Boolean);
};

export const useAdminPromo = (showNotify) => {
    const [config, setConfig] = useState(createDefaultPromoConfig);
    const [loading, setLoading] = useState(false);
    const [fetchError, setFetchError] = useState("");
    const [saving, setSaving] = useState(false);
    const [uploadingTarget, setUploadingTarget] = useState("");
    const [errors, setErrors] = useState({ steps: {} });
    const savedUrlsRef = useRef([]);

    const fetchPromo = useCallback(async () => {
        setLoading(true);
        setFetchError("");
        try {
            const data = await fetchPromoConfig();
            const resolved = data ? { ...createDefaultPromoConfig(), ...data } : createDefaultPromoConfig();
            setConfig(resolved);
            savedUrlsRef.current = collectPromoUrls(resolved);
        } catch (err) {
            console.error(err);
            setFetchError("Failed to load promo configuration.");
        } finally {
            setLoading(false);
        }
    }, []);

    const updateConfigField = useCallback((field, value) => {
        setConfig((prev) => ({ ...prev, [field]: value }));
    }, []);

    const updateStepField = useCallback((index, field, value) => {
        setConfig((prev) => ({
            ...prev,
            steps: prev.steps.map((step, i) => (i === index ? { ...step, [field]: value } : step)),
        }));
        setErrors((prev) => {
            if (!prev.steps?.[index]) return prev;
            const nextSteps = { ...prev.steps };
            delete nextSteps[index];
            return { ...prev, steps: nextSteps };
        });
    }, []);

    const addStep = useCallback(() => {
        setConfig((prev) => {
            if (prev.steps.length >= MAX_PROMO_STEPS) return prev;
            return { ...prev, steps: [...prev.steps, createEmptyPromoStep()] };
        });
    }, []);

    const removeStep = useCallback((index) => {
        setConfig((prev) => {
            if (prev.steps.length <= MIN_PROMO_STEPS) return prev;
            return { ...prev, steps: prev.steps.filter((_, i) => i !== index) };
        });
        setErrors({ steps: {} });
    }, []);

    const uploadPromoImage = useCallback(async (file, target = "shared") => {
        if (!file) return;
        setUploadingTarget(target);
        try {
            const data = await uploadToCloudinary(file, {
                uploadPreset: import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET,
                resourceType: "image",
            });
            const url = data.secure_url;
            if (target === "shared") {
                setConfig((prev) => ({ ...prev, sharedImage: url }));
            } else {
                const idx = Number(target);
                setConfig((prev) => ({
                    ...prev,
                    steps: prev.steps.map((s, i) => (i === idx ? { ...s, image: url } : s)),
                }));
            }
            showNotify("Image uploaded!");
        } catch (err) {
            showNotify(err.message || "Image upload failed", "error");
        } finally {
            setUploadingTarget("");
        }
    }, [showNotify]);

    const savePromo = useCallback(async ({ bumpVersion = false } = {}) => {
        const { hasErrors, errors: nextErrors, sanitized } = validatePromoConfig(config);
        if (hasErrors) {
            setErrors(nextErrors);
            showNotify("Please fix the highlighted promo fields.", "error");
            return false;
        }
        setSaving(true);
        try {
            const saved = await savePromoConfig(sanitized, { bumpVersion });
            const nextUrls = collectPromoUrls(saved);
            const removedUrls = savedUrlsRef.current.filter((u) => !nextUrls.includes(u));
            savedUrlsRef.current = nextUrls;
            if (removedUrls.length > 0) {
                deleteCloudinaryAssets(removedUrls);
            }
            setConfig(saved);
            setErrors({ steps: {} });
            showNotify(bumpVersion ? "Promo saved & republished for all visitors!" : "Promo saved!");
            return true;
        } catch (err) {
            showNotify(err.message || "Failed to save promo", "error");
            return false;
        } finally {
            setSaving(false);
        }
    }, [config, showNotify]);

    const togglePromoEnabled = useCallback(async () => {
        if (saving) return false;
        const nextEnabled = !config.enabled;

        if (nextEnabled) {
            const { hasErrors, errors: nextErrors, sanitized } = validatePromoConfig({
                ...config,
                enabled: true,
            });
            if (hasErrors) {
                setErrors(nextErrors);
                showNotify("Please fix the highlighted promo fields.", "error");
                return false;
            }
            setSaving(true);
            try {
                const saved = await savePromoConfig(sanitized);
                setConfig(saved);
                setErrors({ steps: {} });
                showNotify("Promo enabled!");
                return true;
            } catch (err) {
                showNotify(err.message || "Failed to enable promo", "error");
                return false;
            } finally {
                setSaving(false);
            }
        }

        // Allow disabling immediately without blocking on draft step validation
        setSaving(true);
        try {
            const saved = await savePromoConfig({ enabled: false, version: config.version });
            setConfig((prev) => ({ ...prev, enabled: false, updatedAt: saved.updatedAt }));
            showNotify("Promo disabled!");
            return true;
        } catch (err) {
            showNotify(err.message || "Failed to disable promo", "error");
            return false;
        } finally {
            setSaving(false);
        }
    }, [config, saving, showNotify]);

    return {
        config,
        loading,
        fetchError,
        saving,
        uploadingTarget,
        errors,
        fetchPromo,
        updateConfigField,
        updateStepField,
        addStep,
        removeStep,
        uploadPromoImage,
        savePromo,
        togglePromoEnabled,
    };
};

