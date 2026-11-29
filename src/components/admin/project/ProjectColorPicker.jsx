/* eslint-disable react/prop-types */
const isDarkHex = (hex = "") => {
    const clean = hex.replace("#", "");
    if (clean.length !== 6) return false;
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    return luminance < 0.55;
};

const ColorPickerField = ({ label, value, onChange }) => (
    <div className="flex items-center justify-between gap-3 bg-stone-900/50 border border-white/10 rounded-xl px-3 py-2.5">
        <div className="min-w-0">
            <span className="block text-sm text-stone-400 font-medium">{label}</span>
            <input
                type="text"
                value={value}
                onChange={(e) => onChange(e.target.value)}
                className="bg-transparent border-none outline-none text-sm font-mono text-white p-0 w-20 focus:text-additional transition-colors"
            />
        </div>
        <div className="w-10 h-10 rounded-xl border border-white/10 shadow-inner relative overflow-hidden shrink-0">
            <input
                type="color"
                value={/^#[0-9A-Fa-f]{6}$/.test(value) ? value : "#1c1917"}
                onChange={(e) => onChange(e.target.value)}
                className="absolute inset-[-50%] w-[200%] h-[200%] cursor-pointer"
            />
        </div>
    </div>
);

const ProjectColorPicker = ({ colors = {}, onChange }) => {
    const bgFrom = colors.customBgFrom || "#292524";
    const bgTo = colors.customBgTo || "#09090b";
    const titleHex = colors.customTitleHex || (colors.titleColor === "text-primary" ? "#1c1917" : "#ffffff");

    const updateCustom = (patch) => {
        const nextTitleHex = patch.customTitleHex ?? titleHex;
        onChange({
            ...colors,
            customBgFrom: patch.customBgFrom ?? bgFrom,
            customBgTo: patch.customBgTo ?? bgTo,
            customTitleHex: nextTitleHex,
            titleColor: isDarkHex(nextTitleHex) ? "text-primary" : "text-white",
        });
    };

    return (
        <div className="space-y-2.5 pt-2 border-t border-white/5">
            <label className="block text-sm text-stone-400 font-medium ml-1">Custom Color Picker</label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <ColorPickerField
                    label="BG Start"
                    value={bgFrom}
                    onChange={(val) => updateCustom({ customBgFrom: val })}
                />
                <ColorPickerField
                    label="BG End"
                    value={bgTo}
                    onChange={(val) => updateCustom({ customBgTo: val })}
                />
                <ColorPickerField
                    label="Text / Accent"
                    value={titleHex}
                    onChange={(val) => updateCustom({ customTitleHex: val })}
                />
            </div>
        </div>
    );
};

export default ProjectColorPicker;

