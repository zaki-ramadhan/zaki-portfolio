import { useState, useEffect, useRef, useCallback } from "react";

export const useInfiniteSlice = (items = [], { initialCount = 6, batchSize = 6, delayMs = 260 } = {}) => {
    const [visibleCount, setVisibleCount] = useState(initialCount);
    const [isLoadingMore, setIsLoadingMore] = useState(false);
    const [sentinelNode, setSentinelNode] = useState(null);
    const timerRef = useRef(null);

    const hasMore = visibleCount < items.length;
    const visibleItems = items.slice(0, visibleCount);

    const reset = useCallback(() => {
        if (timerRef.current) clearTimeout(timerRef.current);
        setIsLoadingMore(false);
        setVisibleCount(initialCount);
    }, [initialCount]);

    const loadMore = useCallback(() => {
        if (isLoadingMore || visibleCount >= items.length) return;
        setIsLoadingMore(true);
        timerRef.current = setTimeout(() => {
            setVisibleCount((prev) => Math.min(prev + batchSize, items.length));
            setIsLoadingMore(false);
        }, delayMs);
    }, [isLoadingMore, visibleCount, items.length, batchSize, delayMs]);

    useEffect(() => {
        return () => {
            if (timerRef.current) clearTimeout(timerRef.current);
        };
    }, []);

    useEffect(() => {
        if (!sentinelNode || !hasMore) return;

        const observer = new IntersectionObserver(
            (entries) => {
                if (entries[0]?.isIntersecting) {
                    loadMore();
                }
            },
            { rootMargin: "120px" }
        );

        observer.observe(sentinelNode);
        return () => observer.disconnect();
    }, [sentinelNode, hasMore, loadMore]);

    return { visibleItems, hasMore, isLoadingMore, sentinelRef: setSentinelNode, reset };
};

