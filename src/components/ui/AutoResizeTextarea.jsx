/* eslint-disable react/prop-types */
import { useLayoutEffect, useRef } from "react";

const AutoResizeTextarea = ({
    value = "",
    className = "",
    style,
    ...props
}) => {
    const textareaRef = useRef(null);

    useLayoutEffect(() => {
        const el = textareaRef.current;
        if (!el || !value) return;
        el.style.height = "auto";
        el.style.height = `${el.scrollHeight}px`;
    }, [value]);

    return (
        <textarea
            ref={textareaRef}
            value={value}
            style={style}
            className={`overflow-hidden resize-none ${className}`}
            {...props}
        />
    );
};

export default AutoResizeTextarea;

