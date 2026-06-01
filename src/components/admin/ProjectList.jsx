/* eslint-disable react/prop-types */
import { useState, useMemo } from "react";
import { Icon } from "@iconify-icon/react";
import ProjectListItem from "./ProjectListItem";
import ListControls from "./ui/ListControls";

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
    currentPage, 
    totalPages, 
    onPageChange, 
    itemsPerPage, 
    onItemsPerPageChange,
    onDelete, 
    onEdit,
    editingId
}) => {
    const [search, setSearch] = useState("");
    const [sort, setSort]     = useState("date-desc");

    const handleSearch = (val) => { setSearch(val); onPageChange(1); };
    const handleSort   = (val) => { setSort(val);   onPageChange(1); };

    const processed = useMemo(() => {
        const q = search.trim().toLowerCase();
        let result = q
            ? projects.filter(p =>
                p.name?.toLowerCase().includes(q) ||
                p.category?.toLowerCase().includes(q) ||
                p.desc_en?.toLowerCase().includes(q) ||
                p.desc_id?.toLowerCase().includes(q)
              )
            : [...projects];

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
    }, [projects, search, sort]);

    // Paginate the filtered+sorted result
    const start      = (currentPage - 1) * itemsPerPage;
    const paginated  = processed.slice(start, start + itemsPerPage);
    const pageCount  = Math.ceil(processed.length / itemsPerPage);

    return (
        <div className="lg:col-span-2 w-full min-w-0 overflow-hidden space-y-6">
            <div className="flex flex-col gap-3 mb-2">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <h2 className="text-xl font-bold flex items-center gap-2">
                        Projects{" "}
                        <span className="text-stone-500 text-lg font-bold">
                            ({search ? `${processed.length}/${totalData}` : totalData})
                        </span>
                    </h2>

                    <div className="flex items-center gap-3 bg-stone-900/50 p-2 rounded-xl border border-white/5">
                        <span className="text-xs font-black text-stone-500 uppercase ml-2 tracking-wider">Show</span>
                        {[4, 8, 12, 14, 16, 20].map(size => (
                            <button
                                key={size}
                                onClick={() => onItemsPerPageChange(size)}
                                className={`px-3 py-1 rounded-lg text-sm font-black transition-all ${itemsPerPage === size ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/20' : 'text-stone-500 hover:text-stone-300'}`}
                            >
                                {size}
                            </button>
                        ))}
                    </div>
                </div>

                <ListControls
                    search={search}
                    onSearch={handleSearch}
                    sort={sort}
                    onSort={handleSort}
                    sortOptions={SORT_OPTIONS}
                    placeholder="Search by name, category…"
                />
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
                {paginated.map(project => (
                    <ProjectListItem 
                        key={project.id} 
                        project={project} 
                        onDelete={onDelete} 
                        onEdit={onEdit}
                        isEditing={editingId === project.id}
                    />
                ))}
            </div>

            {paginated.length === 0 && (
                <div className="py-24 flex flex-col items-center justify-center text-stone-600 gap-4 bg-stone-900/10 rounded-[40px] border border-dashed border-white/5">
                    <div className="w-20 h-20 rounded-full bg-stone-800/30 flex items-center justify-center border border-dashed border-white/5">
                        <Icon icon={search ? "solar:magnifer-broken" : "solar:folder-open-bold"} width="40" className="text-stone-500" />
                    </div>
                    <div className="text-center">
                        <p className="text-lg font-bold text-stone-400">{search ? "No Results" : "No Projects Found"}</p>
                        <p className="text-sm">{search ? `No project matches "${search}"` : "Start by adding your first project using the form."}</p>
                    </div>
                </div>
            )}

            {pageCount > 1 && (
                <div className="flex flex-col sm:flex-row items-center justify-between pt-6 border-t border-white/5 gap-4">
                    <p className="text-base text-stone-500 font-extrabold tracking-wide">
                        Page <span className="text-emerald-400 mx-1">{currentPage}</span> / <span className="text-white mx-1">{pageCount}</span>
                    </p>
                    
                    <div className="flex items-center gap-2">
                        <button 
                            disabled={currentPage === 1}
                            onClick={() => onPageChange(prev => Math.max(1, prev - 1))}
                            className="w-10 h-10 rounded-xl bg-stone-900 border border-white/5 flex items-center justify-center text-stone-400 hover:text-white hover:border-white/10 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                        >
                            <Icon icon="solar:alt-arrow-left-linear" width="20" />
                        </button>
                        
                        <div className="flex items-center gap-1">
                            {[...Array(pageCount)].map((_, i) => {
                                const page = i + 1;
                                if (page === 1 || page === pageCount || (page >= currentPage - 1 && page <= currentPage + 1)) {
                                    return (
                                        <button
                                            key={page}
                                            onClick={() => onPageChange(page)}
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
                            disabled={currentPage === pageCount}
                            onClick={() => onPageChange(prev => Math.min(pageCount, prev + 1))}
                            className="w-10 h-10 rounded-xl bg-stone-900 border border-white/5 flex items-center justify-center text-stone-400 hover:text-white hover:border-white/10 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                        >
                            <Icon icon="solar:alt-arrow-right-linear" width="20" />
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ProjectList;
