import { useState, useMemo } from "react";
import { Icon } from "@iconify-icon/react";
import ListControls from "./ui/ListControls";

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
    editingId = null
}) => {
    const [search, setSearch] = useState("");
    const [sort, setSort]     = useState("date-desc");
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 8;

    const getTransparentBg = (color) => {
        if (!color) return "rgba(196, 177, 172, 0.12)";
        if (color.startsWith("#")) return `${color}1A`;
        if (color.startsWith("rgba")) return color.replace(/[\d.]+\)$/g, '0.12)');
        return color;
    };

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

        result.sort((a, b) => {
            switch (sort) {
                case "name-asc":      return (a.name || "").localeCompare(b.name || "");
                case "name-desc":     return (b.name || "").localeCompare(a.name || "");
                case "category-asc":  return (a.category || "").localeCompare(b.category || "");
                case "category-desc": return (b.category || "").localeCompare(a.category || "");
                case "date-asc":      return new Date(a.createdAt || 0) - new Date(b.createdAt || 0);
                case "date-desc":
                default:              return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
            }
        });
        return result;
    }, [techStacks, search, sort]);

    const handleSearch = (val) => { setSearch(val); setCurrentPage(1); };
    const handleSort   = (val) => { setSort(val);   setCurrentPage(1); };

    const totalPages   = Math.ceil(processed.length / itemsPerPage);
    const paginatedItems = useMemo(() => {
        const start = (currentPage - 1) * itemsPerPage;
        return processed.slice(start, start + itemsPerPage);
    }, [processed, currentPage]);

    return (
        <div className="lg:col-span-2 w-full min-w-0 overflow-hidden flex flex-col gap-6 font-Archivo animate-in fade-in duration-500">
            <div className="bg-stone-900/50 backdrop-blur-xl border border-white/10 rounded-3xl p-6 flex flex-col h-full">
                {/* Header */}
                <div className="flex flex-col gap-4 mb-6">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div>
                            <h2 className="text-xl font-bold text-stone-200">
                                Tech Stacks Catalog{" "}
                                <span className="text-stone-500 font-bold">
                                    ({search ? `${processed.length}/${techStacks.length}` : techStacks.length})
                                </span>
                            </h2>
                            <p className="text-stone-500 text-xs mt-1">
                                List of active technologies displayed on the portfolio.
                            </p>
                        </div>
                        {hasDuplicates && onCleanDuplicates && (
                            <button
                                type="button"
                                onClick={onCleanDuplicates}
                                className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/20 transition-all cursor-pointer active:scale-95 self-start sm:self-auto"
                            >
                                <Icon icon="solar:magic-stick-3-bold" width="14" />
                                Clean Duplicates
                            </button>
                        )}
                    </div>

                    <ListControls
                        search={search}
                        onSearch={handleSearch}
                        sort={sort}
                        onSort={handleSort}
                        sortOptions={SORT_OPTIONS}
                        placeholder="Search by name, category, key…"
                    />
                </div>

                {/* Table list */}
                <div className="flex-1 overflow-x-auto scrollbar-none">
                    {paginatedItems.length > 0 ? (
                        <table className="w-full text-left border-collapse min-w-[600px]">
                            <thead>
                                <tr className="border-b border-white/5 text-stone-400 text-sm font-bold">
                                    <th className="pb-3 pl-4">Technology</th>
                                    <th className="pb-3">Category</th>
                                    <th className="pb-3">Matching Keys</th>
                                    <th className="pb-3 pr-4 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {paginatedItems.map((tech) => {
                                    const isEditing = editingId === tech.id;
                                    const searchKeysText = Array.isArray(tech.searchKeys) 
                                        ? tech.searchKeys.join(", ") 
                                        : tech.searchKeys;

                                    return (
                                        <tr 
                                            key={tech.id} 
                                            className={`border-b border-white/5 text-stone-300 text-sm hover:bg-white/3 transition-colors ${isEditing ? 'bg-additional/5' : ''}`}
                                        >
                                            <td className="py-3.5 pl-4 font-semibold text-stone-200">
                                                <div className="flex items-center gap-3.5 min-w-0">
                                                    <div 
                                                        className="w-10 h-10 rounded-xl border border-white/10 flex items-center justify-center shrink-0"
                                                        style={{ backgroundColor: getTransparentBg(tech.color) }}
                                                    >
                                                        <Icon icon={tech.icon} width="22" />
                                                    </div>
                                                    <span className="truncate pr-2">{tech.name}</span>
                                                </div>
                                            </td>
                                            <td className="py-3.5">
                                                <span className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-white/5 border border-white/5 text-stone-400">
                                                    {tech.category}
                                                </span>
                                            </td>
                                            <td className="py-3.5 font-mono text-stone-500 max-w-48 truncate">
                                                {searchKeysText || "-"}
                                            </td>
                                            <td className="py-3.5 pr-4 text-right">
                                                <div className="flex items-center justify-end gap-2">
                                                    <button
                                                        type="button"
                                                        onClick={() => onEdit(tech)}
                                                        className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all cursor-pointer ${isEditing ? 'bg-additional text-stone-950' : 'bg-white/5 text-stone-400 hover:text-white border border-white/5'}`}
                                                        title="Edit"
                                                    >
                                                        <Icon icon="solar:pen-bold" width="16" />
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => onDelete(tech.id)}
                                                        className="w-9 h-9 rounded-xl bg-white/5 text-stone-400 hover:text-red-400 hover:border-red-500/20 border border-white/5 flex items-center justify-center transition-all cursor-pointer"
                                                        title="Delete"
                                                    >
                                                        <Icon icon="solar:trash-bin-trash-bold" width="16" />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    ) : (
                        <div className="flex flex-col items-center justify-center py-20 text-stone-500 opacity-40">
                            <Icon icon={search ? "solar:magnifer-broken" : "solar:code-circle-broken"} width="48" />
                            <p className="mt-3">
                                {search ? `No tech stack matches "${search}"` : "No technologies defined in catalog."}
                            </p>
                        </div>
                    )}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                    <div className="flex flex-col sm:flex-row items-center justify-between pt-6 border-t border-white/5 gap-4 mt-auto">
                        <p className="text-base text-stone-500 font-extrabold tracking-wide">
                            Page <span className="text-emerald-400 mx-1">{currentPage}</span> / <span className="text-white mx-1">{totalPages}</span>
                        </p>
                        
                        <div className="flex items-center gap-2">
                            <button 
                                type="button"
                                disabled={currentPage === 1}
                                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                                className="w-10 h-10 rounded-xl bg-stone-900 border border-white/5 flex items-center justify-center text-stone-400 hover:text-white hover:border-white/10 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                            >
                                <Icon icon="solar:alt-arrow-left-linear" width="20" />
                            </button>
                            
                            <div className="flex items-center gap-1">
                                {[...Array(totalPages)].map((_, i) => {
                                    const page = i + 1;
                                    if (page === 1 || page === totalPages || (page >= currentPage - 1 && page <= currentPage + 1)) {
                                        return (
                                            <button
                                                key={page}
                                                type="button"
                                                onClick={() => setCurrentPage(page)}
                                                className={`w-10 h-10 rounded-xl text-sm font-black transition-all ${currentPage === page ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/20' : 'bg-stone-900/50 text-stone-500 hover:text-white'}`}
                                            >
                                                {page}
                                            </button>
                                        );
                                    }
                                    if (page === currentPage - 2 || page === currentPage + 2) {
                                        return <span key={page} className="text-stone-700">...</span>;
                                    }
                                    return null;
                                })}
                            </div>

                            <button 
                                type="button"
                                disabled={currentPage === totalPages}
                                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                                className="w-10 h-10 rounded-xl bg-stone-900 border border-white/5 flex items-center justify-center text-stone-400 hover:text-white hover:border-white/10 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                            >
                                <Icon icon="solar:alt-arrow-right-linear" width="20" />
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default TechStackList;
