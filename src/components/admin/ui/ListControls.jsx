/* eslint-disable react/prop-types */
import { Icon } from "@iconify-icon/react";

const SORT_ICONS = {
    "name-asc":      "solar:sort-from-bottom-to-top-linear",
    "name-desc":     "solar:sort-from-top-to-bottom-linear",
    "date-desc":     "solar:sort-by-time-bold",
    "date-asc":      "solar:sort-by-time-linear",
    "category-asc":  "solar:sort-from-bottom-to-top-linear",
    "category-desc": "solar:sort-from-top-to-bottom-linear",
};

/**
 * @param {string}   search        – current search value
 * @param {Function} onSearch      – (value: string) => void
 * @param {string}   sort          – current sort key
 * @param {Function} onSort        – (key: string) => void
 * @param {{ value: string, label: string }[]} sortOptions
 * @param {string}   [placeholder]
 */
const ListControls = ({ search, onSearch, sort, onSort, sortOptions, placeholder = "Search…" }) => {
    return (
        <div className="flex flex-col sm:flex-row gap-2 w-full">
            {/* Search */}
            <div className="relative flex-1">
                <Icon
                    icon="solar:magnifer-linear"
                    width="16"
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-500 pointer-events-none"
                />
                <input
                    type="text"
                    value={search}
                    onChange={(e) => onSearch(e.target.value)}
                    placeholder={placeholder}
                    className="w-full bg-stone-900/60 border border-white/8 rounded-xl pl-9 pr-9 py-2.5 text-sm outline-none focus:border-additional/40 focus:ring-2 focus:ring-additional/8 transition-all placeholder:text-stone-600"
                />
                {search && (
                    <button
                        type="button"
                        onClick={() => onSearch("")}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-500 hover:text-stone-300 transition-colors"
                    >
                        <Icon icon="solar:close-circle-bold" width="16" />
                    </button>
                )}
            </div>

            {/* Sort */}
            <div className="relative shrink-0">
                <Icon
                    icon={SORT_ICONS[sort] || "solar:sort-linear"}
                    width="15"
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-500 pointer-events-none"
                />
                <select
                    value={sort}
                    onChange={(e) => onSort(e.target.value)}
                    className="appearance-none bg-stone-900/60 border border-white/8 rounded-xl pl-8 pr-8 py-2.5 text-sm outline-none focus:border-additional/40 focus:ring-2 focus:ring-additional/8 transition-all text-stone-300 cursor-pointer"
                >
                    {sortOptions.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                            {opt.label}
                        </option>
                    ))}
                </select>
                <Icon
                    icon="solar:alt-arrow-down-linear"
                    width="14"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-stone-500 pointer-events-none"
                />
            </div>
        </div>
    );
};

export default ListControls;
