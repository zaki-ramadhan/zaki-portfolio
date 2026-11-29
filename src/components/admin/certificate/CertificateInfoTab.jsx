/* eslint-disable react/prop-types */
import { useState, useRef, useEffect } from "react";
import { useTranslation } from "react-i18next";
import ComboInput from "../inputs/ComboInput";
import CustomSelect from "../inputs/CustomSelect";
import CertificateSkillsInput from "./CertificateSkillsInput";
import { getCertificateMonthOptions } from "../../../utils/certificateDates";

const CertificateInfoTab = ({ formData, onInputChange, errors, isUrl, suggestions, certSuggestions }) => {
    const { t, i18n } = useTranslation();
    const monthOptions = getCertificateMonthOptions(i18n.language);
    const [tagInput, setTagInput] = useState("");
    const [isSkillOpen, setIsSkillOpen] = useState(false);
    const [activeIdx, setActiveIdx] = useState(0);
    const skillDropdownRef = useRef(null);
    const validFromEditedRef = useRef(
        Boolean(formData.id && (!formData.validFrom || String(formData.validFrom) !== String(formData.date)))
    );
    const validUntilEditedRef = useRef(
        Boolean(formData.id && (!formData.validUntil || String(formData.validUntil) !== String(formData.date)))
    );

    useEffect(() => {
        validFromEditedRef.current = Boolean(
            formData.id && (!formData.validFrom || String(formData.validFrom) !== String(formData.date))
        );
        validUntilEditedRef.current = Boolean(
            formData.id && (!formData.validUntil || String(formData.validUntil) !== String(formData.date))
        );
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [formData.id]);

    const issuedYear = Math.max(2023, Number(formData.date) || 2023);
    const minValidUntil = Math.max(issuedYear, Number(formData.validFrom) || issuedYear);

    const handleYearChange = (e) => {
        const val = e.target.value;
        onInputChange(e);
        if (!validFromEditedRef.current) {
            onInputChange({ target: { name: "validFrom", value: val } });
        }
        if (!validUntilEditedRef.current) {
            onInputChange({ target: { name: "validUntil", value: val } });
        }
    };

    const allSkillSuggestions = certSuggestions?.skills || [];

    const filteredSkills = allSkillSuggestions.filter(s =>
        s.toLowerCase().includes(tagInput.toLowerCase()) &&
        !(formData.skills || []).includes(s)
    );
    const exactMatch = allSkillSuggestions.find(s => s.toLowerCase() === tagInput.trim().toLowerCase());
    const isDuplicate = (formData.skills || []).some(s => s.toLowerCase() === tagInput.trim().toLowerCase());
    const showCreate = tagInput.trim().length > 0 && !exactMatch && !isDuplicate;
    const totalItems = (showCreate ? 1 : 0) + filteredSkills.length;

    useEffect(() => {
        const handleClickOutside = (e) => {
            if (skillDropdownRef.current && !skillDropdownRef.current.contains(e.target)) {
                setIsSkillOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const addSkill = (value) => {
        const trimmed = value?.trim().replace(/,$/, "");
        if (!trimmed || (formData.skills || []).includes(trimmed)) return;
        onInputChange({ target: { name: "skills", value: [...formData.skills, trimmed] } });
        setTagInput("");
        setIsSkillOpen(false);
    };

    const removeSkill = (index) => {
        onInputChange({ target: { name: "skills", value: (formData.skills || []).filter((_, i) => i !== index) } });
    };

    const handleKeyDown = (e) => {
        if (!isSkillOpen) {
            if (e.key === "Enter" || e.key === ",") { e.preventDefault(); addSkill(tagInput); }
            return;
        }
        if (e.key === "ArrowDown") { e.preventDefault(); setActiveIdx(p => Math.min(p + 1, totalItems - 1)); }
        else if (e.key === "ArrowUp") { e.preventDefault(); setActiveIdx(p => Math.max(p - 1, 0)); }
        else if (e.key === "Enter" || e.key === ",") {
            e.preventDefault();
            if (showCreate && activeIdx === 0) addSkill(tagInput);
            else {
                const idx = showCreate ? activeIdx - 1 : activeIdx;
                if (filteredSkills[idx]) addSkill(filteredSkills[idx]);
            }
        } else if (e.key === "Escape") { setIsSkillOpen(false); }
    };

    return (
        <div className="space-y-5 animate-in slide-in-from-left duration-300">
            {/* Title */}
            <div className="space-y-2">
                <label className="block text-sm text-stone-400 font-medium ml-1">
                    Certificate Title<span className="text-red-500">*</span>
                </label>
                <input
                    name="title"
                    value={formData.title || ''}
                    onChange={onInputChange}
                    className={`w-full bg-stone-800/40 rounded-xl p-3.5 border focus:ring-4 outline-none transition-all text-sm ${
                        errors.title ? 'border-red-500/50 ring-red-500/10 animate-shake' : 'border-white/10 focus:border-additional/30 focus:ring-additional/5'
                    }`}
                    placeholder="e.g. React Web Developer"
                />
            </div>

            {/* Organizer + Month & Year */}
            <div className="space-y-4">
                <div className="space-y-2">
                    <label className="block text-sm text-stone-400 font-medium ml-1">Organizer</label>
                    <input
                        name="issuer"
                        value={formData.issuer || ''}
                        onChange={onInputChange}
                        className="w-full bg-stone-800/40 rounded-xl p-3.5 border border-white/10 outline-none text-sm focus:border-additional/30 focus:ring-4 focus:ring-additional/5 transition-all"
                        placeholder="e.g. Dicoding"
                    />
                </div>
                <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <label className="block text-sm text-stone-400 font-medium ml-1">
                            {t("admin.certificates.fields.month")}
                        </label>
                        <CustomSelect
                            name="month"
                            value={formData.month || ''}
                            onChange={onInputChange}
                            options={monthOptions}
                            placeholder={t("admin.certificates.fields.monthPlaceholder")}
                        />
                    </div>
                    <div className="space-y-2">
                        <div className="flex justify-between items-center px-1">
                            <label className="text-sm text-stone-400 font-medium">
                                {t("admin.certificates.fields.year")}<span className="text-red-500">*</span>
                            </label>
                            {formData.date && (
                                <span className={`text-sm font-medium ${(Number(formData.date) >= 2023 && Number(formData.date) <= 2100) ? 'text-emerald-500' : 'text-red-500'}`}>
                                    {(Number(formData.date) >= 2023 && Number(formData.date) <= 2100) ? '✓ Valid' : '⚠ Min 2023'}
                                </span>
                            )}
                        </div>
                        <input
                            name="date"
                            type="number"
                            min="2023"
                            max="2100"
                            value={formData.date || ''}
                            onChange={handleYearChange}
                            onBlur={(e) => {
                                const val = e.target.value;
                                const nextYear = val !== "" && Number(val) < 2023 ? "2023" : val;
                                if (nextYear !== val) {
                                    onInputChange({ target: { name: "date", value: nextYear } });
                                }
                                const nextYearNum = Math.max(2023, Number(nextYear) || 2023);
                                if (nextYear && (!validFromEditedRef.current || (formData.validFrom && Number(formData.validFrom) < nextYearNum))) {
                                    onInputChange({ target: { name: "validFrom", value: String(nextYearNum) } });
                                }
                                if (nextYear && (!validUntilEditedRef.current || (formData.validUntil && Number(formData.validUntil) < nextYearNum))) {
                                    onInputChange({ target: { name: "validUntil", value: String(nextYearNum) } });
                                }
                            }}
                            className={`w-full bg-stone-800/40 rounded-xl p-3.5 border focus:ring-4 outline-none transition-all text-sm [appearance:textfield] ${
                                formData.date && (Number(formData.date) < 2023 || Number(formData.date) > 2100)
                                    ? 'border-red-500/30 focus:border-red-500/50 focus:ring-red-500/5'
                                    : 'border-stone-600/75 focus:border-additional/60 focus:ring-additional/15'
                            }`}
                            placeholder={`e.g. ${new Date().getFullYear()}`}
                        />
                    </div>
                </div>
            </div>

            {/* Validity Period */}
            <div className="space-y-2">
                <div className="flex items-center gap-2 ml-1">
                    <label className="text-sm text-stone-400 font-medium">Validity Period</label>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                        name="validFrom"
                        type="number"
                        min={issuedYear}
                        max="2100"
                        value={formData.validFrom || ''}
                        onChange={(e) => {
                            validFromEditedRef.current = true;
                            onInputChange(e);
                        }}
                        onBlur={(e) => {
                            const val = e.target.value;
                            if (val !== "" && Number(val) < issuedYear) {
                                onInputChange({ target: { name: "validFrom", value: String(issuedYear) } });
                            }
                        }}
                        className="w-full bg-stone-800/40 rounded-xl p-3.5 border border-white/10 outline-none text-sm [appearance:textfield] focus:border-additional/30 focus:ring-4 focus:ring-additional/5 transition-all"
                        placeholder={`From (e.g. ${issuedYear})`}
                    />
                    <input
                        name="validUntil"
                        type="number"
                        min={minValidUntil}
                        max="2200"
                        value={formData.validUntil || ''}
                        onChange={(e) => {
                            validUntilEditedRef.current = true;
                            onInputChange(e);
                        }}
                        onBlur={(e) => {
                            const val = e.target.value;
                            if (val !== "" && Number(val) < minValidUntil) {
                                onInputChange({ target: { name: "validUntil", value: String(minValidUntil) } });
                            }
                        }}
                        className="w-full bg-stone-800/40 rounded-xl p-3.5 border border-white/10 outline-none text-sm [appearance:textfield] focus:border-additional/30 focus:ring-4 focus:ring-additional/5 transition-all"
                        placeholder={`Until (e.g. ${minValidUntil + 3})`}
                    />
                </div>
            </div>

            {/* Credential ID */}
            <div className="space-y-2">
                <div className="flex items-center gap-2 ml-1">
                    <label className="text-sm text-stone-400 font-medium">Credential ID</label>
                </div>
                <input
                    name="credentialId"
                    value={formData.credentialId || ''}
                    onChange={onInputChange}
                    className="w-full bg-stone-800/40 rounded-xl p-3.5 border border-white/10 outline-none focus:border-additional/30 focus:ring-4 focus:ring-additional/5 transition-all text-sm font-mono"
                    placeholder="e.g. ABCD1234 or leave blank"
                />
            </div>

            {/* Credential Link */}
            <div className="space-y-2">
                <div className="flex justify-between items-center px-1">
                    <label className="text-sm text-stone-400 font-medium">Credential URL</label>
                    {formData.credentialUrl && (
                        <span className={`text-sm font-medium ${isUrl(formData.credentialUrl) ? 'text-emerald-500' : 'text-red-500'}`}>
                            {isUrl(formData.credentialUrl) ? '✓ Valid' : '⚠ Plain Text'}
                        </span>
                    )}
                </div>
                <input
                    name="credentialUrl"
                    value={formData.credentialUrl || ''}
                    onChange={onInputChange}
                    className={`w-full bg-stone-800/40 rounded-xl p-3.5 border focus:ring-4 outline-none transition-all text-sm ${
                        formData.credentialUrl && !isUrl(formData.credentialUrl)
                            ? 'border-red-500/30 focus:border-red-500/50 focus:ring-red-500/5'
                            : 'border-stone-600/75 focus:border-additional/60 focus:ring-additional/15'
                    }`}
                    placeholder="https://..."
                />
            </div>

            {/* Category */}
            <ComboInput
                label="Category"
                name="category"
                value={formData.category || ''}
                onChange={onInputChange}
                options={certSuggestions?.categories?.length ? certSuggestions.categories : (suggestions.categories || ["Frontend", "Backend", "Cloud", "Tools", "Fundamental"])}
                placeholder="e.g. Frontend"
                required
                error={errors.category}
                normalize={false}
            />

            {/* Skills / Topics */}
            <CertificateSkillsInput
                formData={formData}
                tagInput={tagInput}
                setTagInput={setTagInput}
                isSkillOpen={isSkillOpen}
                setIsSkillOpen={setIsSkillOpen}
                activeIdx={activeIdx}
                setActiveIdx={setActiveIdx}
                skillDropdownRef={skillDropdownRef}
                isDuplicate={isDuplicate}
                showCreate={showCreate}
                filteredSkills={filteredSkills}
                addSkill={addSkill}
                removeSkill={removeSkill}
                handleKeyDown={handleKeyDown}
            />
        </div>
    );
};

export default CertificateInfoTab;
