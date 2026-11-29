/* eslint-disable react/prop-types */
import { useTranslation } from "react-i18next";
import ExtractFeaturesButton from "./ExtractFeaturesButton";
import AutoResizeTextarea from "../../ui/AutoResizeTextarea";
import BilingualLabel from "../ui/BilingualLabel";

const stripBullet = (line = "") => line.replace(/^\s*[-•*]\s?/, "");

const parseLinesToList = (text = "") => {
    const rawLines = text.split(/\r?\n/);
    const cleaned = [];
    for (const raw of rawLines) {
        if (raw.trim() === "-" && cleaned.length > 0) continue;
        cleaned.push(stripBullet(raw));
    }
    return cleaned.length > 0 ? cleaned : [];
};

const formatListToBulletedText = (list = []) => {
    if (!Array.isArray(list) || list.length === 0) return "";
    if (list.length === 1 && !list[0]) return "";
    return list.map((line) => `- ${stripBullet(line)}`).join("\n");
};

const ProjectFeaturesField = ({ formData, formLang, onInputChange, repoUrl, showNotify }) => {
    const { t } = useTranslation();
    const isEn = formLang === "en";
    const fieldName = isEn ? "features_en" : "features_id";
    const otherFieldName = isEn ? "features_id" : "features_en";
    const activeList = Array.isArray(formData[fieldName]) ? formData[fieldName] : [];
    const activeText = formatListToBulletedText(activeList);
    const pointCount = activeList.map((l) => String(l || "").trim()).filter(Boolean).length;

    const handleChange = (e) => {
        const value = e.target.value;
        const nextList = value.trim() === "" ? [] : parseLinesToList(value);
        onInputChange({ target: { name: fieldName, value: nextList } });
    };

    return (
        <div className="space-y-2">
            <div className="flex items-center justify-between gap-2 px-1">
                <BilingualLabel
                    label={t("admin.projects.fields.features")}
                    lang={formLang}
                    countText={pointCount > 0 ? String(pointCount) : ""}
                />
                <ExtractFeaturesButton
                    repoUrl={repoUrl}
                    formLang={formLang}
                    onExtracted={(features) => {
                        onInputChange({ target: { name: fieldName, value: features } });
                        onInputChange({ target: { name: otherFieldName, value: [] } });
                    }}
                    onNotify={showNotify}
                />
            </div>
            <AutoResizeTextarea
                name={fieldName}
                value={activeText}
                onChange={handleChange}
                rows={4}
                className="w-full bg-stone-800/40 rounded-xl p-3.5 border border-stone-600/75 focus:border-additional/60 focus:ring-4 focus:ring-additional/15 outline-none transition-all placeholder:text-stone-400 text-sm font-medium leading-relaxed"
                placeholder={t("admin.projects.fields.featuresPlaceholder")}
            />
        </div>
    );
};

export default ProjectFeaturesField;

