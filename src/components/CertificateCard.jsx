/* eslint-disable react/prop-types */
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Icon } from "@iconify-icon/react";
import { handleSpotlightMove, getSpotlightColor } from "../utils/spotlight";
import { isCloudinaryPdf, getCloudinaryPdfSnapshot, isImageAsset } from "../utils/cloudinaryUpload";
import { formatCertificateDate } from "../utils/certificateDates";
import AnimatedContent from "./animations/AnimatedContent";
import ProtectedImage from "./ui/ProtectedImage";
import { useIsMobile } from "../hooks/useIsMobile";

const CertificateCard = ({ cert, index }) => {
    const { t, i18n } = useTranslation();
    const navigate = useNavigate();
    const isMobile = useIsMobile();
    const isImage = isImageAsset(cert.fileUrl, cert.fileType);
    const isPdfPreview = isCloudinaryPdf(cert.fileUrl);
    const previewUrl = getCloudinaryPdfSnapshot(cert.fileUrl);
    const hasPreview = Boolean(cert.fileUrl && (isImage || isPdfPreview));
    const visibleSkills = (cert.skills || []).slice(0, 3);
    const extraSkillsCount = Math.max((cert.skills || []).length - 3, 0);

    return (
        <AnimatedContent delay={(index % 3) * 0.07} distance={isMobile ? 0 : 22} className="flex flex-col gap-1 h-full">
            <div
                onMouseMove={handleSpotlightMove}
                className="group/card relative flex-1 bg-stone-900/45 border border-white/8 overflow-hidden flex flex-col rounded-3xl"
            >
                <div
                    className="pointer-events-none absolute inset-0 opacity-0 group-hover/card:opacity-100 transition-opacity duration-300 z-0"
                    style={{
                        background: `radial-gradient(280px circle at var(--spot-x, 50%) var(--spot-y, 50%), ${getSpotlightColor(cert.color, 0.2)}, transparent 75%)`,
                    }}
                />
                <div
                    className="absolute -top-6 -right-6 w-40 h-40 rounded-full blur-2xl opacity-5 pointer-events-none"
                    style={{ background: cert.color }}
                />

                {hasPreview && (
                    <div className="relative z-10 w-full aspect-[16/10] overflow-hidden bg-stone-950/70 border-b border-white/10 shrink-0">
                        <ProtectedImage
                            src={previewUrl}
                            alt={cert.title}
                            wrapperClassName="w-full h-full"
                            className="w-full h-full object-cover"
                        />
                    </div>
                )}

                <div className="flex flex-col gap-3 flex-1 p-4 relative z-10">
                    <div className="flex flex-col gap-1.5">
                        {cert.credentialId && (
                            <p className="text-sm font-mono text-stone-400 truncate">ID: {cert.credentialId}</p>
                        )}
                        <h3 className="font-medium text-white text-[17px] leading-snug line-clamp-2">{cert.title}</h3>
                        <p className="text-stone-400 text-[15px] font-medium truncate">
                            {cert.issuer}
                        </p>
                    </div>

                    {visibleSkills.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                            {visibleSkills.map((skill) => (
                                <span
                                    key={skill}
                                    className="text-sm px-2 py-0.5 rounded-lg bg-white/5 text-stone-300 font-medium border border-white/5 whitespace-nowrap"
                                >
                                    {skill}
                                </span>
                            ))}
                            {extraSkillsCount > 0 && (
                                <span
                                    className="text-sm px-2 py-0.5 rounded-lg bg-white/5 text-stone-400 font-medium border border-white/5"
                                >
                                    +{extraSkillsCount}
                                </span>
                            )}
                        </div>
                    )}

                    <div className="flex items-center justify-between pt-3 mt-auto border-t border-white/5">
                        <span className="text-stone-400 text-sm font-medium">
                            {formatCertificateDate(cert, i18n.language, { includeValidity: true })}
                        </span>
                        {cert.credentialUrl && (
                            <a
                                href={cert.credentialUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label="Verify this credential on the issuer's platform"
                                className="flex items-center gap-1.5 text-sm font-medium text-additional hover:opacity-80 transition-opacity"
                            >
                                <Icon icon="solar:verified-check-bold" width="15" />
                                <span className="text-sm">{t("certificateSection.verify")}</span>
                                <Icon icon="solar:arrow-right-up-linear" width="14" />
                            </a>
                        )}
                    </div>
                </div>
            </div>

            {cert.fileUrl && (
                <button
                    onClick={() => {
                        sessionStorage.setItem("home_return_section", "certificates");
                        navigate(`/certificate/${cert.id}`);
                    }}
                    className="relative overflow-hidden group/btn w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl bg-stone-900/75 hover:bg-stone-800/90 text-white text-sm font-medium transition-colors duration-300 border border-white/10 active:scale-[0.99] cursor-pointer shrink-0"
                >
                    <span className="pointer-events-none absolute inset-0 animate-shiny-sweep md:animate-none md:-translate-x-full md:group-hover/btn:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-white/20 to-transparent -skew-x-12" />
                    <Icon icon={isImage ? "solar:gallery-bold" : "solar:file-text-bold"} width="20" className="relative z-10" />
                    <span className="text-sm font-medium relative z-10">
                        {isImage ? t("certificateSection.viewImage") : t("certificateSection.viewPdf")}
                    </span>
                </button>
            )}
        </AnimatedContent>
    );
};

export default CertificateCard;

