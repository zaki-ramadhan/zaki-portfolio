import { useState, useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { Icon } from "@iconify-icon/react";
import { fetchCertificates, getCachedCertificates } from "../utils/portfolioService";
import CertificateCard from "../components/CertificateCard";
import ShowMoreButton from "../components/ShowMoreButton";
import AnimatedContent from "../components/animations/AnimatedContent";
import { useIsMobile } from "../hooks/useIsMobile";

export default function CertificateSection() {
    const { t } = useTranslation();
    const isMobile = useIsMobile();
    const [selected, setSelected] = useState("All");
    const [certificates, setCertificates] = useState(() => getCachedCertificates());
    const scrollRef = useRef(null);

    useEffect(() => {
        let cancelled = false;
        fetchCertificates()
            .then((data) => {
                if (!cancelled) setCertificates(data);
            })
            .catch((error) => {
                console.error("Error fetching certificates:", error);
            });
        return () => {
            cancelled = true;
        };
    }, []);

    const categories = ["All", ...Array.from(new Set(certificates.map(c => c.category).filter(Boolean))).sort()];

    // Reset missing category
    useEffect(() => {
        if (selected !== "All" && !categories.includes(selected)) setSelected("All");
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [certificates]);

    const [isExpanded, setIsExpanded] = useState(false);

    const filtered = certificates.filter(c => selected === "All" || c.category === selected);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollLeft = 0;
        }
    }, [selected]);

    const displayCertificates = isExpanded ? filtered : filtered.slice(0, 6);
    const canToggleExpand = filtered.length > 6;

    const getCatCount = (cat) =>
        cat === "All" ? certificates.length : certificates.filter(c => c.category === cat).length;


    return (
        <section id="certificates" className="container mx-auto py-4">

            {/* Heading */}
            <AnimatedContent direction="horizontal" reverse distance={24} className="flex items-center w-full mb-6">
                <h2 className="heading text-nowrap text-3xl md:text-3xl lg:text-4xl ml-1">
                    {t("certificateSection.title")}
                </h2>
                <span className="inline w-full grow h-[0.05rem] bg-gradient-to-r from-stone-400 from-20% to-stone-200/0 ml-4" />
            </AnimatedContent>

            {/* Category Filter Row */}
            <div className="flex flex-wrap gap-2 mb-8">
                {categories.map((cat, idx) => (
                    <AnimatedContent key={cat} delay={idx * 0.06} distance={14} duration={0.45}>
                        <button
                            onClick={() => { setSelected(cat); setIsExpanded(false); }}
                            className={`px-4 py-2.5 rounded-xl text-sm md:text-[15px] font-Archivo font-medium transition-all duration-300 border whitespace-nowrap flex items-center gap-2 ${
                                selected === cat
                                    ? "bg-additional text-stone-900 border-additional shadow-lg shadow-additional/20"
                                    : "bg-stone-900/40 text-stone-400 border-white/5 hover:border-white/20 hover:text-white"
                            }`}
                        >
                            <span>{cat}</span>
                            <span className={`text-[13px] md:text-[14px] font-medium px-2 py-0.5 rounded-lg transition-all ${
                                selected === cat ? "bg-stone-900/20 text-stone-900" : "bg-white/10 text-stone-300"
                            }`}>
                                {getCatCount(cat)}
                            </span>
                        </button>
                    </AnimatedContent>
                ))}
            </div>

            {/* Grid */}
            <div
                ref={scrollRef}
                className={`grid ${
                    filtered.length > 2
                        ? "grid-flow-col grid-rows-2 auto-cols-[84%] overflow-x-auto overflow-y-hidden touch-pan-x snap-x snap-mandatory scrollbar-none py-1 -my-1"
                        : "grid-cols-1"
                } gap-4 md:grid-flow-row md:grid-rows-none md:grid-cols-2 xl:grid-cols-3 md:overflow-visible md:py-0 md:my-0`}
            >
                {(isMobile ? filtered : displayCertificates).map((cert, i) => (
                    <div key={cert.id || i} className="snap-start min-w-0 flex">
                        <CertificateCard cert={cert} index={i} />
                    </div>
                ))}
            </div>

            {!isMobile && canToggleExpand && (
                <ShowMoreButton
                    className="mt-12 mb-4"
                    isExpanded={isExpanded}
                    label={
                        isExpanded
                            ? t("certificateSection.showLess")
                            : t("certificateSection.showMore", { count: filtered.length })
                    }
                    onClick={() => setIsExpanded((prev) => !prev)}
                />
            )}

            {/* Empty state */}
            {filtered.length === 0 && (
                <div className="flex flex-col items-center justify-center py-20 text-stone-400">
                    <Icon icon="solar:diploma-broken" width="48" className="opacity-60 mb-3" />
                    <p className="text-sm font-medium">{t("certificateSection.empty")}</p>
                </div>
            )}
        </section>
    );
}

