/* eslint-disable react/prop-types */
import { useState, useMemo } from "react";
import { Icon } from "@iconify-icon/react";
import ListControls from "./ui/ListControls";
import InfiniteScrollSentinel from "./ui/InfiniteScrollSentinel";
import ViewOnHomeLink from "./ui/ViewOnHomeLink";
import TechStackTable from "./tech/TechStackTable";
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

const TechStackList = ({
    techStacks = [],
    onEdit,
    onDelete,
    onCleanDuplicates,
    onSyncFromProjects,
    onAiOrganize,
    syncing = false,
    organizing = false,
    isProjectsSynced = false,
}) => {
    const [search, setSearch] = useState("");
    const [sort, setSort]     = useState("date-desc");
    const latestUpdatedId = useMemo(() => getLatestUpdatedId(techStacks), [techStacks]);

    const hasDuplicates = useMemo(() => {
        const seen = new Set();
        for (const tech of techStacks) {
            const nameLower = tech.name?.toLowerCase().trim();
            if (seen.has(nameLower)) return true;
            seen.add(nameLower);
        }
        return false;
    }, [techStacks]);

    const processed = useMemo(() => {
        const q = search.trim().toLowerCase();
        let result = q
            ? techStacks.filter(t =>
                t.name?.toLowerCase().includes(q)     ||
                t.category?.toLowerCase().includes(q) ||
                (Array.isArray(t.searchKeys)
                    ? t.searchKeys.some(k => k.toLowerCase().includes(q))
                    : t.searchKeys?.toLowerCase().includes(q))
              )
            : [...techStacks];

        const cmp = { sensitivity: 'base' };
        result.sort((a, b) => {
            switch (sort) {
                case "name-asc":      return (a.name || "").localeCompare(b.name || "", undefined, cmp);
                case "name-desc":     return (b.name || "").localeCompare(a.name || "", undefined, cmp);
                case "category-asc":  return (a.category || "").localeCompare(b.category || "", undefined, cmp);
                case "category-desc": return (b.category || "").localeCompare(a.category || "", undefined, cmp);
                case "date-asc":      return new Date(a.createdAt || 0) - new Date(b.createdAt || 0);
                case "date-desc":
                default:              return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
            }
        });
        return result;
    }, [techStacks, search, sort]);

    const { visibleItems, hasMore, isLoadingMore, sentinelRef, reset } = useInfiniteSlice(processed, {
        initialCount: 10,
        batchSize: 10,
    });

    const handleSearch = (val) => { setSearch(val); reset(); };
    const handleSort   = (val) => { setSort(val);   reset(); };

    return (
        <div className="w-full min-w-0 space-y-6 font-Archivo animate-in fade-in duration-500">
            <div className="flex flex-col h-full">
                <div className="flex flex-col gap-3 mb-9">
                    <h2 className="text-xl font-medium text-stone-200">
                        <ViewOnHomeLink view="tech_stack">
                            Tech Stacks Catalog{" "}
                            <span className="text-stone-500 font-medium">
                                ({search ? `${processed.length}/${techStacks.length}` : techStacks.length})
                            </span>
                        </ViewOnHomeLink>
                    </h2>

                    <ListControls
                        search={search}
                        onSearch={handleSearch}
                        sort={sort}
                        onSort={handleSort}
                        sortOptions={SORT_OPTIONS}
                        placeholder="Search by name, category, key…"
                        actions={(onSyncFromProjects || onAiOrganize || (hasDuplicates && onCleanDuplicates)) && (
                            <>
                                {onAiOrganize && techStacks.length > 0 && (
                                    <button
                                        type="button"
                                        onClick={onAiOrganize}
                                        disabled={organizing || syncing}
                                        className="px-4 py-3.5 rounded-xl bg-additional/10 hover:bg-additional/20 text-additional border border-additional/20 text-sm font-medium flex items-center gap-1.5 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer shrink-0"
                                    >
                                        <Icon
                                            icon={organizing ? "line-md:loading-twotone-loop" : "solar:magic-stick-3-bold"}
                                            width="18"
                                        />
                                        <span>{organizing ? "Organizing..." : "AI Organize"}</span>
                                    </button>
                                )}
                                {onSyncFromProjects && (
                                    <button
                                        type="button"
                                        onClick={onSyncFromProjects}
                                        disabled={syncing || isProjectsSynced}
                                        className={`px-4 py-3.5 rounded-xl border text-sm font-medium flex items-center gap-1.5 transition-all shrink-0 ${
                                            isProjectsSynced && !syncing
                                                ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400 cursor-default"
                                                : "bg-stone-800 hover:bg-stone-700 text-stone-200 border-white/10 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                                        }`}
                                    >
                                        <Icon
                                            icon={
                                                syncing
                                                    ? "line-md:loading-twotone-loop"
                                                    : isProjectsSynced
                                                        ? "solar:check-circle-bold"
                                                        : "solar:refresh-circle-bold"
                                            }
                                            width="18"
                                        />
                                        <span>
                                            {syncing
                                                ? "Syncing..."
                                                : isProjectsSynced
                                                    ? "Synced"
                                                    : "Sync from Projects"}
                                        </span>
                                    </button>
                                )}
                                {hasDuplicates && onCleanDuplicates && (
                                    <button
                                        type="button"
                                        onClick={onCleanDuplicates}
                                        className="px-4 py-3.5 rounded-xl text-sm font-medium bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/20 flex items-center gap-1.5 transition-all cursor-pointer active:scale-95 shrink-0"
                                    >
                                        <Icon icon="solar:magic-stick-3-bold" width="16" />
                                        <span>Clean Duplicates</span>
                                    </button>
                                )}
                            </>
                        )}
                    />
                </div>

                <div className="flex-1 overflow-x-auto scrollbar-none">
                    {visibleItems.length > 0 ? (
                        <TechStackTable items={visibleItems} latestUpdatedId={latestUpdatedId} onEdit={onEdit} onDelete={onDelete} />
                    ) : (
                        <div className="flex flex-col items-center justify-center py-20 text-stone-400">
                            <Icon icon={search ? "solar:magnifer-broken" : "solar:code-circle-broken"} width="48" />
                            <p className="mt-3 text-base text-stone-300">
                                {search ? `No tech stack matches "${search}"` : "No technologies defined in catalog."}
                            </p>
                        </div>
                    )}
                </div>

                <InfiniteScrollSentinel
                    hasMore={hasMore}
                    isLoadingMore={isLoadingMore}
                    sentinelRef={sentinelRef}
                    label="Loading more tech stacks…"
                />
            </div>
        </div>
    );
};

export default TechStackList;
