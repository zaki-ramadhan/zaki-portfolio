/* eslint-disable react/prop-types */

/**
 * Reusable form field wrapper with consistent label, counter, hint, and error UI.
 */
const FormField = ({
    label,
    required = false,
    error = "",
    hint = "",
    counter = null,
    variant = "public",
    children,
}) => {
    const labelClass =
        variant === "admin"
            ? "block text-sm text-stone-300 font-medium ml-1"
            : "block text-sm font-Archivo text-stone-300 ml-1";

    return (
        <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
                <label className={labelClass}>
                    {label} {required && <span className="text-red-500">*</span>}
                </label>
                {counter && <span className="text-sm text-stone-400">{counter}</span>}
            </div>
            {children}
            {error ? (
                <p className="text-red-400 text-sm mt-1">{error}</p>
            ) : hint ? (
                <p className="text-sm text-stone-400 ml-1">{hint}</p>
            ) : null}
        </div>
    );
};

export default FormField;

