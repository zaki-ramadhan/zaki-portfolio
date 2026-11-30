import { lazy, Suspense } from "react";
import Card from "./Card";
import avatarAi from "@assets/images/me.webp";
import HelloCard from "./HelloCard";
import LazySection from "./ui/LazySection";

const AboutSection = lazy(() => import("@sections/AboutSection"));
const TechStackCard = lazy(() => import("./TechStackCard"));
const WorkflowSection = lazy(() => import("@sections/WorkflowSection"));
const ProjectSection = lazy(() => import("@sections/ProjectSection"));
const CertificateSection = lazy(() => import("@sections/CertificateSection"));
const ContactSection = lazy(() => import("@sections/ContactSection"));

const SectionFallback = () => <div className="min-h-[240px]" aria-hidden="true" />;

const Cards = () => {
	return (
		<main
			id="cards"
			className="w-full mx-auto pt-2 pb-4 px-0 md:py-4 md:px-10 lg:px-14 flex flex-col gap-24 md:gap-32 lg:gap-40"
		>
			<div className="card__wrp container mx-auto flex flex-col lg:flex-row gap-4">
				<HelloCard />

				<Card
					is_image
					onContextMenu={(e) => e.preventDefault()}
					onDragStart={(e) => e.preventDefault()}
					className={
						"card hidden lg:inline-block group lg:basis-2/4 xl:basis-2/4 max-w-80 rounded-es-lg border border-secondary/15 overflow-hidden relative select-none"
					}
				>
					<img
						src={avatarAi}
						alt="avatar ai"
						fetchPriority="high"
						loading="eager"
						decoding="async"
						draggable={false}
						className="w-full h-full object-cover object-center select-none pointer-events-none group-hover:scale-105 transition-transform duration-700"
					/>
					{/* Transparent interaction shield & bottom shadow overlay */}
					<div
						onContextMenu={(e) => e.preventDefault()}
						onDragStart={(e) => e.preventDefault()}
						className="absolute inset-0 z-10 bg-gradient-to-t from-black/80 via-black/10 to-transparent opacity-70 group-hover:opacity-90 transition-opacity duration-700"
					/>
					{/* Shiny Hover Sweep */}
					<span className="pointer-events-none absolute inset-0 z-20 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/20 to-transparent -skew-x-12" />
				</Card>
			</div>

			<Suspense fallback={<SectionFallback />}>
				<AboutSection />
			</Suspense>
			<LazySection id="tech-stack" minHeight={420}>
				<TechStackCard />
			</LazySection>
			<LazySection id="workflow" minHeight={360}>
				<WorkflowSection />
			</LazySection>
			<LazySection id="projects" minHeight={520}>
				<ProjectSection />
			</LazySection>
			<LazySection id="certificates" minHeight={420}>
				<CertificateSection />
			</LazySection>
			<LazySection id="contact" minHeight={420}>
				<ContactSection />
			</LazySection>
		</main>
	);
};

export default Cards;
