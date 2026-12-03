/* eslint-disable react/prop-types */
import { useState, useMemo } from "react";
import { Icon } from "@iconify-icon/react";
import { useTranslation } from "react-i18next";
import ProjectListItem from "./ProjectListItem";
import ListControls from "./ui/ListControls";
import InfiniteScrollSentinel from "./ui/InfiniteScrollSentinel";
import ViewOnHomeLink from "./ui/ViewOnHomeLink";
import { getProjectCategories } from "../../utils/projectCategories";
import { getProjectTimestamp } from "../../utils/projectDates";
import { getLatestUpdatedId } from "../../utils/adminDates";
import { useInfiniteSlice } from "../../hooks/useInfiniteSlice";

const SORT_OPTIONS = [
    { value: "date-desc",     label: "Newest First" },
    { value: "date-asc",      label: "Oldest First" },
    { value: "name-asc",      label: "Name A→Z" },
    { value: "name-desc",     label: "Name Z→A" },
    { value: "category-asc",  label: "Category A→Z" },
    { value: "category-desc", label: "Category Z→A" },
];

const ProjectList = ({
    projects,
    totalData,
    onDelete,
    onEdit,
    onToggleVisibility,
    onAddNew,
}) => {
    const { t } = useTranslation();
    const [search, setSearch] = useState("");
    const latestUpdatedId = useMemo(() => getLatestUpdatedId(projects), [projects]);
    const [sort, setSort]     = useState("date-desc");
    const sortOptions = useMemo(
        () => SORT_OPTIONS.map((opt) => ({ ...opt, label: t(`admin.sort.${opt.value}`, { defaultValue: opt.label }) })),
        [t]
    );

    const processed = useMemo(() => {
        const q = search.trim().toLowerCase();
        let result = q
            ? projects.filter(p =>
                p.name?.toLowerCase().includes(q) ||
                p.name_en?.toLowerCase().includes(q) ||
                p.name_id?.toLowerCase().includes(q) ||
                getProjectCategories(p).some(c => c.toLowerCase().includes(q)) ||
                p.desc_en?.toLowerCase().includes(q) ||
                p.desc_id?.toLowerCase().includes(q)
              )
            : [...projects];

        const cmp = { sensitivity: 'base' };
        result.sort((a, b) => {
            const catA = getProjectCategories(a)[0] || "";
            const catB = getProjectCategories(b)[0] || "";
            const nameA = a.name_en || a.name || "";
            const nameB = b.name_en || b.name || "";
            switch (sort) {
                case "name-asc":      return nameA.localeCompare(nameB, undefined, cmp);
                case "name-desc":     return nameB.localeCompare(nameA, undefined, cmp);
                case "category-asc":  return catA.localeCompare(catB, undefined, cmp);
                case "category-desc": return catB.localeCompare(catA, undefined, cmp);
                case "date-asc":      return getProjectTimestamp(a) - getProjectTimestamp(b);
                case "date-desc":
                default:              return getProjectTimestamp(b) - getProjectTimestamp(a);
            }
        });
        return result;
    }, [projects, search, sort]);

    const { visibleItems, hasMore, isLoadingMore, sentinelRef, reset } = useInfiniteSlice(processed, {
        initialCount: 6,
        batchSize: 6,
    });

    const handleSearch = (val) => { setSearch(val); reset(); };
    const handleSort   = (val) => { setSort(val);   reset(); };

    return (
        <div className="w-full min-w-0 overflow-hidden space-y-6">
            <div className="flex flex-col gap-3 mb-9">
                <h2 className="text-xl font-medium">
                    <ViewOnHomeLink view="projects">
                        {t("admin.projects.title")}{" "}
                        <span className="text-stone-500 text-lg font-medium">
                            ({search ? `${processed.length}/${totalData}` : totalData})
                        </span>
                    </ViewOnHomeLink>
                </h2>

                <ListControls
                    search={search}
                    onSearch={handleSearch}
                    sort={sort}
                    onSort={handleSort}
                    sortOptions={sortOptions}
                    placeholder={t("admin.projects.searchPlaceholder")}
                    actions={onAddNew && (
                        <button
                            type="button"
                            onClick={onAddNew}
                            className="px-4 py-3.5 rounded-xl bg-additional text-stone-950 text-sm font-medium flex items-center gap-1.5 hover:opacity-90 active:scale-95 transition-all shrink-0 cursor-pointer"
                        >
                            <Icon icon="lucide:plus" width="18" />
                            <span>{t("admin.projects.addBtn")}</span>
                        </button>
                    )}
                />
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {visibleItems.map(project => (
                    <ProjectListItem 
                        key={project.id} 
                        project={project} 
                        isLastUpdated={project.id === latestUpdatedId}
                        onDelete={onDelete} 
                        onEdit={onEdit}
                        onToggleVisibility={onToggleVisibility}
                    />
                ))}
            </div>

            {visibleItems.length === 0 && (
                <div className="py-24 flex flex-col items-center justify-center text-stone-400 gap-4 bg-stone-900/10 rounded-[40px] border border-dashed border-white/5">
                    <div className="w-20 h-20 rounded-full bg-stone-800/30 flex items-center justify-center border border-dashed border-white/5">
                        <Icon icon={search ? "solar:magnifer-broken" : "solar:folder-open-bold"} width="40" className="text-stone-500" />
                    </div>
                    <div className="text-center">
                        <p className="text-lg font-medium text-stone-400">
                            {search ? t("admin.projects.noMatch", { query: search }) : t("admin.projects.empty")}
                        </p>
                    </div>
                </div>
            )}

            <InfiniteScrollSentinel
                hasMore={hasMore}
                isLoadingMore={isLoadingMore}
                sentinelRef={sentinelRef}
                label="Loading more projects…"
            />
        </div>
    );
};

export default ProjectList;
