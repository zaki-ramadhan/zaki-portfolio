import { useState, useEffect } from "react";
import { Icon } from "@iconify-icon/react";
import { useTranslation } from "react-i18next";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { handleSpotlightMove } from "../utils/spotlight";

const SLIDE_ICONS = [
    ["solar:laptop-minimalistic-bold", "solar:eye-closed-bold", "solar:shield-check-bold"],
    ["solar:layers-minimalistic-bold", "solar:devices-bold", "solar:bolt-bold"],
    ["solar:palette-bold", "solar:server-square-bold", "solar:rocket-2-bold"],
];

const EASE_OUT = [0.22, 1, 0.36, 1];
const ROTATE_INTERVAL_MS = 6500;

const PrivacyNoticeBanner = () => {
    const { t } = useTranslation();
    const [dismissed, setDismissed] = useState(false);
    const [activeSlide, setActiveSlide] = useState(0);
    const [isHovered, setIsHovered] = useState(false);
    const shouldReduceMotion = useReducedMotion();

    const slidesRaw = t("projectSection.bannerSlides", { returnObjects: true });
    const slides = Array.isArray(slidesRaw) && slidesRaw.length > 0 ? slidesRaw : [];
    const totalSlides = slides.length;
    const safeIndex = totalSlides > 0 ? activeSlide % totalSlides : 0;
    const currentSlide = slides[safeIndex];
    const currentIcons = SLIDE_ICONS[safeIndex % SLIDE_ICONS.length] || SLIDE_ICONS[0];

    useEffect(() => {
        if (dismissed || isHovered || totalSlides <= 1) return;
        const timer = setInterval(() => {
            setActiveSlide((prev) => (prev + 1) % totalSlides);
        }, ROTATE_INTERVAL_MS);
        return () => clearInterval(timer);
    }, [dismissed, isHovered, totalSlides]);

    if (!currentSlide) return null;

    return (
        <AnimatePresence initial={true}>
            {!dismissed && (
                <motion.div
                    key="privacy-notice-banner"
                    initial={shouldReduceMotion ? false : { opacity: 0, y: 20, scale: 0.985 }}
                    whileInView={shouldReduceMotion ? undefined : { opacity: 1, y: 0, scale: 1 }}
                    viewport={{ once: true, amount: 0.15 }}
                    exit={
                        shouldReduceMotion
                            ? { opacity: 0 }
                            : {
                                  opacity: 0,
                                  y: -12,
                                  scale: 0.98,
                                  height: 0,
                                  paddingTop: 0,
                                  paddingBottom: 0,
                                  borderWidth: 0,
                                  transition: { duration: 0.42, ease: [0.4, 0, 0.2, 1] },
                              }
                    }
                    onMouseMove={handleSpotlightMove}
                    onMouseEnter={() => setIsHovered(true)}
                    onMouseLeave={() => setIsHovered(false)}
                    transition={{ duration: 0.65, ease: EASE_OUT }}
                    className="group/banner relative overflow-hidden rounded-3xl bg-gradient-to-r from-stone-950 via-[#161412] to-stone-800 border border-white/10 px-5 py-6 sm:px-8 sm:py-7"
                >
                    {/* Ambient slow-drifting light beam behind the fluted glass */}
                    {!shouldReduceMotion && (
                        <motion.div
                            aria-hidden="true"
                            animate={{ x: ["-28%", "28%", "-28%"], opacity: [0.35, 0.75, 0.35] }}
                            transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
                            className="pointer-events-none absolute inset-y-0 right-0 w-3/4 sm:w-2/3"
                            style={{
                                background:
                                    "radial-gradient(420px circle at 65% 50%, rgba(231, 229, 228, 0.22), transparent 70%)",
                            }}
                        />
                    )}

                    {/* Interactive cursor spotlight refracting behind the fluted glass */}
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 opacity-0 group-hover/banner:opacity-100 transition-opacity duration-500"
                        style={{
                            background:
                                "radial-gradient(320px circle at var(--spot-x, 75%) var(--spot-y, 50%), rgba(231, 229, 228, 0.2), transparent 75%)",
                        }}
                    />

                    {/* Fluted / ribbed glass vertical light strips on the right */}
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-y-0 right-0 w-3/4 sm:w-2/3 opacity-90"
                        style={{
                            backgroundImage:
                                "repeating-linear-gradient(90deg, rgba(214, 211, 209, 0.03) 0px, rgba(214, 211, 209, 0.18) 22px, rgba(12, 10, 9, 0.85) 26px, rgba(168, 162, 158, 0.07) 44px)",
                            WebkitMaskImage: "linear-gradient(to left, rgba(0,0,0,1) 0%, rgba(0,0,0,0.45) 45%, transparent 100%)",
                            maskImage: "linear-gradient(to left, rgba(0,0,0,1) 0%, rgba(0,0,0,0.45) 45%, transparent 100%)",
                        }}
                    />

                    <button
                        type="button"
                        onClick={() => setDismissed(true)}
                        aria-label={t("projectSection.privacyDismiss")}
                        className="absolute top-4 right-4 z-20 p-1 text-stone-400 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
                    >
                        <Icon icon="lucide:x" width="18" />
                    </button>

                    <div className="relative z-10 flex flex-col gap-5">
                        <div className="space-y-1.5 max-w-2xl pr-7 sm:pr-8">
                            <AnimatePresence mode="wait">
                                <motion.div
                                    key={`header-${safeIndex}`}
                                    className="space-y-1.5"
                                >
                                    <motion.h2
                                        initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
                                        animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
                                        exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
                                        transition={{ duration: 0.4, delay: 0.06, ease: EASE_OUT }}
                                        className="text-3xl font-medium text-white leading-snug tracking-tight"
                                    >
                                        {currentSlide.title}
                                    </motion.h2>
                                    <motion.p
                                        initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
                                        animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
                                        exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
                                        transition={{ duration: 0.4, delay: 0.15, ease: EASE_OUT }}
                                        className="text-sm text-stone-400 leading-relaxed"
                                    >
                                        {currentSlide.desc}
                                    </motion.p>
                                </motion.div>
                            </AnimatePresence>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                            {(currentSlide.pills || []).map((pillText, idx) => {
                                const isSecondMobile = idx % 2 === 1;
                                return (
                                <motion.div
                                    key={idx}
                                    initial={shouldReduceMotion ? false : { opacity: 0, y: 14, scale: 0.97 }}
                                    whileInView={shouldReduceMotion ? undefined : { opacity: 1, y: 0, scale: 1 }}
                                    viewport={{ once: true, amount: 0.15 }}
                                    transition={{ duration: 0.5, delay: 0.22 + idx * 0.09, ease: EASE_OUT }}
                                    className={`relative flex items-center gap-3 rounded-2xl bg-black/45 backdrop-blur-md border border-white/10 p-3 overflow-hidden ${
                                        isSecondMobile ? "flex-row-reverse md:flex-row" : ""
                                    }`}
                                >
                                    {!shouldReduceMotion && (
                                        <motion.span
                                            aria-hidden="true"
                                            initial={{ x: "-120%", skewX: -22 }}
                                            animate={{ x: ["-120%", "240%"], skewX: -22 }}
                                            transition={{
                                                duration: 1.8,
                                                delay: idx * 1.15,
                                                repeat: Infinity,
                                                repeatDelay: 2.0,
                                                ease: "linear",
                                            }}
                                            className="pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-white/15 to-transparent"
                                        />
                                    )}
                                    <div className="w-9 h-9 rounded-xl bg-stone-200 text-stone-950 flex items-center justify-center shrink-0 overflow-hidden">
                                        <AnimatePresence mode="wait">
                                            <motion.span
                                                key={`icon-${safeIndex}-${idx}`}
                                                initial={shouldReduceMotion ? false : { opacity: 0, y: 8, scale: 0.85 }}
                                                animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
                                                exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.85 }}
                                                transition={{ duration: 0.3, delay: idx * 0.07, ease: EASE_OUT }}
                                                className="flex items-center justify-center"
                                            >
                                                <Icon icon={currentIcons[idx] || currentIcons[0]} width="18" />
                                            </motion.span>
                                        </AnimatePresence>
                                    </div>
                                    <div className={`min-w-0 flex-1 overflow-hidden ${isSecondMobile ? "text-right md:text-left" : ""}`}>
                                        <AnimatePresence mode="wait">
                                            <motion.p
                                                key={`text-${safeIndex}-${idx}`}
                                                initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
                                                animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
                                                exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
                                                transition={{ duration: 0.32, delay: 0.04 + idx * 0.07, ease: EASE_OUT }}
                                                className="text-sm text-stone-200 leading-snug font-medium"
                                            >
                                                {pillText}
                                            </motion.p>
                                        </AnimatePresence>
                                    </div>
                                </motion.div>
                                );
                            })}
                        </div>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );
};

export default PrivacyNoticeBanner;
