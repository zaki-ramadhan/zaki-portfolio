/**
 * Shared SSOT input/textarea classes for public and admin forms.
 */
export const publicFieldClass = (hasError = false, padding = "py-3.5 px-4") =>
    `w-full bg-white/5 border ${
        hasError
            ? "border-red-500/50 focus:ring-red-500/20"
            : "border-white/10 focus:ring-additional/30 focus:border-additional/20 hover:border-white/20"
    } rounded-xl ${padding} outline-none focus:ring-1 transition-all text-white font-Archivo placeholder:text-stone-400`;

export const adminFieldClass = (hasError = false) =>
    `w-full bg-stone-800/40 rounded-xl p-3.5 border focus:ring-4 outline-none transition-all text-sm placeholder:text-stone-400 ${
        hasError
            ? "border-red-500/50 ring-red-500/10 animate-shake"
            : "border-stone-600/75 focus:border-additional/60 focus:ring-additional/15"
    }`;

