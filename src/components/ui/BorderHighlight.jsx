/* eslint-disable react/prop-types */
const BorderHighlight = ({ groupClass = "group-hover/step:opacity-100", radius = "rounded-3xl", size = 220 }) => (
    <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 ${radius} p-[1.5px] opacity-0 ${groupClass} transition-opacity duration-300 z-20`}
        style={{
            background: `radial-gradient(${size}px circle at var(--spot-x, 50%) var(--spot-y, 50%), rgba(235, 224, 221, 0.85), transparent 70%)`,
            WebkitMask: "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
            WebkitMaskComposite: "xor",
            maskComposite: "exclude",
        }}
    />
);

export default BorderHighlight;

