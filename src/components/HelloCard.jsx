import Card from "./Card";
import Badge from "./Badge";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { Icon } from "@iconify-icon/react";
import ListSocialMedia from "./ListSocialMedia";
import BlurText from "./animations/BlurText";
import AnimatedContent from "./animations/AnimatedContent";
import FadeContent from "./animations/FadeContent";

const HelloCard = () => {
    const { t, i18n } = useTranslation();

    const title = useMemo(() => t("helloCard.title"), [t]);
    const subtitle = useMemo(() => t("helloCard.subtitle"), [t]);
    const socmeds = useMemo(() => <ListSocialMedia size={30} />, []);

    return (
        <Card
            id="profile"
            typeCard="hello-card"
            setBgColor="bg-linear-340/srgb from-additional from-[-110%] to-primary to-55%"
            className="justify-between lg:rounded-ee-lg lg:basis-2/4 xl:basis-3/4 !pb-7 sm:!pb-8"
        >
            <header className="flex items-center justify-between">
                <Badge />
                {socmeds}
            </header>
            <BlurText
                as="h1"
                text={title}
                immediate
                delay={0.3}
                stepDelay={0.09}
                className="text-5xl sm:w-50 md:w-150 -mt-2 md:mt-0 font-Archivo font-light leading-14"
                style={{ hyphens: 'auto', overflowWrap: 'break-word' }}
                lang={i18n.language}
            />
            <div className="flex flex-col gap-5">
                <AnimatedContent immediate distance={16} delay={0.55}>
                    <p
                        className="text-secondary text-sm md:text-base w-10/12 lg:w-9/12 font-light"
                        style={{ hyphens: 'auto', overflowWrap: 'break-word' }}
                        lang={i18n.language}
                    >
                        {subtitle}
                    </p>
                </AnimatedContent>

                <FadeContent immediate delay={0.72} scale={0.96} className="w-fit">
                    <a
                        href="#contact"
                        className="group relative overflow-hidden inline-flex items-center gap-3 pl-5 pr-1.5 py-1.5 rounded-full bg-black/45 hover:bg-black/60 backdrop-blur-sm border border-white/15 hover:border-white/25 text-white text-sm md:text-base font-medium transition-colors duration-300 w-fit shrink-0 active:scale-95 shadow-lg"
                    >
                        <span className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-white/25 to-transparent -skew-x-12" />
                        <span className="relative z-10">{t("helloCard.cta")}</span>
                        <span className="relative z-10 w-9 h-9 rounded-full bg-white text-stone-950 flex items-center justify-center">
                            <Icon
                                icon="solar:plain-bold"
                                width="20"
                                className="group-hover:translate-y-0.5 transition-transform duration-300"
                            />
                        </span>
                    </a>
                </FadeContent>
            </div>
        </Card>
    );
};

export default HelloCard;
