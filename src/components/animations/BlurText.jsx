/* eslint-disable react/prop-types */
import { motion, useReducedMotion } from "motion/react";

const BlurText = ({
    text = "",
    as = "h2",
    className = "",
    style,
    lang,
    delay = 0,
    stepDelay = 0.08,
    immediate = false,
}) => {
    const shouldReduceMotion = useReducedMotion();
    const words = String(text).split(" ");
    const Tag = motion[as] || motion.h2;

    if (shouldReduceMotion) {
        const StaticTag = as;
        return (
            <StaticTag className={className} style={style} lang={lang}>
                {text}
            </StaticTag>
        );
    }

    return (
        <Tag
            className={className}
            style={style}
            lang={lang}
            initial="hidden"
            {...(immediate
                ? { animate: "visible" }
                : { whileInView: "visible", viewport: { once: true, amount: 0.2 } })}
        >
            {words.map((word, idx) => (
                <motion.span
                    key={`${word}-${idx}`}
                    className="inline-block will-change-[transform,filter,opacity]"
                    variants={{
                        hidden: { opacity: 0, filter: "blur(8px)", y: 12 },
                        visible: {
                            opacity: 1,
                            filter: "blur(0px)",
                            y: 0,
                            transition: {
                                duration: 1.0,
                                delay: delay + idx * stepDelay,
                                ease: [0.33, 1, 0.68, 1],
                            },
                        },
                    }}
                >
                    {word}
                    {idx < words.length - 1 ? "\u00A0" : ""}
                </motion.span>
            ))}
        </Tag>
    );
};

export default BlurText;

