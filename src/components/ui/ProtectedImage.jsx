/* eslint-disable react/prop-types */
import { useState, useEffect, useRef } from "react";
import { Icon } from "@iconify-icon/react";

const blockInteraction = (e) => e.preventDefault();

const ProtectedImage = ({
    src,
    alt = "",
    className = "",
    wrapperClassName = "",
    loading = "lazy",
    onError,
    ariaHidden = false,
    autoFit = false,
    onOrientationChange,
}) => {
    const [isPortrait, setIsPortrait] = useState(false);
    const [hasError, setHasError] = useState(false);
    const imgRef = useRef(null);
    const onOrientationChangeRef = useRef(onOrientationChange);

    useEffect(() => {
        onOrientationChangeRef.current = onOrientationChange;
    }, [onOrientationChange]);

    useEffect(() => {
        setHasError(false);
        const img = imgRef.current;
        if ((autoFit || onOrientationChangeRef.current) && img && img.complete && img.naturalWidth > 0) {
            const portrait = img.naturalHeight > img.naturalWidth;
            setIsPortrait(portrait);
            onOrientationChangeRef.current?.(portrait);
        } else {
            setIsPortrait(false);
        }
    }, [src, autoFit]);

    const fitClass = autoFit ? (isPortrait ? "object-contain p-1.5" : "object-cover") : "";

    if (!src || hasError) {
        return (
            <div
                onContextMenu={blockInteraction}
                onDragStart={blockInteraction}
                className={`relative select-none bg-stone-900/60 border border-white/5 flex items-center justify-center text-stone-500 ${wrapperClassName}`}
            >
                <Icon icon="solar:gallery-wide-linear" width="24" />
            </div>
        );
    }

    return (
        <div
            onContextMenu={blockInteraction}
            onDragStart={blockInteraction}
            className={`relative select-none ${wrapperClassName}`}
        >
            <img
                ref={imgRef}
                src={src}
                alt={alt}
                aria-hidden={ariaHidden || undefined}
                loading={loading}
                draggable={false}
                onLoad={(e) => {
                    if (autoFit || onOrientationChange) {
                        const portrait = e.currentTarget.naturalHeight > e.currentTarget.naturalWidth;
                        setIsPortrait(portrait);
                        onOrientationChange?.(portrait);
                    }
                }}
                onError={(e) => {
                    setHasError(true);
                    onError?.(e);
                }}
                className={`pointer-events-none select-none ${fitClass} ${className}`}
            />
            <div
                aria-hidden="true"
                onContextMenu={blockInteraction}
                onDragStart={blockInteraction}
                className="absolute inset-0 z-10 select-none"
            />
        </div>
    );
};

export default ProtectedImage;
