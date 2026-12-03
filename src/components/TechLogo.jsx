/* eslint-disable react/prop-types */
const SLUG_ALIASES = {
    javascript: "js",
    ts: "typescript",
    tailwind: "tailwindcss",
    "tailwind-css": "tailwindcss",
    node: "nodejs",
    vue: "vuejs",
    next: "nextjs",
    nuxt: "nuxtjs",
    express: "expressjs",
    postgres: "postgresql",
    mongo: "mongodb",
    vite: "vitejs",
};

const normalizeTechSlug = (icon = "") => {
    const trimmed = icon.trim().toLowerCase();
    const raw = trimmed.includes(":") ? trimmed.split(":").pop().replace(/-icon$/, "") : trimmed;
    return SLUG_ALIASES[raw] || raw;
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

