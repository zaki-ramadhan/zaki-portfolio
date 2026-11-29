/* eslint-disable react/prop-types */
import { useTranslation } from "react-i18next";
import AiTranslateButton from "../inputs/AiTranslateButton";
import AutoResizeTextarea from "../../ui/AutoResizeTextarea";
import BilingualLabel from "../ui/BilingualLabel";
import { MAX_HIGHLIGHTS, MAX_HIGHLIGHT_LEN } from "../../../utils/experienceValidation";

const stripBullet = (line = "") => line.replace(/^\s*[-•*]\s?/, "");

const parseLinesToList = (text = "") => {
    const rawLines = text.split(/\r?\n/);
    const cleaned = [];
    for (const raw of rawLines) {
        if (raw.trim() === "-" && cleaned.length > 0) continue;
        cleaned.push(stripBullet(raw).slice(0, MAX_HIGHLIGHT_LEN));
        if (cleaned.length >= MAX_HIGHLIGHTS) break;
    }
    return cleaned.length > 0 ? cleaned : [""];
};

const formatListToBulletedText = (list = [""]) => {
    if (list.length === 1 && !list[0]) return "";
    return list.map((line) => `- ${stripBullet(line)}`).join("\n");
};

const ExperienceHighlightsField = ({ formData, setFormData, isEn, inputClass, showNotify }) => {
    const { t } = useTranslation();
    const highlightsEn = Array.isArray(formData.highlights_en) ? formData.highlights_en : [""];
    const highlightsId = Array.isArray(formData.highlights_id) ? formData.highlights_id : [""];
    const activeList = isEn ? highlightsEn : highlightsId;
    const activeText = formatListToBulletedText(activeList);
    const activePlainText = activeList.map(stripBullet).filter(Boolean).join("\n");
    const pointCount = activeList.map((l) => l.trim()).filter(Boolean).length;

    const handleHighlightsChange = (e) => {
        const key = isEn ? "highlights_en" : "highlights_id";
        if (e.target.value.split(/\r?\n/).length > MAX_HIGHLIGHTS) {
            showNotify?.(`Maximum ${MAX_HIGHLIGHTS} responsibility points allowed`, "error");
        }
        setFormData((prev) => ({
            ...prev,
            [key]: e.target.value.trim() === "" ? [""] : parseLinesToList(e.target.value),
        }));
    };

    return (
        <div className="space-y-2">
            <div className="flex items-center justify-between gap-2 px-1">
                <BilingualLabel
                    label={t("admin.experiences.fields.responsibilities")}
                    lang={isEn ? "en" : "id"}
                    countText={`${pointCount}/${MAX_HIGHLIGHTS}`}
                    required
                />
                <AiTranslateButton
                    sourceText={activePlainText}
                    sourceLang={isEn ? "en" : "id"}
                    targetLangs={[isEn ? "id" : "en"]}
                    context="Work experience bullet points separated by newlines; keep one point per line"
                    onNotify={showNotify}
                    onTranslated={(tr) => {
                        const targetKey = isEn ? "id" : "en";
                        const fieldName = isEn ? "highlights_id" : "highlights_en";
                        if (tr?.[targetKey]) {
                            setFormData((p) => ({
                                ...p,
                                [fieldName]: parseLinesToList(tr[targetKey]),
                            }));
                        }
                    }}
                />
            </div>
            <AutoResizeTextarea
                rows={4}
                value={activeText}
                onChange={handleHighlightsChange}
                required={isEn}
                placeholder={
                    isEn
                        ? "- One responsibility per line (press Enter for new point, max 4 points)..."
                        : "- Satu tanggung jawab per baris (tekan Enter untuk poin baru, maks 4 poin)..."
                }
                className={`${inputClass} leading-relaxed`}
            />
            <p className="text-xs text-stone-500 px-1">
                Press Enter for a new point (max {MAX_HIGHLIGHTS} points, {MAX_HIGHLIGHT_LEN} chars/point).
            </p>
        </div>
    );
};

export default ExperienceHighlightsField;

