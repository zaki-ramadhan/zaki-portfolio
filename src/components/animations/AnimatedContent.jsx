/* eslint-disable react/prop-types */
import { motion, useReducedMotion } from "motion/react";

const AnimatedContent = ({
    children,
    className = "",
    distance = 24,
    direction = "vertical",
    reverse = false,
    duration = 1.0,
    delay = 0,
    initialOpacity = 0,
    scale = 1,
    immediate = false,
}) => {
    const shouldReduceMotion = useReducedMotion();

    if (shouldReduceMotion) {
        return <div className={className}>{children}</div>;
    }

    const offset = reverse ? -distance : distance;
    const axisProps = direction === "horizontal" ? { x: offset } : { y: offset };

    return (
        <motion.div
            className={className}
            initial={{ opacity: initialOpacity, scale, ...axisProps }}
            {...(immediate
                ? { animate: { opacity: 1, scale: 1, x: 0, y: 0 } }
                : {
                      whileInView: { opacity: 1, scale: 1, x: 0, y: 0 },
                      viewport: { once: true, amount: 0.12 },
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

export default AnimatedContent;

