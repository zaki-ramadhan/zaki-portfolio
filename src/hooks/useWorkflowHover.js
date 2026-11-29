import { useCallback } from "react";

export const useWorkflowHover = () => {
    const handleMouseMove = useCallback((e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const px = (x / rect.width - 0.5) * 2;
        const py = (y / rect.height - 0.5) * 2;

        e.currentTarget.style.setProperty("--spot-x", `${x}px`);
        e.currentTarget.style.setProperty("--spot-y", `${y}px`);
        e.currentTarget.style.setProperty("--tilt-x", `${(-py * 4.5).toFixed(2)}deg`);
        e.currentTarget.style.setProperty("--tilt-y", `${(px * 4.5).toFixed(2)}deg`);
    }, []);

    const handleMouseLeave = useCallback((e) => {
        e.currentTarget.style.setProperty("--tilt-x", "0deg");
        e.currentTarget.style.setProperty("--tilt-y", "0deg");
    }, []);

    return { handleMouseMove, handleMouseLeave };
};
