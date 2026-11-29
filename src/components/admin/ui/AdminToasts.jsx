/* eslint-disable react/prop-types */
import { useEffect, useRef, useState, useCallback } from "react";
import { Icon } from "@iconify-icon/react";

const TOAST_DURATION_MS = 4000;
const EXIT_DURATION_MS = 480;

const VARIANT_STYLES = {
    error: {
        box: "bg-gradient-to-br from-red-950 via-red-950/95 to-stone-950 border-red-500/40 text-red-100",
        icon: "solar:danger-bold",
        iconColor: "text-red-400",
    },
    info: {
        box: "bg-gradient-to-br from-sky-950 via-sky-950/95 to-stone-950 border-sky-500/40 text-sky-100",
        icon: "solar:info-circle-bold",
        iconColor: "text-sky-400",
    },
    success: {
        box: "bg-gradient-to-br from-emerald-950 via-emerald-950/95 to-stone-950 border-emerald-500/40 text-emerald-100",
        icon: "solar:check-circle-bold",
        iconColor: "text-emerald-400",
    },
};

const ToastItem = ({ item, onDismiss }) => {
    const [isExiting, setIsExiting] = useState(false);
    const exitTimerRef = useRef(null);

    const triggerDismiss = useCallback(() => {
        if (isExiting) return;
        setIsExiting(true);
        exitTimerRef.current = setTimeout(() => {
            onDismiss(item.id);
        }, EXIT_DURATION_MS);
    }, [isExiting, item.id, onDismiss]);

    useEffect(() => {
        const autoTimer = setTimeout(triggerDismiss, TOAST_DURATION_MS);
        return () => {
            clearTimeout(autoTimer);
            if (exitTimerRef.current) clearTimeout(exitTimerRef.current);
        };
    }, [triggerDismiss]);

    const variant = VARIANT_STYLES[item.type] || VARIANT_STYLES.success;

    return (
        <div
            className={`relative overflow-hidden w-full flex items-center gap-3.5 px-5 py-3.5 rounded-2xl border shadow-[0_20px_50px_rgba(0,0,0,0.65)] ring-1 ring-white/10 transition-all duration-300 ${
                isExiting ? "animate-toast-out pointer-events-none" : "animate-toast-in pointer-events-auto"
            } ${variant.box}`}
        >
            <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-white/25 to-transparent animate-shiny-sweep-once"
            />
            <Icon
                icon={variant.icon}
                width="22"
                className={`shrink-0 ${variant.iconColor}`}
            />
            <p className="text-sm font-medium text-white leading-snug line-clamp-2 break-words min-w-0 flex-1">
                {item.message}
            </p>
            <button
                type="button"
                onClick={triggerDismiss}
                className="ml-1 shrink-0 w-7 h-7 flex items-center justify-center rounded-lg text-white/60 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                aria-label="Dismiss notification"
            >
                <Icon icon="lucide:x" width="18" />
            </button>
        </div>
    );
};

const AdminToasts = ({ notifications = [], onDismiss }) => {
    if (!notifications || notifications.length === 0) return null;

    return (
        <div className="fixed top-5 right-4 sm:top-8 sm:right-8 z-[120] flex flex-col gap-2.5 w-[calc(100vw-2rem)] sm:w-auto sm:min-w-[300px] sm:max-w-sm md:max-w-md pointer-events-none">
            {notifications.map((item) => (
                <ToastItem key={item.id} item={item} onDismiss={onDismiss} />
            ))}
        </div>
    );
};

export default AdminToasts;
