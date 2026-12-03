import { useState, useEffect } from "react";

/**
 * Detects whether an image URL has portrait dimensions (height > width).
 */
export const useIsPortraitImage = (src) => {
    const [isPortrait, setIsPortrait] = useState(false);

    useEffect(() => {
        if (!src) {
            setIsPortrait(false);
            return;
        }
        let cancelled = false;
        const img = new Image();
        img.onload = () => {
            if (!cancelled) setIsPortrait(img.naturalHeight > img.naturalWidth);
        };
        img.onerror = () => {
            if (!cancelled) setIsPortrait(false);
        };
        img.src = src;
        return () => {
            cancelled = true;
        };
    }, [src]);

    return isPortrait;
};

