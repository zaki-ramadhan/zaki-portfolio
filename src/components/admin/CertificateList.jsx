/* eslint-disable react/prop-types */
import { useState, useMemo } from "react";
import { Icon } from "@iconify-icon/react";
import { useTranslation } from "react-i18next";
import ListControls from "./ui/ListControls";
import InfiniteScrollSentinel from "./ui/InfiniteScrollSentinel";
import ViewOnHomeLink from "./ui/ViewOnHomeLink";
import { useInfiniteSlice } from "../../hooks/useInfiniteSlice";
import { handleSpotlightMove, getSpotlightColor } from "../../utils/spotlight";
import { sortCertificatesByYear } from "../../utils/portfolioService";
import { formatCertificateDate } from "../../utils/certificateDates";
import ProtectedImage from "../ui/ProtectedImage";
import LastUpdatedBadge from "./ui/LastUpdatedBadge";
import { getLatestUpdatedId } from "../../utils/adminDates";
import { isCloudinaryPdf, getCloudinaryPdfSnapshot, isImageAsset } from "../../utils/cloudinaryUpload";

const SORT_OPTION_VALUES = [
    "date-desc",
    "date-asc",
    "name-asc",
    "name-desc",
    "category-asc",
    "category-desc",
];

const CertificateList = ({ 
    certificates, 
    fetching,
    onDelete, 
    onEdit, 
    onAddNew,
    totalData,
}) => {
    const { t, i18n } = useTranslation();
    const [search, setSearch] = useState("");
    const [sort, setSort]     = useState("date-desc");

    const sortOptions = useMemo(
        () => SORT_OPTION_VALUES.map((value) => ({ value, label: t(`admin.sort.${value}`) })),
        [t]
    );

    const processed = useMemo(() => {
        const q = search.trim().toLowerCase();
        let result = q
            ? certificates.filter(c =>
                c.title?.toLowerCase().includes(q)    ||
                c.issuer?.toLowerCase().includes(q)   ||
                c.category?.toLowerCase().includes(q) ||
                (c.skills || []).some(s => s.toLowerCase().includes(q))
              )
            : [...certificates];

        if (sort === "date-desc" || sort === "date-asc") {
            return sortCertificatesByYear(result, sort === "date-asc" ? "asc" : "desc");
        }

        const cmp = { sensitivity: 'base' };
        result.sort((a, b) => {
            switch (sort) {
                case "name-asc":      return (a.title || "").localeCompare(b.title || "", undefined, cmp);
                case "name-desc":     return (b.title || "").localeCompare(a.title || "", undefined, cmp);
                case "category-asc":  return (a.category || "").localeCompare(b.category || "", undefined, cmp);
                case "category-desc":
                default:              return (b.category || "").localeCompare(a.category || "", undefined, cmp);
            }
        });
        return result;
    }, [certificates, search, sort]);

    const { visibleItems, hasMore, isLoadingMore, sentinelRef, reset } = useInfiniteSlice(processed, {
        initialCount: 9,
        batchSize: 9,
    });
    const latestUpdatedId = useMemo(() => getLatestUpdatedId(certificates), [certificates]);

    const handleSearch = (val) => { setSearch(val); reset(); };
    const handleSort   = (val) => { setSort(val);   reset(); };

    return (
        <div className="w-full min-w-0 overflow-hidden space-y-6">
            <div className="flex flex-col gap-3 mb-9">
                <h2 className="text-xl font-medium text-white">
                    <ViewOnHomeLink view="certificates">
                        {t("admin.certificates.title")}{" "}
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
                    placeholder={t("admin.certificates.searchPlaceholder")}
                    actions={onAddNew && (
                        <button
                            type="button"
                            onClick={onAddNew}
                            className="px-4 py-3.5 rounded-xl bg-additional text-stone-950 text-sm font-medium flex items-center gap-1.5 hover:opacity-90 active:scale-95 transition-all shrink-0 cursor-pointer"
                        >
                            <Icon icon="lucide:plus" width="18" />
                            <span>{t("admin.certificates.addBtn")}</span>
                        </button>
                    )}
                />
            </div>

            {fetching ? (
                <div className="py-24 flex flex-col items-center justify-center text-stone-400 gap-4 bg-stone-900/10 rounded-[40px] border border-dashed border-white/5">
                    <div className="w-12 h-12 border-4 border-additional/20 border-t-additional rounded-full animate-spin"></div>
                    <p className="text-sm font-medium text-stone-500 animate-pulse">Fetching credentials...</p>
                </div>
            ) : visibleItems.length === 0 ? (
                <div className="py-24 flex flex-col items-center justify-center text-stone-400 gap-4 bg-stone-900/10 rounded-[40px] border border-dashed border-white/5">
                    <div className="w-20 h-20 rounded-full bg-stone-800/30 flex items-center justify-center border border-dashed border-white/5">
                        <Icon icon={search ? "solar:magnifer-broken" : "solar:folder-error-bold"} width="40" />
                    </div>
                    <div className="text-center">
                        <p className="text-lg font-medium text-stone-200">{search ? "No Results" : "No Certificates Found"}</p>
                        <p className="mt-1 text-base text-stone-300">{search ? `No certificate matches "${search}"` : "Start adding your achievements to show them off."}</p>
                    </div>
                </div>
            ) : (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {visibleItems.map((cert) => {
                        const isLastUpdated = cert.id === latestUpdatedId;
                        return (
                        <div 
                            key={cert.id} 
                            onMouseMove={handleSpotlightMove}
                            className={`group relative overflow-hidden p-4 rounded-3xl border transition-all duration-500 flex gap-4 items-center cursor-pointer ${
                                isLastUpdated
                                    ? "bg-stone-900/45 border-additional/35 hover:border-additional/55"
                                    : "bg-stone-900/20 border-white/5 hover:bg-stone-800/40 hover:border-white/10"
                            }`}
                            onClick={() => onEdit(cert)}
                            role="button"
                            tabIndex={0}
                            onKeyPress={(e)=>{if(e.key==='Enter') onEdit(cert);}}
                        >
                            <div
                                aria-hidden="true"
                                className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-0"
                                style={{
                                    background: `radial-gradient(240px circle at var(--spot-x, 50%) var(--spot-y, 50%), ${getSpotlightColor(cert.color, 0.2)}, transparent 75%)`,
                                }}
                            />
                            {/* Branding Indicator Bar */}
                            <div 
                                className="absolute left-0 top-1/4 bottom-1/4 w-1 rounded-r-full opacity-40 group-hover:opacity-100 transition-all duration-500" 
                                style={{ backgroundColor: cert.color || '#444', boxShadow: `0 0 10px ${cert.color}44` }} 
                            />

                            <div className="w-[72px] h-[72px] rounded-2xl overflow-hidden bg-stone-800 flex-shrink-0 border border-white/5 relative ml-2">
                                {(() => {
                                    const isImage = isImageAsset(cert.fileUrl, cert.fileType);
                                    const isPdfPreview = isCloudinaryPdf(cert.fileUrl);

                                    if (isImage || isPdfPreview) {
                                        const previewUrl = getCloudinaryPdfSnapshot(cert.fileUrl);
                                        return <ProtectedImage src={previewUrl} wrapperClassName="w-full h-full" className="w-full h-full object-cover" alt={cert.title} />;
                                    }

                                    return (
                                        <div className="w-full h-full flex flex-col items-center justify-center text-stone-500">
                                            <Icon icon="solar:file-bold" width="28" />
                                            <span className="text-sm font-medium mt-1">
                                                {cert.format?.toUpperCase() || 'DOC'}
                                            </span>
                                        </div>
                                    );
                                })()}
                            </div>

                            {/* Info */}
                            <div className="flex-1 min-w-0 space-y-1.5">
                                <div className="flex flex-wrap items-center justify-between gap-1.5 w-full">
                                    <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                                        <span className="text-sm px-2 py-0.5 rounded-lg font-medium border bg-white/5 border-white/5 text-stone-300 transition-all whitespace-nowrap">
                                            {cert.category}
                                        </span>
                                        {isLastUpdated && <LastUpdatedBadge />}
                                    </div>
                                    
                                    <span className="text-sm font-medium text-stone-400 whitespace-nowrap ml-auto">
                                        {formatCertificateDate(cert, i18n.language)}
                                    </span>
                                </div>
                                <div className="flex items-center justify-between gap-2 min-w-0">
                                    <div className="min-w-0 flex-1 space-y-0.5">
                                        <h3 className="text-base font-medium truncate leading-snug transition-colors text-white">
                                            {cert.title}
                                        </h3>
                                        <p className="text-sm text-stone-500 font-medium truncate">{cert.issuer}</p>
                                    </div>

                                    <button 
                                        type="button"
                                        onClick={(e) => { e.stopPropagation(); onDelete(cert.id); }}
                                        aria-label="Delete certificate"
                                        className="w-9 h-9 rounded-xl bg-stone-800 text-stone-400 hover:bg-red-500 hover:text-white transition-all flex items-center justify-center shadow-xl active:scale-90 cursor-pointer shrink-0 opacity-0 group-hover:opacity-100 scale-90 group-hover:scale-100"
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

            <InfiniteScrollSentinel
                hasMore={!fetching && hasMore}
                isLoadingMore={isLoadingMore}
                sentinelRef={sentinelRef}
                label="Loading more certificates…"
            />
        </div>
    );
};

export default CertificateList;
