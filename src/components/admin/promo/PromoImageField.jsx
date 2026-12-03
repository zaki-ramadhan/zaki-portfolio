/* eslint-disable react/prop-types */
import { Icon } from "@iconify-icon/react";
import { useTranslation } from "react-i18next";
import ProtectedImage from "../../ui/ProtectedImage";

/**
 * Reusable Cloudinary image upload/preview/remove field for Promo Manager & Step Editor.
 */
const PromoImageField = ({
    label,
    imageUrl,
    alt = "Promo image",
    uploading = false,
    previewClassName = "w-24 h-16",
    stacked = false,
    onUpload,
    onRemove,
}) => {
    const { t } = useTranslation();

    return (
        <div className="space-y-3">
            <label className="block text-sm text-stone-300 font-medium ml-1">{label}</label>
            <div className={stacked ? "space-y-3" : "flex flex-wrap items-center gap-3"}>
                {imageUrl && (
                    <ProtectedImage
                        src={imageUrl}
                        alt={alt}
                        autoFit
                        wrapperClassName={`${previewClassName} rounded-2xl overflow-hidden bg-stone-900 border border-white/10 shrink-0`}
                        className="w-full h-full object-cover"
                    />
                )}
                <div className="flex flex-wrap items-center gap-3">
                    <label className="px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-sm text-stone-200 cursor-pointer inline-flex items-center gap-2 transition-colors">
                        <Icon icon="solar:gallery-add-bold" width="16" />
                        <span>
                            {uploading
                                ? t("admin.promo.uploading")
                                : imageUrl
                                    ? t("admin.promo.replaceImage")
                                    : t("admin.promo.uploadImage")}
                        </span>
                        <input
                            type="file"
                            accept="image/*"
                            disabled={uploading}
                            onChange={(e) => onUpload(e.target.files?.[0])}
                            className="hidden"
                        />
                    </label>
                    {imageUrl && (
                        <button
                            type="button"
                            onClick={onRemove}
                            className="text-sm text-stone-400 hover:text-red-400 cursor-pointer transition-colors"
                        >
                            {t("admin.promo.remove")}
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};

export default PromoImageField;
