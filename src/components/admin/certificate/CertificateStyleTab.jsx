/* eslint-disable react/prop-types */
import CertificateStylePreview from "./CertificateStylePreview";

const PRESET_COLORS = [
    "#61DAFB", "#F7DF1E", "#3178C6", "#41B883", "#F06529", 
    "#264DE4", "#764ABC", "#38BDF8", "#FF3E00", "#007ACC",
    "#EA4335", "#4285F4", "#FBBC05", "#34A853", "#10B981",
    "#8B5CF6", "#F43F5E", "#F59E0B"
];

const CertificateStyleTab = ({ formData, onInputChange, usedColors = [], certificateFile, previewUrl }) => {
    // Sort used colors to show latest first (assumed by reverse order of suggestions)
    const historyColors = usedColors.slice().reverse().slice(0, 7);

    const setColor = (hex) => {
        onInputChange({ target: { name: "color", value: hex } });
    };

    return (
        <div className="space-y-6 animate-in slide-in-from-right duration-300">
        <CertificateStylePreview
            formData={formData}
            certificateFile={certificateFile}
            previewUrl={previewUrl}
        />

        {/* Unified Branding Color */}
        <div className="space-y-7">
            <div className="flex justify-between items-center px-1">
                <label className="text-sm text-stone-400 font-medium ml-1">Theme Color</label>
                <div className="flex items-center gap-4">
                    <div className="flex flex-col items-end">
                        <span className="text-sm text-stone-500 font-medium mb-1">Color value</span>
                        <input 
                            type="text"
                            value={formData.color}
                            onChange={(e) => setColor(e.target.value)}
                            className="bg-transparent border-none outline-none text-right text-sm font-mono text-white p-0 w-20 focus:text-additional transition-colors"
                        />
                    </div>
                    <div className="w-11 h-11 rounded-xl border border-white/10 shadow-inner relative overflow-hidden">
                        <input
                            type="color"
                            value={formData.color}
                            onChange={(e) => setColor(e.target.value)}
                            className="absolute inset-[-50%] w-[200%] h-[200%] cursor-pointer"
                        />
                    </div>
                </div>
            </div>

            {/* Recently Used */}
            {historyColors.length > 0 && (
                <div>
                    <label className="text-sm text-stone-400 font-medium ml-1 block mb-2">Recently used</label>
                    <div className="flex flex-wrap gap-2.5 px-1">
                        {historyColors.map((hex, i) => (
                            <button
                                key={`hist-${i}`}
                                type="button"
                                onClick={() => setColor(hex)}
                                className={`w-8 h-8 rounded-lg border transition-all hover:scale-110 active:scale-95 ${formData.color === hex ? 'border-white ring-2 ring-emerald-500/50' : 'border-white/5'}`}
                                style={{ backgroundColor: hex }}
                            />
                        ))}
                    </div>
                </div>
            )}

            {/* Preset Palettes */}
            <div>
                <label className="text-sm text-stone-400 font-medium ml-1 block mb-2">Preset palettes</label>
                <div className="grid grid-cols-6 sm:grid-cols-9 gap-2.5 px-1">
                    {PRESET_COLORS.map((hex, i) => (
                        <button
                            key={`preset-${i}`}
                            type="button"
                            onClick={() => setColor(hex)}
                            className={`aspect-square rounded-lg border transition-all hover:scale-110 active:scale-95 ${formData.color === hex ? 'border-white ring-2 ring-emerald-500/50 scale-110' : 'border-white/5'}`}
                            style={{ backgroundColor: hex }}
                            aria-label={`Select color ${hex}`}
                        />
                    ))}
                </div>
            </div>
        </div>
        </div>
    );
};

export default CertificateStyleTab;
