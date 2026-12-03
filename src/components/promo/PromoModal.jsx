/* eslint-disable react/prop-types */
import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import ProtectedImage from "../ui/ProtectedImage";
import PromoModalFooter from "./PromoModalFooter";
import { useBackToClose } from "../../hooks/useBackToClose";
import { usePromoModal } from "../../hooks/usePromoModal";

const PromoModal = ({ previewConfig = null, onPreviewClose = null }) => {
    const { i18n } = useTranslation();
    const shouldReduceMotion = useReducedMotion();
    const {
        config, steps, totalSteps, stepIndex, setStepIndex,
        isOpen, closePromo, goNext, goPrev,
    } = usePromoModal(previewConfig);

    const handleClose = () => {
        closePromo();
    };

    useBackToClose(isOpen, handleClose);

    useEffect(() => {
        if (!isOpen) return;
        const onKeyDown = (e) => {
            if (e.key === "Escape") closePromo();
        };
        document.body.style.overflow = "hidden";
        window.addEventListener("keydown", onKeyDown);
        return () => {
            document.body.style.overflow = "";
            window.removeEventListener("keydown", onKeyDown);
        };
    }, [isOpen, closePromo]);

    const showModal = isOpen && totalSteps > 0;
    const step = steps[stepIndex] || steps[0] || {};
    const isId = i18n.language?.startsWith("id");
    const title = isId ? (step.title_id || step.title_en) : (step.title_en || step.title_id);
    const desc = isId ? (step.desc_id || step.desc_en) : (step.desc_en || step.desc_id);
    const activeImage = config?.imageMode === "per_step" ? step.image : config?.sharedImage;

    return (
        <AnimatePresence
            onExitComplete={() => {
                if (!isOpen) onPreviewClose?.();
            }}
        >
            {showModal && (
                <div key="promo-modal-root" className="fixed inset-0 z-[110] flex items-center justify-center p-4 font-Archivo">
                    <motion.div
                        initial={shouldReduceMotion ? false : { opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0 }}
                        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                        onClick={handleClose}
                        className="fixed inset-0 bg-black/75 backdrop-blur-md"
                    />

                    <motion.div
                        initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.94, y: 16 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 10 }}
                        transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                        className="relative z-10 w-full min-w-[min(100%,420px)] max-w-md max-h-[88vh] overflow-y-auto bg-stone-950 border border-white/10 rounded-2xl shadow-2xl flex flex-col will-change-transform"
                    >
                {activeImage && (
                    <div className="w-full aspect-[16/10] bg-stone-900 overflow-hidden shrink-0">
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={config?.imageMode === "per_step" ? `img-${stepIndex}` : "img-shared"}
                                initial={shouldReduceMotion ? false : { opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0 }}
                                transition={{ duration: 0.2 }}
                                className="w-full h-full"
                            >
                                <ProtectedImage
                                    src={activeImage}
                                    alt={title || "Promo"}
                                    autoFit
                                    wrapperClassName="w-full h-full"
                                    className="w-full h-full object-cover"
                                />
                            </motion.div>
                        </AnimatePresence>
                    </div>
                )}

                <div className="p-6 space-y-5">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={`content-${stepIndex}`}
                            initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                            transition={{ duration: 0.2 }}
                            className="space-y-2.5"
                        >
                            <h2 className="text-2xl font-semibold text-white leading-snug tracking-tight">{title}</h2>
                            <p className="text-base text-stone-300 leading-relaxed whitespace-pre-line">{desc}</p>
                        </motion.div>
                    </AnimatePresence>
                </div>

                <PromoModalFooter
                    steps={steps}
                    stepIndex={stepIndex}
                    onPrev={goPrev}
                    onNext={goNext}
                    onSelectStep={setStepIndex}
                />
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};

export default PromoModal;
