/* eslint-disable react/prop-types */
import { Icon } from "@iconify-icon/react";
import { handleSpotlightMove, getSpotlightColor } from "../../../utils/spotlight";
import { isCloudinaryPdf, getCloudinaryPdfSnapshot, isImageAsset } from "../../../utils/cloudinaryUpload";
import PDFPreview from "../inputs/PDFPreview";
import ProtectedImage from "../../ui/ProtectedImage";

const CertificateStylePreview = ({ formData, certificateFile, previewUrl }) => {
    const isImage =
        (previewUrl && certificateFile?.type?.startsWith("image/")) ||
        isImageAsset(formData.fileUrl, formData.fileType);

    const isPDF =
        certificateFile?.type === "application/pdf" ||
        Boolean(formData.fileUrl && (formData.fileType === "document" || formData.fileUrl.toLowerCase().endsWith(".pdf")));

    const isCloudinaryPDF = !certificateFile && isCloudinaryPdf(formData.fileUrl);
    const imagePreviewSrc = previewUrl || (isCloudinaryPDF ? getCloudinaryPdfSnapshot(formData.fileUrl) : isImage ? formData.fileUrl : null);
    const skills = formData.skills || [];
    const visibleSkills = skills.slice(0, 3);
    const extraCount = Math.max(skills.length - 3, 0);

    return (
        <div className="space-y-2">
            <div className="flex items-center px-1">
                <label className="text-sm text-stone-400 font-medium">Live Card Preview</label>
            </div>

            <div
                onMouseMove={handleSpotlightMove}
                className="group/card relative bg-stone-900/45 border border-white/8 overflow-hidden flex flex-col rounded-3xl select-none"
            >
                <div
                    className="pointer-events-none absolute inset-0 opacity-0 group-hover/card:opacity-100 transition-opacity duration-300 z-0"
                    style={{
                        background: `radial-gradient(280px circle at var(--spot-x, 50%) var(--spot-y, 50%), ${getSpotlightColor(formData.color, 0.2)}, transparent 75%)`,
                    }}
                />
                <div
                    className="absolute -top-6 -right-6 w-40 h-40 rounded-full blur-2xl opacity-10 pointer-events-none"
                    style={{ background: formData.color }}
                />

                <div className="relative z-10 w-full aspect-[16/10] overflow-hidden bg-stone-950/70 border-b border-white/10 shrink-0 flex items-center justify-center">
                    {imagePreviewSrc ? (
                        <ProtectedImage
                            src={imagePreviewSrc}
                            alt={formData.title || "Certificate preview"}
                            wrapperClassName="w-full h-full"
                            className="w-full h-full object-cover"
                        />
                    ) : isPDF ? (
                        <PDFPreview
                            file={certificateFile}
                            url={formData.fileUrl}
                            width={420}
                            className="w-full h-full object-cover"
                        />
                    ) : (
                        <div className="flex flex-col items-center gap-2 text-stone-500 p-4 text-center">
                            <Icon icon="solar:document-text-linear" width="28" />
                            <span className="text-xs">Upload certificate in File tab to preview</span>
                        </div>
                    )}
                </div>

                <div className="flex flex-col gap-2.5 p-4 relative z-10">
                    <div className="flex flex-col gap-1">
                        {formData.credentialId && (
                            <p className="text-[11px] font-mono text-stone-400 truncate">ID: {formData.credentialId}</p>
                        )}
                        <h3 className="font-medium text-white text-sm leading-snug line-clamp-1">
                            {formData.title || "Certificate Title"}
                        </h3>
                        <p className="text-stone-400 text-xs font-medium truncate">
                            {formData.issuer || "Issuer Name"}
                        </p>
                    </div>

                    {visibleSkills.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                            {visibleSkills.map((skill) => (
                                <span
                                    key={skill}
                                    className="text-[11px] px-2 py-0.5 rounded-lg bg-white/5 text-stone-300 font-medium border border-white/5"
                                >
                                    {skill}
                                </span>
                            ))}
                            {extraCount > 0 && (
                                <span className="text-[11px] px-2 py-0.5 rounded-lg bg-white/5 text-stone-400 font-medium border border-white/5">
                                    +{extraCount}
                                </span>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default CertificateStylePreview;

