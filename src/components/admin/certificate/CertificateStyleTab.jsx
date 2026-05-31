/* eslint-disable react/prop-types */
import { useState, useRef, useEffect } from "react";
import { Icon } from "@iconify-icon/react";

const DEFAULT_ICON = "solar:globe-broken";

const PRESET_COLORS = [
    "#61DAFB", "#F7DF1E", "#3178C6", "#41B883", "#F06529", 
    "#264DE4", "#764ABC", "#38BDF8", "#FF3E00", "#007ACC",
    "#EA4335", "#4285F4", "#FBBC05", "#34A853", "#10B981",
    "#8B5CF6", "#F43F5E", "#F59E0B"
];

const CertificateStyleTab = ({ formData, onInputChange, usedIcons = [], usedColors = [] }) => {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [filteredIcons, setFilteredIcons] = useState([]);
    const dropdownRef = useRef(null);

    const iconValue = formData.issuerLogo || "";
    const liveIcon = iconValue.trim() || DEFAULT_ICON;
    const isValidIcon = liveIcon.includes(":");
    
    // Sort used colors to show latest first (assumed by reverse order of suggestions)
    const historyColors = usedColors.slice().reverse().slice(0, 7);

    useEffect(() => {
        if (iconValue.length > 0) {
            const filtered = usedIcons.filter(icon =>
                icon.toLowerCase().includes(iconValue.toLowerCase())
            );
            setFilteredIcons(filtered);
            setIsMenuOpen(filtered.length > 0);
        } else {
            setFilteredIcons(usedIcons.slice(0, 5));
            setIsMenuOpen(false);
        }
    }, [iconValue, usedIcons]);

    useEffect(() => {
        const handleClickOutside = (e) => {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
                setIsMenuOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const handleClear = () => onInputChange({ target: { name: "issuerLogo", value: "" } });
    const handleSelect = (icon) => {
        onInputChange({ target: { name: "issuerLogo", value: icon } });
        setIsMenuOpen(false);
    };

    const setColor = (hex) => {
        onInputChange({ target: { name: "color", value: hex } });
    };

    return (
        <div className="space-y-8 animate-in slide-in-from-right duration-300">
        {/* Unified Branding Color */}
        <div className="space-y-7">
            <div className="flex justify-between items-center px-1">
                <label className="text-sm text-stone-400 font-bold tracking-tight">Theme & Icon Color</label>
                <div className="flex items-center gap-4">
                    <div className="flex flex-col items-end">
                        <span className="text-[10px] font-black text-stone-500 uppercase tracking-widest mb-1">Hex Code</span>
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
                <div className="space-y-4">
                    <span className="text-[10px] font-black text-stone-600 uppercase tracking-widest ml-1">Recently Used</span>
                    <div className="flex flex-wrap gap-2.5 px-1">
                        {historyColors.map((hex, i) => (
                            <button
                                key={`hist-${i}`}
                                type="button"
                                onClick={() => setColor(hex)}
                                className={`w-8 h-8 rounded-lg border transition-all hover:scale-110 active:scale-95 ${formData.color === hex ? 'border-white ring-2 ring-emerald-500/50' : 'border-white/5'}`}
                                style={{ backgroundColor: hex }}
                                title={hex}
                            />
                        ))}
                    </div>
                </div>
            )}

            {/* Preset Palettes */}
            <div className="space-y-4">
                <span className="text-[10px] font-black text-stone-600 uppercase tracking-widest ml-1">Preset Palettes</span>
                <div className="grid grid-cols-9 gap-2.5 px-1">
                    {PRESET_COLORS.map((hex, i) => (
                        <button
                            key={`preset-${i}`}
                            type="button"
                            onClick={() => setColor(hex)}
                            className={`aspect-square rounded-lg border transition-all hover:scale-110 active:scale-95 ${formData.color === hex ? 'border-white ring-2 ring-emerald-500/50 scale-110' : 'border-white/5'}`}
                            style={{ backgroundColor: hex }}
                            title={hex}
                        />
                    ))}
                </div>
            </div>
        </div>

            {/* Certificate Icon Selection */}
            <div className="space-y-4 pt-6 border-t border-white/5" ref={dropdownRef}>
                <div className="flex justify-between items-center px-1">
                    <div className="flex flex-col">
                        <label className="text-sm text-stone-400 font-bold">Issuer Logo / Icon</label>
                        <span className="text-[10px] text-stone-600 font-medium">Auto-colored by theme color</span>
                    </div>
                    <a
                        href="https://icon-sets.iconify.design"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[11px] text-additional/60 hover:text-additional transition-colors flex items-center gap-1 font-bold"
                    >
                        Browse Icons <Icon icon="solar:arrow-right-up-linear" width="12" />
                    </a>
                </div>

                <div className="flex gap-4 items-center">
                    {/* Live Preview */}
                    <div
                        className="w-14 h-14 rounded-2xl flex items-center justify-center border border-white/5 shadow-2xl shrink-0 transition-all duration-500"
                        style={{ backgroundColor: `${formData.color}15` }}
                    >
                        <Icon 
                            icon={isValidIcon ? liveIcon : DEFAULT_ICON} 
                            width="30" 
                            style={{ color: formData.color }} 
                            className="drop-shadow-[0_0_15px_rgba(255,255,255,0.1)]"
                        />
                    </div>

                    {/* Icon Input */}
                    <div className="relative flex-1 group">
                        <input
                            name="issuerLogo"
                            value={iconValue}
                            onChange={(e) => {
                                onInputChange({ target: { name: "issuerLogo", value: e.target.value } });
                                setIsMenuOpen(true);
                            }}
                            onFocus={() => setIsMenuOpen(filteredIcons.length > 0)}
                            placeholder="e.g. logos:react"
                            className="w-full bg-stone-900/60 rounded-xl p-4 pr-12 border border-white/10 outline-none focus:border-additional/40 focus:ring-4 focus:ring-additional/5 transition-all text-sm font-mono placeholder:font-sans placeholder:text-stone-600"
                            autoComplete="off"
                            spellCheck={false}
                        />
                        <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center gap-2">
                            {iconValue && (
                                <button type="button" onClick={handleClear} className="text-stone-600 hover:text-red-400 transition-colors">
                                    <Icon icon="solar:close-circle-bold" width="20" />
                                </button>
                            )}
                            <Icon icon="solar:mask-h-linear" width="20" className={iconValue ? 'text-additional' : 'text-stone-500'} />
                        </div>

                        {/* Suggestions Dropdown */}
                        {isMenuOpen && (
                            <div className="absolute z-50 top-[110%] left-0 w-full bg-stone-900 border border-white/10 rounded-2xl shadow-2xl py-2 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
                                <div className="px-4 py-2 text-[10px] text-stone-600 font-black uppercase tracking-widest">Suggestions</div>
                                {filteredIcons.map((icon, idx) => (
                                    <button
                                        key={idx}
                                        type="button"
                                        onClick={() => handleSelect(icon)}
                                        className="w-full text-left px-4 py-3 text-sm text-stone-400 hover:bg-white/5 hover:text-white transition-colors flex items-center gap-3 cursor-pointer"
                                    >
                                        <Icon icon={icon} className="text-xl" />
                                        <span className="font-mono text-[11px] opacity-70">{icon}</span>
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CertificateStyleTab;
