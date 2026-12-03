/* eslint-disable react/prop-types */
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Icon } from "@iconify-icon/react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import ProtectedImage from "../ui/ProtectedImage";
import PromoModalFooter from "./PromoModalFooter";
import { useBackToClose } from "../../hooks/useBackToClose";
import { usePromoModal } from "../../hooks/usePromoModal";
import { isSafePromoUrl } from "../../utils/promoValidation";

const PromoModal = ({ previewConfig = null, onPreviewClose = null }) => {
    const { i18n } = useTranslation();
    const navigate = useNavigate();
    const shouldReduceMotion = useReducedMotion();
    const {
        config, steps, totalSteps, stepIndex, setStepIndex,
        isOpen, closePromo, goNext, goPrev,
    } = usePromoModal(previewConfig);

    const handleClose = () => {
        closePromo();
        onPreviewClose?.();
    };

    useBackToClose(isOpen, handleClose);

    useEffect(() => {
        if (!isOpen) return;
        const onKeyDown = (e) => {
            if (e.key === "Escape") handleClose();
        };
        document.body.style.overflow = "hidden";
        window.addEventListener("keydown", onKeyDown);
        return () => {
            document.body.style.overflow = "";
            window.removeEventListener("keydown", onKeyDown);
        };
    });

    if (!isOpen || totalSteps === 0) return null;

    const isId = i18n.language?.startsWith("id");
    const step = steps[stepIndex] || steps[0];
    const title = isId ? (step.title_id || step.title_en) : (step.title_en || step.title_id);
    const desc = isId ? (step.desc_id || step.desc_en) : (step.desc_en || step.desc_id);
    const linkLabel = isId
        ? (step.linkLabel_id || step.linkLabel_en)
        : (step.linkLabel_en || step.linkLabel_id);
    const linkUrl = isSafePromoUrl(step.linkUrl) ? step.linkUrl : "";
    const activeImage = config?.imageMode === "per_step" ? step.image : config?.sharedImage;

    const handleLinkClick = (e) => {
        if (!linkUrl) return;
        if (linkUrl.startsWith("#")) {
            e.preventDefault();
            handleClose();
            document.getElementById(linkUrl.slice(1))?.scrollIntoView({ behavior: "smooth" });
        } else if (linkUrl.startsWith("/")) {
            e.preventDefault();
            handleClose();
            navigate(linkUrl);
        }
    };

    return (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 font-Archivo">
            <div onClick={handleClose} className="fixed inset-0 bg-black/75 backdrop-blur-md" />

            <motion.div
                initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.96, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 8 }}
                transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                className="relative z-10 w-full max-w-md max-h-[88vh] overflow-y-auto bg-stone-950 border border-white/10 rounded-3xl shadow-2xl flex flex-col"
            >
                <button
                    type="button"
                    onClick={handleClose}
                    aria-label="Close"
                    className="absolute top-3.5 right-3.5 z-20 w-8 h-8 rounded-xl bg-black/60 hover:bg-black/80 border border-white/15 text-stone-300 hover:text-white flex items-center justify-center transition-all active:scale-90 cursor-pointer"
                >
                    <Icon icon="lucide:x" width="16" />
                </button>

                {activeImage && (
                    <div className="w-full aspect-[16/10] bg-stone-900 border-b border-white/10 overflow-hidden shrink-0">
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

                <div className="p-6 space-y-4">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={`content-${stepIndex}`}
                            initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                            transition={{ duration: 0.2 }}
                            className="space-y-2.5"
                        >
                            <h2 className="text-xl font-medium text-white leading-snug pr-6">{title}</h2>
                            <p className="text-sm text-stone-300 leading-relaxed whitespace-pre-line">{desc}</p>
                        </motion.div>
                    </AnimatePresence>

                    {linkUrl && (
                        <a
                            href={linkUrl}
                            target={linkUrl.startsWith("http") ? "_blank" : undefined}
                            rel={linkUrl.startsWith("http") ? "noopener noreferrer" : undefined}
                            onClick={handleLinkClick}
                            className="flex items-center justify-between gap-3 px-3.5 py-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-sm text-additional font-medium transition-colors"
                        >
                            <span className="flex items-center gap-2 min-w-0">
                                <Icon icon="solar:link-minimalistic-2-bold" width="16" className="shrink-0" />
                                <span className="truncate">{linkLabel || linkUrl}</span>
                            </span>
                            <Icon icon="solar:alt-arrow-right-linear" width="16" className="shrink-0 text-stone-400" />
                        </a>
                    )}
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
    );
};

export default PromoModal;
