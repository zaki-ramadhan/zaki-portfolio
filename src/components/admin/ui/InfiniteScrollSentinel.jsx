/* eslint-disable react/prop-types */
export const InfiniteScrollSentinel = ({ hasMore, isLoadingMore, sentinelRef, label = "Loading more…" }) => {
    if (!hasMore) return null;

    return (
        <div ref={sentinelRef} className="flex items-center justify-center gap-2.5 py-6 text-xs text-stone-400">
            {isLoadingMore && (
                <>
                    <span className="w-4 h-4 rounded-full border-2 border-stone-600 border-t-additional animate-spin" />
                    <span>{label}</span>
                </>
            )}
        </div>
    );
};

export default InfiniteScrollSentinel;

