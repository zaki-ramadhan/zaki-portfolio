/**
 * Move focus to the next form field on Enter; submit when on the last field.
 * Preserves newline behavior inside <textarea> (Ctrl/Cmd+Enter submits).
 */
export const handleEnterNavigation = (e) => {
    if (e.key !== "Enter" || e.defaultPrevented) return;

    const target = e.target;
    const tag = target?.tagName;
    if (tag !== "INPUT" && tag !== "SELECT" && tag !== "TEXTAREA") return;

    if (tag === "TEXTAREA") {
        if (e.ctrlKey || e.metaKey) {
            e.preventDefault();
            e.currentTarget.requestSubmit?.();
        }
        return;
    }

    if (target.type === "submit" || target.type === "button" || target.type === "file") return;

    const fields = Array.from(
        e.currentTarget.querySelectorAll(
            'input:not([type="hidden"]):not([type="file"]):not([type="submit"]):not([type="button"]):not(:disabled), select:not(:disabled), textarea:not(:disabled)'
        )
    ).filter((el) => el.offsetParent !== null);

    const idx = fields.indexOf(target);
    if (idx === -1) return;

    if (idx < fields.length - 1) {
        e.preventDefault();
        fields[idx + 1].focus();
    } else {
        e.preventDefault();
        e.currentTarget.requestSubmit?.();
    }
};

