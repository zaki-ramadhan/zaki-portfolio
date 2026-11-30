/* eslint-disable react/prop-types */
import { useEffect, useRef } from "react";
import { Icon } from "@iconify-icon/react";
import { useBackToClose } from "../../../hooks/useBackToClose";

const AdminDrawer = ({ isOpen, onClose, title, children }) => {
    const scrollRef = useRef(null);
    const onCloseRef = useRef(onClose);

    useBackToClose(isOpen, onClose);

    useEffect(() => {
        onCloseRef.current = onClose;
    }, [onClose]);

    useEffect(() => {
        if (!isOpen) return;

        if (scrollRef.current) {
            scrollRef.current.scrollTop = 0;
            scrollRef.current.querySelectorAll(".overflow-y-auto").forEach((el) => {
                el.scrollTop = 0;
            });
        }

        const handleKeyDown = (e) => {
            if (e.key === "Escape") onCloseRef.current?.();
        };
        document.body.style.overflow = "hidden";
        window.addEventListener("keydown", handleKeyDown);
        return () => {
            document.body.style.overflow = "";
            window.removeEventListener("keydown", handleKeyDown);
        };
    }, [isOpen]);

    return (
        <div
            className={`fixed inset-0 z-50 flex justify-end transition-opacity duration-300 ease-out ${
                isOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
            }`}
            aria-hidden={!isOpen}
        >
            {/* Backdrop */}
            <div
                onClick={onClose}
                className={`fixed inset-0 bg-black/65 backdrop-blur-sm transition-opacity duration-300 ease-out ${
                    isOpen ? "opacity-100" : "opacity-0"
                }`}
            />

            {/* Right Slide-Over Panel */}
            <aside
                className={`relative z-10 w-full max-w-xl h-full bg-stone-950 border-l border-white/10 shadow-2xl flex flex-col transition-transform duration-300 ease-out ${
                    isOpen ? "translate-x-0" : "translate-x-full"
                }`}
            >
                <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 bg-stone-900/60 shrink-0">
                    <h2 className="text-lg font-medium text-white">{title}</h2>
                    <button
                        type="button"
                        onClick={onClose}
                        className="w-9 h-9 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center text-stone-400 hover:text-white transition-colors"
                        aria-label="Close drawer"
                    >
                        <Icon icon="lucide:x" width="20" />
                    </button>
                </div>

                <div ref={scrollRef} className="flex-1 overflow-y-auto scrollbar-none">
                    {children}
                </div>
            </aside>
        </div>
    );
};

export default AdminDrawer;

