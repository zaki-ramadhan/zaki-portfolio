import { useState, useEffect, useCallback } from "react";
import { dismissPromo, fetchPromoConfig, isPromoDismissed } from "../utils/promoService";

export const usePromoModal = (previewConfig = null) => {
    const [config, setConfig] = useState(null);
    const [isOpen, setIsOpen] = useState(false);
    const [stepIndex, setStepIndex] = useState(0);

    useEffect(() => {
        if (previewConfig) {
            setConfig(previewConfig);
            setStepIndex(0);
            setIsOpen(true);
            return;
        }

        let cancelled = false;
        const timer = setTimeout(async () => {
            try {
                const remote = await fetchPromoConfig();
                if (cancelled || !remote?.enabled) return;
                const steps = Array.isArray(remote.steps) ? remote.steps : [];
                if (steps.length === 0) return;
                if (isPromoDismissed(remote.version)) return;

                setConfig(remote);
                setStepIndex(0);
                setIsOpen(true);
            } catch {
                // Fail silently on public page if config cannot be fetched
            }
        }, 650);

        return () => {
            cancelled = true;
            clearTimeout(timer);
        };
    }, [previewConfig]);

    const steps = Array.isArray(config?.steps) ? config.steps : [];
    const totalSteps = steps.length;

    const closePromo = useCallback(() => {
        setIsOpen(false);
        if (!previewConfig && config?.version) {
            dismissPromo(config.version);
        }
    }, [config?.version, previewConfig]);

    const goNext = useCallback(() => {
        if (stepIndex < totalSteps - 1) {
            setStepIndex((i) => i + 1);
        } else {
            closePromo();
        }
    }, [stepIndex, totalSteps, closePromo]);

    const goPrev = useCallback(() => {
        setStepIndex((i) => Math.max(0, i - 1));
    }, []);

    return {
        config,
        steps,
        totalSteps,
        stepIndex,
        setStepIndex,
        isOpen,
        closePromo,
        goNext,
        goPrev,
    };
};

