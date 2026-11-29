import Card from "./Card";
import avatarAi from "@assets/images/me.webp";
import ProjectSection from '@sections/ProjectSection';
import CertificateSection from '@sections/CertificateSection';
import ContactSection from '@sections/ContactSection';
import HelloCard from "./HelloCard";
import AboutSection from "@sections/AboutSection";
import TechStackCard from "./TechStackCard";
import WorkflowSection from '@sections/WorkflowSection';
import FadeContent from "./animations/FadeContent";

const Cards = () => {
	return (
		<main
			id="cards"
			className="container mx-auto pt-2 pb-4 px-1.5 md:py-4 md:px-10 lg:px-14 flex flex-col gap-24 md:gap-32 lg:gap-40"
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
					<FadeContent immediate delay={0.12} scale={0.97} className="w-full h-full">
						<div
							role="img"
							aria-label="avatar ai"
							style={{ backgroundImage: `url(${avatarAi})` }}
							className="w-full h-full bg-cover bg-center select-none pointer-events-none group-hover:scale-105 transition-transform duration-700"
						/>
					</FadeContent>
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

			<AboutSection />
			<TechStackCard />
			<WorkflowSection />

			<ProjectSection />
			<CertificateSection />
			<ContactSection />
		</main>
	);
};

export default Cards;
