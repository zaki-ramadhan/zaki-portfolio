/* eslint-disable react/prop-types */
import { Icon } from "@iconify-icon/react";

const AdminFormSubmit = ({ uploading, label, savingLabel = "Saving..." }) => (
    <div className="sticky bottom-0 z-30 px-6 py-3 border-t border-white/10 bg-stone-950/90 backdrop-blur-md">
        <button
            type="submit"
            disabled={uploading}
            className={`group relative overflow-hidden w-full py-3 rounded-xl font-medium transition-all duration-500 border ${
                uploading
                    ? "cursor-not-allowed bg-stone-800 border-white/5 text-stone-500"
                    : "cursor-pointer bg-stone-950 border-additional/30 hover:bg-additional hover:border-additional text-white hover:text-stone-950 active:scale-[0.99] shadow-lg shadow-black/80 hover:shadow-additional/25"
            }`}
        >
            {!uploading && (
                <>
                    <div className="pointer-events-none absolute inset-0 bg-radial-[at_50%_130%] from-additional/70 via-additional/15 to-transparent group-hover:opacity-0 transition-opacity duration-500" />
                    <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-white/25 to-transparent animate-shiny-sweep group-hover:[animation-play-state:paused] group-hover:opacity-0 transition-opacity duration-300"
                    />
                </>
            )}

            <span className="relative z-10 flex items-center justify-center gap-2.5 text-sm">
                {uploading ? (
                    <>
                        <div className="w-4 h-4 border-2 border-additional/30 border-t-additional rounded-full animate-spin" />
                        <span>{savingLabel}</span>
                    </>
                ) : (
                    <>
                        <Icon icon="solar:diskette-bold" width="18" className="text-additional group-hover:text-stone-950 transition-colors duration-500" />
                        <span>{label}</span>
                    </>
                )}
            </span>
        </button>
    </div>
);

export default AdminFormSubmit;
