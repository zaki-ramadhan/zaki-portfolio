/* eslint-disable react/prop-types */
import { motion, useReducedMotion } from "motion/react";

const FadeContent = ({
    children,
    className = "",
    blur = true,
    duration = 1.05,
    delay = 0,
    initialOpacity = 0,
    scale = 0.98,
    immediate = false,
}) => {
    const shouldReduceMotion = useReducedMotion();

    if (shouldReduceMotion) {
        return <div className={className}>{children}</div>;
    }

    return (
        <motion.div
            className={className}
            initial={{
                opacity: initialOpacity,
                scale,
                filter: blur ? "blur(6px)" : "blur(0px)",
            }}
            {...(immediate
                ? { animate: { opacity: 1, scale: 1, filter: "blur(0px)" } }
                : {
                      whileInView: { opacity: 1, scale: 1, filter: "blur(0px)" },
                      viewport: { once: true, amount: 0.15 },
                  })}
            transition={{
                duration,
                delay,
                ease: [0.33, 1, 0.68, 1],
            }}
        >
            {children}
        </motion.div>
    );
};

export default FadeContent;

