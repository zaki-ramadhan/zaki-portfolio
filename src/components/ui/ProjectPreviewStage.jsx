/* eslint-disable react/prop-types */
import { useState, useEffect, useRef } from "react";
import { Icon } from "@iconify-icon/react";
import { motion, useReducedMotion } from "motion/react";

const EASE_OUT_EXPO = [0.22, 1, 0.36, 1];

const hexToRgba = (hex = "", alpha = 0.25) => {
    const clean = hex.replace("#", "");
    if (clean.length !== 6) return null;
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    if ([r, g, b].some(Number.isNaN)) return null;
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
};

const ProjectPreviewStage = ({
    preview,
    screenshots = [],
    alt = "Project preview",
    shadowHex = "",
    cardDelay = 0,
    animateEntrance = true,
    className = "w-full flex-1 min-h-0",
    imageClassName = "",
}) => {
    const [isPortrait, setIsPortrait] = useState(false);
    const [heroError, setHeroError] = useState(false);
    const [failedExtras, setFailedExtras] = useState({});
    const heroRef = useRef(null);
    const shouldReduceMotion = useReducedMotion();
    const shouldAnimate = animateEntrance && !shouldReduceMotion;
    const extraShots = screenshots.slice(0, 2);

    useEffect(() => {
        setHeroError(false);
        const img = heroRef.current;
        if (img && img.complete && img.naturalWidth > 0) {
            setIsPortrait(img.naturalHeight > img.naturalWidth);
        } else {
            setIsPortrait(false);
        }
    }, [preview]);

    useEffect(() => {
        setFailedExtras({});
    }, [screenshots]);

    const tintHero = shadowHex ? hexToRgba(shadowHex, 0.28) : null;
    const tintSide = shadowHex ? hexToRgba(shadowHex, 0.2) : null;
    const heroShadow = isPortrait
        ? { filter: `drop-shadow(0 14px 24px ${tintHero || "rgba(0, 0, 0, 0.25)"})` }
        : undefined;
    const sideShadow = isPortrait
        ? { filter: `drop-shadow(0 10px 18px ${tintSide || "rgba(0, 0, 0, 0.18)"})` }
        : undefined;

    const motionProps = (initial, delayOffset) =>
        shouldAnimate
            ? {
                  initial,
                  whileInView: { opacity: 1, x: 0, y: 0, scale: 1 },
                  viewport: { once: true, amount: 0.2 },
                  transition: {
                      duration: 0.65,
                      delay: cardDelay + delayOffset,
                      ease: EASE_OUT_EXPO,
                  },
              }
            : {};

    return (
        <div
            onContextMenu={(e) => e.preventDefault()}
            onDragStart={(e) => e.preventDefault()}
            className={`web-preview__wrp relative overflow-hidden select-none ${className}`}
            style={{
                WebkitMaskImage: "linear-gradient(to bottom, #000 55%, transparent 100%)",
                maskImage: "linear-gradient(to bottom, #000 55%, transparent 100%)",
            }}
        >
            {extraShots[0] && !failedExtras[0] && (
                <motion.div
                    {...motionProps({ opacity: 0, x: isPortrait ? 52 : 28, y: 20, scale: 0.9 }, 0.26)}
                    className="absolute inset-0 z-0 pointer-events-none"
                >
                    <img
                        src={extraShots[0]}
                        alt=""
                        aria-hidden="true"
                        loading="lazy"
                        draggable={false}
                        onError={() => setFailedExtras((p) => ({ ...p, 0: true }))}
                        style={sideShadow}
                        className={
                            isPortrait
                                ? "absolute inset-x-0 top-0 mx-auto h-[132%] w-auto max-w-[52%] object-contain object-top origin-top rounded-3xl md:rounded-2xl pointer-events-none select-none scale-[0.83] -translate-x-[72%] sm:-translate-x-[82%] translate-y-7 sm:translate-y-9 -rotate-3 opacity-75 brightness-85"
                                : "absolute inset-0 w-full rounded-3xl md:rounded-2xl pointer-events-none select-none scale-[0.94] -translate-x-10 sm:-translate-x-14 translate-y-4 sm:translate-y-5 opacity-45 brightness-75"
                        }
                    />
                </motion.div>
            )}
            {extraShots[1] && !failedExtras[1] && (
                <motion.div
                    {...motionProps({ opacity: 0, x: isPortrait ? -52 : -28, y: 20, scale: 0.9 }, 0.34)}
                    className="absolute inset-0 z-0 pointer-events-none"
                >
                    <img
                        src={extraShots[1]}
                        alt=""
                        aria-hidden="true"
                        loading="lazy"
                        draggable={false}
                        onError={() => setFailedExtras((p) => ({ ...p, 1: true }))}
                        style={sideShadow}
                        className={
                            isPortrait
                                ? "absolute inset-x-0 top-0 mx-auto h-[132%] w-auto max-w-[52%] object-contain object-top origin-top rounded-3xl md:rounded-2xl pointer-events-none select-none scale-[0.83] translate-x-[72%] sm:translate-x-[82%] translate-y-7 sm:translate-y-9 rotate-3 opacity-75 brightness-85"
                                : "absolute inset-0 w-full rounded-3xl md:rounded-2xl pointer-events-none select-none scale-[0.94] translate-x-10 sm:translate-x-14 translate-y-4 sm:translate-y-5 opacity-35 brightness-75"
                        }
                    />
                </motion.div>
            )}
            {preview && !heroError ? (
                <motion.div
                    {...motionProps({ opacity: 0, x: 0, y: 22, scale: 0.95 }, 0.14)}
                    className="relative z-10 w-full h-full pointer-events-none"
                >
                    <img
                        ref={heroRef}
                        src={preview}
                        onLoad={(e) => setIsPortrait(e.currentTarget.naturalHeight > e.currentTarget.naturalWidth)}
                        style={heroShadow}
                        className={`pointer-events-none select-none rounded-3xl md:rounded-2xl ${imageClassName} ${
                            isPortrait
                                ? `h-[155%] w-auto max-w-[72%] mx-auto object-contain object-top origin-top ${
                                      extraShots.length === 1 ? "translate-x-8 sm:translate-x-10" : ""
                                  }`
                                : "w-full h-full object-cover object-top"
                        }`}
                        alt={alt}
                        loading="lazy"
                        draggable={false}
                        onError={() => setHeroError(true)}
                    />
                </motion.div>
            ) : (
                <div className="relative z-10 w-full h-full rounded-3xl md:rounded-2xl bg-stone-950/70 border border-white/10 flex flex-col items-center justify-center gap-2 text-stone-500 p-4 text-center select-none">
                    <Icon icon="solar:gallery-wide-linear" width="28" />
                    <span className="text-sm font-medium">
                        {heroError ? "Preview image unavailable" : "Upload thumbnail in Media tab to preview"}
                    </span>
                </div>
            )}
            <div
                aria-hidden="true"
                onContextMenu={(e) => e.preventDefault()}
                onDragStart={(e) => e.preventDefault()}
                className="absolute inset-0 z-20 select-none"
            />
        </div>
    );
};

export default ProjectPreviewStage;
