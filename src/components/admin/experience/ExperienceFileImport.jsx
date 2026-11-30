/* eslint-disable react/prop-types */
import { useRef, useState } from "react";
import { Icon } from "@iconify-icon/react";
import {
    ACCEPTED_EXPERIENCE_FILES,
    extractExperienceFromFile,
    isExperienceInDatabase,
} from "../../../utils/experienceFileExtractor";

const ExperienceFileImport = ({ existingExperiences = [], onExtracted, showNotify }) => {
    const inputRef = useRef(null);
    const [extracting, setExtracting] = useState(false);
    const [fileName, setFileName] = useState("");
    const [errorMsg, setErrorMsg] = useState("");
    const [detectedItems, setDetectedItems] = useState([]);
    const [selectedIdx, setSelectedIdx] = useState(-1);

    const handleFileChange = async (e) => {
        const file = e.target.files?.[0];
        e.target.value = "";
        if (!file) return;

        setExtracting(true);
        setErrorMsg("");
        setDetectedItems([]);
        setSelectedIdx(-1);
        setFileName(file.name);

        try {
            const items = await extractExperienceFromFile(file);
            if (items.length === 1) {
                onExtracted(items[0]);
                const exists = isExperienceInDatabase(items[0], existingExperiences);
                showNotify?.(exists ? "Auto-filled (already saved)" : "Experience auto-filled from file!");
            } else {
                setDetectedItems(items);
                showNotify?.(`Found ${items.length} experiences. Pick one to fill the form.`);
            }
        } catch (err) {
            const message = err?.message || "Failed to read experience file.";
            setErrorMsg(message);
            showNotify?.(message, "error");
        } finally {
            setExtracting(false);
        }
    };

    const handleClear = (e) => {
        e.stopPropagation();
        setFileName("");
        setErrorMsg("");
        setDetectedItems([]);
        setSelectedIdx(-1);
    };

    const handlePickItem = (item, idx) => {
        setSelectedIdx(idx);
        onExtracted(item);
        showNotify?.(`Filled form: ${item.role_en || item.org}`);
    };

    const labelText = extracting
        ? `Reading ${fileName}…`
        : errorMsg
            ? errorMsg
            : detectedItems.length > 1
                ? `${detectedItems.length} experiences found in ${fileName}`
                : fileName
                    ? `Auto-filled: ${fileName}`
                    : "Auto-fill from PDF, Image, or TXT";

    return (
        <div className="space-y-2.5">
            <input
                ref={inputRef}
                type="file"
                accept={ACCEPTED_EXPERIENCE_FILES}
                onChange={handleFileChange}
                className="hidden"
            />

            <button
                type="button"
                disabled={extracting}
                onClick={() => inputRef.current?.click()}
                className={`w-full flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl border border-dashed text-sm transition-all cursor-pointer disabled:cursor-wait ${
                    errorMsg
                        ? "bg-red-500/5 border-red-500/30 text-red-400"
                        : "bg-stone-900/40 border-white/15 hover:border-additional/40 text-stone-300"
                }`}
            >
                <span className="flex items-center gap-2 min-w-0">
                    {extracting ? (
                        <span className="w-4 h-4 border-2 border-additional/30 border-t-additional rounded-full animate-spin shrink-0" />
                    ) : (
                        <Icon icon="solar:paperclip-bold" width="16" className="text-additional shrink-0" />
                    )}
                    <span className="truncate font-medium">{labelText}</span>
                </span>

                {fileName && !extracting ? (
                    <span
                        role="button"
                        tabIndex={0}
                        onClick={handleClear}
                        onKeyDown={(e) => e.key === "Enter" && handleClear(e)}
                        aria-label="Clear attached file"
                        className="text-stone-400 hover:text-white shrink-0 flex items-center"
                    >
                        <Icon icon="lucide:x" width="16" />
                    </span>
                ) : (
                    <span className="text-sm text-additional font-medium shrink-0">
                        {extracting ? "Scanning…" : "Attach"}
                    </span>
                )}
            </button>

            {detectedItems.length > 1 && (
                <div className="space-y-1.5 max-h-52 overflow-y-auto scrollbar-none">
                    {detectedItems.map((item, idx) => {
                        const exists = isExperienceInDatabase(item, existingExperiences);
                        const isSelected = selectedIdx === idx;
                        const period = item.startYear
                            ? item.isCurrent
                                ? `${item.startYear} - Present`
                                : item.endYear && item.endYear !== item.startYear
                                    ? `${item.startYear} - ${item.endYear}`
                                    : item.startYear
                            : "";
                        const metaParts = [
                            item.org,
                            item.type && item.type.toLowerCase() !== (item.org || "").toLowerCase() ? item.type : "",
                            period,
                        ].filter(Boolean);

                        return (
                            <button
                                key={`${item.role_en}-${idx}`}
                                type="button"
                                onClick={() => handlePickItem(item, idx)}
                                className={`w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                                    isSelected
                                        ? "bg-additional/10 border-additional/40 text-white"
                                        : "bg-stone-900/40 border-white/10 hover:border-white/20 text-stone-300"
                                }`}
                            >
                                <div className="min-w-0">
                                    <p className="text-sm font-medium truncate">{item.role_en || "Untitled Role"}</p>
                                    <p className="text-sm text-stone-400 truncate">
                                        {metaParts.join(" | ")}
                                    </p>
                                </div>
                                <span
                                    className={`text-sm px-2 py-0.5 rounded-lg font-medium border shrink-0 ${
                                        exists
                                            ? "bg-amber-500/10 text-amber-400 border-amber-500/20"
                                            : "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                                    }`}
                                >
                                    {exists ? "Saved" : "New"}
                                </span>
                            </button>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default ExperienceFileImport;
