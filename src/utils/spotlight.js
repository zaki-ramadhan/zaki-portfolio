export const handleSpotlightMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--spot-x", `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty("--spot-y", `${e.clientY - rect.top}px`);
};

export const getSpotlightColor = (color, alpha = 0.18) => {
    if (!color) return `rgba(196, 177, 172, ${alpha})`;
    if (color.startsWith("#")) {
        const hex = color.slice(1);
        const full = hex.length === 3 ? hex.split("").map(c => c + c).join("") : hex;
        const num = parseInt(full, 16);
        if (!Number.isNaN(num)) {
            return `rgba(${(num >> 16) & 255}, ${(num >> 8) & 255}, ${num & 255}, ${alpha})`;
        }
    }
    if (color.startsWith("rgba")) {
        return color.replace(/[\d.]+\)$/, `${alpha})`);
    }
    return `rgba(196, 177, 172, ${alpha})`;
};

