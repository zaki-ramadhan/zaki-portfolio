/* eslint-disable react/prop-types */
const DotGridReveal = ({ groupClass = "group-hover/item:opacity-100", radius = 190 }) => (
    <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 opacity-0 ${groupClass} transition-opacity duration-300 z-0`}
        style={{
            backgroundImage: "radial-gradient(rgba(255, 255, 255, 0.22) 1px, transparent 1px)",
            backgroundSize: "14px 14px",
            WebkitMaskImage: `radial-gradient(${radius}px circle at var(--spot-x, 50%) var(--spot-y, 50%), #000 10%, transparent 80%)`,
            maskImage: `radial-gradient(${radius}px circle at var(--spot-x, 50%) var(--spot-y, 50%), #000 10%, transparent 80%)`,
        }}
    />
);

export default DotGridReveal;

