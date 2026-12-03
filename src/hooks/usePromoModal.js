import { useState, useEffect, useCallback } from "react";
import { dismissPromo, fetchPromoConfig, getPromoContentKey, isPromoDismissed } from "../utils/promoService";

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
        let triggered = false;
        let removeScrollListener = null;
        const openedWithHash = Boolean(window.location.hash);

        const initPromo = async () => {
            if (openedWithHash) return;
            try {
                const remote = await fetchPromoConfig();
                if (cancelled || !remote?.enabled) return;
                const steps = Array.isArray(remote.steps) ? remote.steps : [];
                if (steps.length === 0) return;
                if (isPromoDismissed(getPromoContentKey(remote))) return;

                const tryTriggerOnWorkflow = () => {
                    if (cancelled || triggered) return;
                    const el = document.getElementById("workflow");
                    if (!el || el.tagName !== "SECTION") return;

                    const rect = el.getBoundingClientRect();
                    const passedHalf = rect.top + rect.height * 0.55 <= window.innerHeight;
                    if (passedHalf && rect.bottom > 0) {
                        triggered = true;
                        removeScrollListener?.();
                        setConfig(remote);
                        setStepIndex(0);
                        setIsOpen(true);
                    }
                };

                window.addEventListener("scroll", tryTriggerOnWorkflow, { passive: true });
                removeScrollListener = () => window.removeEventListener("scroll", tryTriggerOnWorkflow);
                tryTriggerOnWorkflow();
            } catch {
                // Fail silently on public page if config cannot be fetched
            }
        };

        initPromo();

        return () => {
            cancelled = true;
            removeScrollListener?.();
        };
    }, [previewConfig]);

    const steps = Array.isArray(config?.steps) ? config.steps : [];
    const totalSteps = steps.length;

    const closePromo = useCallback(() => {
        setIsOpen(false);
        if (!previewConfig && config) {
            dismissPromo(getPromoContentKey(config));
        }
    }, [config, previewConfig]);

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

