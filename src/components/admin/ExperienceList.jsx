/* eslint-disable react/prop-types */
import { useState, useMemo } from "react";
import { Icon } from "@iconify-icon/react";
import { useTranslation } from "react-i18next";
import ListControls from "./ui/ListControls";
import BorderHighlight from "../ui/BorderHighlight";
import LastUpdatedBadge from "./ui/LastUpdatedBadge";
import ViewOnHomeLink from "./ui/ViewOnHomeLink";
import CvVisibilityToggle from "./CvVisibilityToggle";
import { handleSpotlightMove } from "../../utils/spotlight";
import { getLatestUpdatedId } from "../../utils/adminDates";
import { formatExperiencePeriod, sortExperiencesNewest } from "../../utils/experienceValidation";

const ExperienceList = ({
    experiences = [],
    fetching = false,
    onEdit,
    onDelete,
    onAddNew,
    showNotify,
}) => {
    const { t, i18n } = useTranslation();
    const currentLang = i18n.language === "id" ? "id" : "en";
    const [search, setSearch] = useState("");
    const [sort, setSort] = useState("date-desc");
    const latestUpdatedId = useMemo(() => getLatestUpdatedId(experiences), [experiences]);
    const sortOptions = useMemo(
        () => [
            { value: "date-desc", label: t("admin.sort.date-desc") },
            { value: "date-asc", label: t("admin.sort.date-asc") },
            { value: "name-asc", label: t("admin.sort.role-asc") },
        ],
        [t]
    );

    const processed = useMemo(() => {
        const q = search.trim().toLowerCase();
        const filtered = q
            ? experiences.filter(
                  (item) =>
                      item.role_en?.toLowerCase().includes(q) ||
                      item.role_id?.toLowerCase().includes(q) ||
                      item.org?.toLowerCase().includes(q) ||
                      item.type?.toLowerCase().includes(q)
              )
            : [...experiences];

        if (sort === "name-asc") {
            return filtered.sort((a, b) => {
                const roleA = currentLang === "id" ? (a.role_id || a.role_en || "") : (a.role_en || a.role_id || "");
                const roleB = currentLang === "id" ? (b.role_id || b.role_en || "") : (b.role_en || b.role_id || "");
                return roleA.localeCompare(roleB);
            });
        }
        const sorted = sortExperiencesNewest(filtered);
        return sort === "date-asc" ? sorted.reverse() : sorted;
    }, [experiences, search, sort, currentLang]);

    return (
        <div className="w-full min-w-0 space-y-6 font-Archivo animate-in fade-in duration-500">
            <div className="flex flex-col">
                <div className="flex flex-col gap-3 mb-9">
                    <h2 className="text-xl font-medium text-stone-200">
                        <ViewOnHomeLink view="experiences">
                            {t("admin.experiences.title")}{" "}
                            <span className="text-stone-500 font-medium">
                                ({search ? `${processed.length}/${experiences.length}` : experiences.length})
                            </span>
                        </ViewOnHomeLink>
                    </h2>

                    <ListControls
                        search={search}
                        onSearch={setSearch}
                        sort={sort}
                        onSort={setSort}
                        sortOptions={sortOptions}
                        placeholder={t("admin.experiences.searchPlaceholder")}
                        actions={(
                            <div className="flex flex-wrap items-center gap-2">
                                <CvVisibilityToggle showNotify={showNotify} />
                                {onAddNew && (
                                    <button
                                        type="button"
                                        onClick={onAddNew}
                                        className="px-4 py-3.5 rounded-xl bg-additional text-stone-950 text-sm font-medium flex items-center gap-1.5 hover:opacity-90 active:scale-95 transition-all shrink-0 cursor-pointer"
                                    >
                                        <Icon icon="lucide:plus" width="18" />
                                        <span>{t("admin.experiences.addBtn")}</span>
                                    </button>
                                )}
                            </div>
                        )}
                    />
                </div>

                {fetching ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                        {[1, 2, 3].map((n) => (
                            <div key={n} className="h-44 rounded-3xl bg-stone-800/40 animate-pulse border border-white/5" />
                        ))}
                    </div>
                ) : processed.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-20 text-stone-400">
                        <Icon icon={search ? "solar:magnifer-broken" : "solar:case-minimalistic-broken"} width="48" />
                        <p className="mt-3 text-base text-stone-300">
                            {search ? t("admin.experiences.noMatch", { query: search }) : t("admin.experiences.empty")}
                        </p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                        {processed.map((item) => {
                            const roleText = currentLang === "id"
                                ? (item.role_id || item.role_en)
                                : (item.role_en || item.role_id);
                            const highlights = currentLang === "id"
                                ? (item.highlights_id?.length ? item.highlights_id : item.highlights_en || [])
                                : (item.highlights_en?.length ? item.highlights_en : item.highlights_id || []);
                            const count = highlights.length;
                            const isLastUpdated = item.id === latestUpdatedId;
                            return (
                                <div
                                    key={item.id}
                                    onMouseMove={handleSpotlightMove}
                                    className={`group/exp relative overflow-hidden p-5 rounded-3xl border transition-all flex flex-col justify-between gap-4 ${
                                        isLastUpdated
                                            ? "bg-stone-900/60 border-additional/35 hover:border-additional/55"
                                            : "bg-stone-900/40 border-white/5 hover:border-white/15"
                                    }`}
                                >
                                    <BorderHighlight groupClass="group-hover/exp:opacity-100" size={220} />
                                    <div className="space-y-2.5 min-w-0">
                                        <div className="flex items-start justify-between gap-2">
                                            <h3 className="text-base font-medium text-stone-100 leading-snug line-clamp-2 min-w-0">
                                                {roleText}
                                            </h3>
                                            <div className="flex flex-wrap items-center justify-end gap-1.5 shrink-0">
                                                {isLastUpdated && <LastUpdatedBadge />}
                                                {item.type && (
                                                    <span className="text-sm px-2 py-0.5 rounded-lg bg-white/5 text-stone-300 font-medium border border-white/5 shrink-0 whitespace-nowrap">
                                                        {item.type}
                                                    </span>
                                                )}
                                            </div>
                                        </div>

                                        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm text-stone-400">
                                            {item.org && <span className="text-additional truncate">{item.org}</span>}
                                            {item.org && <span className="text-stone-600">|</span>}
                                            <span>{formatExperiencePeriod(item, currentLang)}</span>
                                        </div>

                                        {highlights.length > 0 && (
                                            <ul className="space-y-1 pt-1">
                                                {highlights.slice(0, 2).map((point, idx) => (
                                                    <li key={idx} className="text-sm text-stone-400 line-clamp-1">
                                                        - {point}
                                                    </li>
                                                ))}
                                            </ul>
                                        )}
                                    </div>

                                    <div className="flex items-center justify-between pt-3 border-t border-white/5">
                                        <div className="flex items-center gap-2 min-w-0">
                                            <span className="text-sm text-stone-400">
                                                {count} {count === 1 ? t("admin.common.itemSingular") : t("admin.common.itemPlural")}
                                            </span>
                                            {item.certificateId && (
                                                <span className="inline-flex items-center gap-1 text-sm text-additional whitespace-nowrap shrink-0">
                                                    <Icon icon="solar:diploma-verified-bold" width="13" />
                                                    <span>{t("admin.experiences.fields.certificateShort")}</span>
                                                </span>
                                            )}
                                        </div>
                                        <div className="flex items-center gap-2 shrink-0">
                                            <button
                                                type="button"
                                                onClick={() => onEdit(item)}
                                                className="w-9 h-9 rounded-xl flex items-center justify-center transition-all cursor-pointer bg-white/5 text-stone-400 hover:text-white border border-white/5"
                                                aria-label="Edit"
                                            >
                                                <Icon icon="solar:pen-bold" width="16" />
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => onDelete(item.id)}
                                                className="w-9 h-9 rounded-xl bg-stone-800 text-stone-400 hover:bg-red-500 hover:text-white transition-all flex items-center justify-center shadow-xl active:scale-90 cursor-pointer"
                                                aria-label="Delete"
                                            >
                                                <Icon icon="solar:trash-bin-minimalistic-bold" width="16" className="pointer-events-none" />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
};

export default ExperienceList;
