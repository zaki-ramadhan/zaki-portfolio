/* eslint-disable react/prop-types */
import { Icon } from "@iconify-icon/react";

const CertificateSkillsInput = ({
    formData,
    tagInput,
    setTagInput,
    isSkillOpen,
    setIsSkillOpen,
    activeIdx,
    setActiveIdx,
    skillDropdownRef,
    isDuplicate,
    showCreate,
    filteredSkills,
    addSkill,
    removeSkill,
    handleKeyDown,
}) => (
    <div className="space-y-2 relative" ref={skillDropdownRef}>
        <div className="flex justify-between items-center px-1">
            <label className="text-sm text-stone-400 font-medium">Skills / Topics</label>
            {isDuplicate && (
                <span className="text-sm font-medium text-amber-400 flex items-center gap-1">
                    <Icon icon="solar:danger-triangle-bold" width="12" /> Already added
                </span>
            )}
            {!isDuplicate && tagInput.trim() && !showCreate && (
                <span className="text-sm font-medium text-emerald-500 flex items-center gap-1">
                    <Icon icon="solar:check-circle-bold" width="12" /> Exists
                </span>
            )}
        </div>

        <div className="relative">
            <input
                value={tagInput}
                onChange={(e) => { setTagInput(e.target.value); setIsSkillOpen(true); setActiveIdx(0); }}
                onFocus={() => setIsSkillOpen(true)}
                onKeyDown={handleKeyDown}
                className={`w-full bg-stone-900 rounded-xl p-3.5 pr-10 border outline-none transition-all text-sm ${
                    isDuplicate
                        ? "border-amber-500/40 ring-4 ring-amber-500/10"
                        : "border-stone-600/75 focus:border-additional/60 focus:ring-4 focus:ring-additional/15"
                }`}
                placeholder="Type skill and press Enter…"
                autoComplete="off"
            />
            <div className="absolute right-3.5 top-1/2 -translate-y-1/2 text-stone-400">
                <Icon icon="solar:tag-linear" width="18" />
            </div>

            {isSkillOpen && (showCreate || filteredSkills.length > 0) && (
                <div className="absolute z-50 top-[110%] left-0 w-full bg-stone-900 border border-white/10 rounded-xl shadow-2xl overflow-hidden animate-in fade-in slide-in-from-top-1 duration-200">
                    <div className="max-h-52 overflow-y-auto scrollbar-hide">
                        {showCreate && (
                            <button
                                type="button"
                                onClick={() => addSkill(tagInput)}
                                onMouseEnter={() => setActiveIdx(0)}
                                className={`w-full text-left px-4 py-3 text-sm flex items-center gap-3 transition-colors cursor-pointer ${
                                    activeIdx === 0 ? "bg-additional/10 text-additional" : "text-stone-300"
                                }`}
                            >
                                <Icon icon="lucide:plus" className="text-additional shrink-0" width="18" />
                                <div className="flex flex-col">
                                    <span className="font-medium">Create: &quot;{tagInput.trim()}&quot;</span>
                                    <span className="text-sm opacity-60">Add as new skill</span>
                                </div>
                            </button>
                        )}
                        {filteredSkills.length > 0 && (
                            <>
                                <div className="px-4 py-2 text-sm text-stone-400 font-medium bg-stone-950/50 border-y border-white/5">
                                    Previously used
                                </div>
                                {filteredSkills.map((skill, idx) => {
                                    const displayIdx = showCreate ? idx + 1 : idx;
                                    return (
                                        <button
                                            key={idx}
                                            type="button"
                                            onClick={() => addSkill(skill)}
                                            onMouseEnter={() => setActiveIdx(displayIdx)}
                                            className={`w-full text-left px-4 py-3 text-sm flex items-center justify-between transition-colors cursor-pointer ${
                                                displayIdx === activeIdx ? "bg-white/5 text-white" : "text-stone-400"
                                            }`}
                                        >
                                            <div className="flex items-center gap-3">
                                                <Icon icon="solar:history-linear" width="16" className="opacity-40" />
                                                <span className="font-medium">{skill}</span>
                                            </div>
                                            {(formData.skills || []).includes(skill) && (
                                                <Icon icon="solar:check-read-linear" width="18" className="text-emerald-500" />
                                            )}
                                        </button>
                                    );
                                })}
                            </>
                        )}
                    </div>
                </div>
            )}
        </div>

        {(formData.skills || []).length > 0 && (
            <div className="flex flex-wrap gap-2 pt-1">
                {formData.skills.map((skill, i) => (
                    <span
                        key={i}
                        className="inline-flex items-center gap-1.5 text-sm font-medium leading-none px-4 py-2 rounded-xl bg-stone-800 border border-white/5 text-stone-300 animate-in zoom-in duration-200"
                    >
                        <span>{skill}</span>
                        <button
                            type="button"
                            onClick={() => removeSkill(i)}
                            className="inline-flex items-center justify-center shrink-0 text-stone-500 hover:text-red-400 transition-colors cursor-pointer"
                        >
                            <Icon icon="lucide:x" width="14" className="block" />
                        </button>
                    </span>
                ))}
            </div>
        )}
    </div>
);

export default CertificateSkillsInput;

