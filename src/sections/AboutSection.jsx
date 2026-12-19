import { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import { Icon } from "@iconify-icon/react";
import { useTranslation } from "react-i18next";
import { fetchExperiences, fetchCertificates } from "@utils/portfolioService";
import { fetchCvSettings } from "@utils/cvService";
import { experienceList } from "@utils/aboutData";
import { formatExperiencePeriod } from "@utils/experienceValidation";
import { handleSpotlightMove } from "@utils/spotlight";
import AnimatedContent from "@components/animations/AnimatedContent";
import FadeContent from "@components/animations/FadeContent";
import BorderHighlight from "@components/ui/BorderHighlight";
import DotGridReveal from "@components/ui/DotGridReveal";
import ProtectedImage from "@components/ui/ProtectedImage";
import AdminQuickEditButton from "@components/ui/AdminQuickEditButton";
import PixelSwap from "@components/animations/PixelSwap";
import graduationPhoto from "@assets/images/me_graduation.webp";
import { useIsMobile } from "../hooks/useIsMobile";

const AboutSection = () => {
    const { t, i18n } = useTranslation();
    const isMobile = useIsMobile();
    const [hasInteracted, setHasInteracted] = useState(false);
    const [dbExperiences, setDbExperiences] = useState([]);
    const [validCertIds, setValidCertIds] = useState(() => new Set());
    const [cvEnabled, setCvEnabled] = useState(false);
    const lang = i18n.language?.startsWith("id") ? "id" : "en";
    const rawCvUrl = String(import.meta.env.VITE_CV_URL || "").trim();
    const cvUrl = (() => {
        if (!rawCvUrl) return "";
        if (/^https?:\/\//i.test(rawCvUrl) || rawCvUrl.startsWith("/")) return rawCvUrl;
        if (/^[a-z][a-z0-9+.-]*:/i.test(rawCvUrl)) return "";
        const normalized = rawCvUrl.replace(/^public[/\\]/i, "").replace(/\\/g, "/");
        return `${import.meta.env.BASE_URL}${normalized.replace(/^\/+/, "")}`;
    })();

    useEffect(() => {
        let cancelled = false;
        fetchExperiences()
            .then((data) => {
                if (!cancelled && data.length > 0) setDbExperiences(data);
            })
            .catch(() => {
                // Silent fallback to static experienceList
            });
        fetchCertificates()
            .then((certs) => {
                if (!cancelled && Array.isArray(certs)) {
                    setValidCertIds(new Set(certs.map((c) => c.id)));
                }
            })
            .catch(() => {});
        fetchCvSettings()
            .then((res) => {
                if (!cancelled) setCvEnabled(res.cvEnabled);
            })
            .catch(() => {
                if (!cancelled) setCvEnabled(true);
            });
        return () => {
            cancelled = true;
        };
    }, []);

    const items = useMemo(() => (dbExperiences.length > 0
        ? dbExperiences.map((item) => ({
              id: item.id,
              role: (lang === "id" ? item.role_id : item.role_en) || item.role_en,
              org: item.org || "",
              period: formatExperiencePeriod(item, lang),
              certificateId: item.certificateId || "",
              highlights: ((lang === "id" ? item.highlights_id : item.highlights_en) || item.highlights_en || []).slice(0, 4),
          }))
        : experienceList.map((item) => {
              const raw = t(item.highlightsKey, { returnObjects: true });
              return {
                  id: item.id,
                  role: t(item.roleKey),
                  org: t(item.orgKey),
                  period: t(item.periodKey),
                  certificateId: "",
                  highlights: Array.isArray(raw) ? raw.slice(0, 4) : [],
              };
          })), [dbExperiences, lang, t]);

    return (
        <section id="about" className="container mx-auto py-4">
            <div className="flex flex-col w-full gap-6">
                <AnimatedContent direction="horizontal" reverse distance={24} className="flex items-center w-full">
                    <h2 className="heading text-nowrap text-3xl md:text-3xl lg:text-4xl ml-1">
                        {t("aboutSection.title")}
                    </h2>
                    <span className="inline w-full grow h-[0.05rem] bg-gradient-to-r from-stone-400 from-20% to-stone-200/0 ml-4" />
                </AnimatedContent>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                    {/* Left: Short Bio + Full-Bleed Photo with Floating Education Card (Sticky on Desktop) */}
                    <FadeContent className="lg:col-span-5 lg:sticky lg:top-24 lg:self-start">
                        <div
                            onMouseMove={handleSpotlightMove}
                            className="group/about relative overflow-hidden rounded-3xl bg-stone-900/40 border border-white/10 hover:border-white/20 transition-colors duration-300 flex flex-col justify-between"
                        >
                            <BorderHighlight groupClass="group-hover/about:opacity-100" size={240} />
                            <DotGridReveal groupClass="group-hover/about:opacity-100" />
                            <div className="relative z-10 p-6 pb-5 space-y-2">
                                <span className="text-sm font-medium text-additional">
                                    {t("aboutSection.bioLabel")}
                                </span>
                                <p className="text-sm sm:text-base text-stone-300 leading-relaxed font-light">
                                    {t("aboutSection.bioText")}
                                </p>
                                {cvUrl && cvEnabled && (
                                    <div className="pt-2">
                                        <a
                                            href={cvUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 hover:border-additional/40 text-sm text-stone-200 hover:text-white transition-all"
                                        >
                                            <Icon icon="solar:document-text-linear" width="17" className="text-additional" />
                                            <span>{t("aboutSection.viewCv")}</span>
                                        </a>
                                    </div>
                                )}
                            </div>

                            {/* Full-Bleed Bottom Photo (4:3 Landscape, Pixel Swap on Hover/Tap) + Floating Education Card */}
                            <div className="relative w-full aspect-[4/3] overflow-hidden select-none">
                                <PixelSwap
                                    pattern="pointer"
                                    pixelSize={48}
                                    pixelRadius={0}
                                    duration={400}
                                    pixelDuration={350}
                                    randomness={0.2}
                                    bounce={0.3}
                                    trigger={isMobile ? "click" : "hover"}
                                    onActiveChange={() => setHasInteracted(true)}
                                    gap={0}
                                    pixelScale={0}
                                    pixelSpin={0}
                                    intro
                                    aspectRatio="4 / 3"
                                    className="w-full h-full"
                                    firstContent={
                                        <ProtectedImage
                                            src={`${import.meta.env.BASE_URL}polindra.webp`}
                                            alt="Politeknik Negeri Indramayu"
                                            loading="eager"
                                            wrapperClassName="w-full h-full"
                                            className="w-full h-full object-cover object-center grayscale contrast-105"
                                        />
                                    }
                                    secondContent={
                                        <ProtectedImage
                                            src={graduationPhoto}
                                            alt="Zaki Ramadhan Graduation"
                                            loading="eager"
                                            wrapperClassName="w-full h-full"
                                            className="w-full h-full object-cover object-[50%_18%] grayscale contrast-95 brightness-95"
                                        />
                                    }
                                />
                                <div className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-b from-stone-900/50 via-transparent to-black/75" />
                                {!hasInteracted && (
                                    <div
                                        aria-hidden="true"
                                        className="pointer-events-none absolute top-3 right-3 z-20 w-9 h-9 rounded-full bg-black/55 backdrop-blur-md border border-white/15 flex items-center justify-center text-white/90 shadow-lg animate-pulse"
                                    >
                                        <Icon icon="lucide:mouse-pointer-click" width="18" />
                                    </div>
                                )}

                                <div className="absolute bottom-3 inset-x-3 z-10 p-3.5 rounded-2xl bg-stone-950/75 backdrop-blur-md border border-white/10 flex flex-wrap items-center justify-between gap-2">
                                    <div className="min-w-0">
                                        <h3 className="font-Archivo text-sm font-medium text-white truncate">
                                            {t("aboutSection.education.major")}
                                        </h3>
                                        <p className="text-sm text-stone-300 truncate">
                                            {t("aboutSection.education.school")}, {t("aboutSection.education.year")}
                                        </p>
                                    </div>
                                    <span className="text-sm font-medium text-additional shrink-0">
                                        {t("aboutSection.education.gpa")}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </FadeContent>

                    {/* Right: Editorial Stacked Experience Cards */}
                    <div
                        className={`lg:col-span-7 grid ${
                            isMobile && items.length > 1
                                ? "grid-flow-col grid-rows-1 auto-cols-[86%] overflow-x-auto overflow-y-hidden touch-pan-x snap-x snap-mandatory scrollbar-none py-1 -my-1"
                                : "grid-cols-1"
                        } gap-3.5 md:flex md:flex-col md:overflow-visible md:py-0 md:my-0`}
                    >
                        {items.map((item, index) => {
                            const isEven = index % 2 === 0;
                            const baseDelay = index * 0.1;

                            return (
                                <AnimatedContent key={item.id} delay={baseDelay} distance={isMobile ? 0 : 22} className="snap-start h-full md:h-auto min-w-0">
                                    <div
                                        onMouseMove={handleSpotlightMove}
                                        className={`group/exp relative overflow-hidden h-full md:h-auto min-h-44 sm:min-h-48 p-5 sm:p-6 rounded-3xl border transition-colors duration-300 flex flex-col justify-between gap-6 ${
                                            isEven
                                                ? "bg-additional/[0.07] border-additional/25 hover:border-additional/40 hover:bg-additional/[0.11]"
                                                : "bg-stone-900/45 border-white/10 hover:border-white/20 hover:bg-stone-900/65"
                                        }`}
                                    >
                                        <BorderHighlight groupClass="group-hover/exp:opacity-100" size={240} />
                                        <div
                                            aria-hidden="true"
                                            className="pointer-events-none absolute -bottom-12 -right-12 w-36 h-36 rounded-full blur-3xl opacity-15 group-hover/exp:opacity-30 transition-opacity duration-500 bg-additional z-0"
                                        />

                                        <FadeContent delay={baseDelay + 0.08} duration={0.45} className="relative z-10 flex items-start justify-between gap-3">
                                            <h3 className="text-lg sm:text-xl font-normal text-stone-100 leading-snug group-hover/exp:text-white transition-colors max-w-xl">
                                                {item.role}
                                            </h3>
                                            {item.id && (
                                                <AdminQuickEditButton
                                                    to={`/0/admin?editExperience=${encodeURIComponent(item.id)}`}
                                                    ariaLabel="Edit experience in admin"
                                                    iconOnly
                                                />
                                            )}
                                        </FadeContent>

                                        <div className="relative z-10 grid grid-cols-1 sm:grid-cols-12 gap-4 items-stretch flex-1">
                                            <FadeContent
                                                delay={baseDelay + 0.14}
                                                duration={0.45}
                                                className="sm:col-span-4 relative pl-3.5 flex flex-col justify-between gap-2"
                                            >
                                                <span
                                                    aria-hidden="true"
                                                    className="absolute left-0 top-1 bottom-1 w-px"
                                                    style={{
                                                        backgroundImage: isEven
                                                            ? "repeating-linear-gradient(to bottom, rgba(196, 177, 172, 0.35) 0 8px, transparent 8px 15px)"
                                                            : "repeating-linear-gradient(to bottom, rgba(255, 255, 255, 0.18) 0 8px, transparent 8px 15px)",
                                                    }}
                                                />
                                                {item.org ? (
                                                    <p className="text-sm text-additional/90 font-normal">
                                                        {item.org}
                                                    </p>
                                                ) : (
                                                    <span />
                                                )}
                                                <div className="space-y-2">
                                                    <span className="block text-sm text-stone-400 font-light">
                                                        {item.period}
                                                    </span>
                                                    {item.certificateId && validCertIds.has(item.certificateId) && (
                                                        <Link
                                                            to={`/certificate/${item.certificateId}`}
                                                            onClick={() => sessionStorage.setItem("home_return_section", "about")}
                                                            className="inline-flex items-center gap-1.5 text-sm text-additional hover:text-white transition-colors group/cert"
                                                        >
                                                            <Icon icon="solar:diploma-verified-bold" width="14" />
                                                            <span>{t("aboutSection.viewCertificate")}</span>
                                                            <Icon icon="solar:arrow-right-up-linear" width="13" className="opacity-70 group-hover/cert:translate-x-0.5 group-hover/cert:-translate-y-0.5 transition-transform" />
                                                        </Link>
                                                    )}
                                                </div>
                                            </FadeContent>
                                            <ol className="sm:col-span-8 relative border-l border-white/15 pl-4 space-y-2.5 self-end">
                                                {item.highlights.map((point, i) => (
                                                    <li key={i} className="relative text-sm text-stone-300 leading-relaxed font-light">
                                                        <AnimatedContent
                                                            direction="horizontal"
                                                            distance={14}
                                                            delay={baseDelay + 0.16 + i * 0.07}
                                                            duration={0.4}
                                                        >
                                                            <span
                                                                aria-hidden="true"
                                                                className="inline-block absolute -left-[20.5px] top-1.5 w-2 h-2 rounded-full border border-additional/80 bg-stone-950"
                                                            />
                                                            {point}
                                                        </AnimatedContent>
                                                    </li>
                                                ))}
                                            </ol>
                                        </div>
                                    </div>
                                </AnimatedContent>
                            );
                        })}
                    </div>
                </div>
            </div>
        </section>
    );
};

export default AboutSection;
