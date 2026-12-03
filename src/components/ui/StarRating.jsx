/* eslint-disable react/prop-types */
import { Icon } from "@iconify-icon/react";

const StarRating = ({ value, onChange, readOnly = false, size = 24 }) => (
    <div className="flex items-center gap-1" role={readOnly ? undefined : "radiogroup"} aria-label="Rating">
        {[1, 2, 3, 4, 5].map((star) => (
            <button
                key={star}
                type="button"
                disabled={readOnly}
                aria-label={`${star} star`}
                aria-pressed={readOnly ? undefined : star <= value}
                onClick={() => onChange?.(star)}
                className={`transition-transform ${readOnly ? "cursor-default" : "hover:scale-125 cursor-pointer"}`}
            >
                <Icon
                    icon={star <= value ? "solar:star-bold" : "solar:star-linear"}
                    width={size}
                    className={star <= value ? "text-amber-400" : "text-stone-500"}
                />
            </button>
        ))}
        <span className="text-sm font-medium text-stone-400 ml-1">{value}/5</span>
    </div>
);

export default StarRating;

