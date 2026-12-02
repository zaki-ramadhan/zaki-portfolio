/* eslint-disable react/prop-types */
const normalizeTechSlug = (icon = "") => {
    const trimmed = icon.trim();
    if (!trimmed.includes(":")) return trimmed;
    return trimmed.split(":").pop().replace(/-icon$/, "");
};

const TechLogo = ({ icon, className = "w-6 h-6", style }) => {
    if (!icon) return null;
    const slug = normalizeTechSlug(icon);

    return (
        <img
            key={slug}
            src={`${import.meta.env.BASE_URL}tech-icons/${slug}.svg`}
            alt={slug}
            loading="lazy"
            decoding="async"
            draggable={false}
            onError={(e) => {
                e.currentTarget.style.visibility = "hidden";
            }}
            className={`shrink-0 object-contain select-none ${className}`}
            style={style}
        />
    );
};

export default TechLogo;

