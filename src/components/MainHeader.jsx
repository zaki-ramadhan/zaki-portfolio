/* eslint-disable react/prop-types */
import { Icon } from "@iconify-icon/react";
import { useTranslation } from "react-i18next";
import { useState, useEffect } from "react";
import { navigationData } from "@utils/navigationData";
import { useAuth } from "../utils/useAuth";
import { Link } from "react-router-dom";
import RollingRole from "./RollingRole";
import { useBackToClose } from "../hooks/useBackToClose";

const MainHeader = ({ children }) => {
	const { t } = useTranslation();
	const { user } = useAuth();
	const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
	const [isScrolled, setIsScrolled] = useState(false);
	const [isVisible, setIsVisible] = useState(true);
	const [activeSection, setActiveSection] = useState("");

	useEffect(() => {
		const sectionIds = navigationData.map((item) => item.href.replace(/^#/, ""));
		const elements = sectionIds
			.map((id) => document.getElementById(id))
			.filter(Boolean);
		if (elements.length === 0 || typeof IntersectionObserver === "undefined") return;

		const observer = new IntersectionObserver(
			(entries) => {
				const visible = entries
					.filter((entry) => entry.isIntersecting)
					.sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
				if (visible?.target?.id) {
					setActiveSection(visible.target.id);
				}
			},
			{ rootMargin: "-30% 0px -55% 0px", threshold: [0.1, 0.35, 0.6] }
		);

		elements.forEach((el) => observer.observe(el));
		return () => observer.disconnect();
	}, []);

	useEffect(() => {
		let lastY = window.scrollY;
		const handleScroll = () => {
			const currentY = window.scrollY;
			setIsScrolled(prev => (prev ? currentY > 15 : currentY > 40));

			if (currentY <= 50) {
				setIsVisible(true);
			} else if (currentY > lastY + 12 && currentY > 90) {
				setIsVisible(false);
			} else if (currentY < lastY - 12) {
				setIsVisible(true);
			}

			lastY = currentY;
		};
		window.addEventListener("scroll", handleScroll, { passive: true });
		return () => window.removeEventListener("scroll", handleScroll);
	}, []);

	const toggleMobileMenu = () => {
		setIsMobileMenuOpen(!isMobileMenuOpen);
	};

	const closeMobileMenu = () => {
		setIsMobileMenuOpen(false);
	};

	const suppressBackOnNavigate = useBackToClose(isMobileMenuOpen, closeMobileMenu);

	const handleMobileNavClick = () => {
		suppressBackOnNavigate();
		setIsMobileMenuOpen(false);
	};

	useEffect(() => {
		if (isMobileMenuOpen) {
			document.body.style.overflow = 'hidden';
		} else {
			document.body.style.overflow = 'unset';
		}
		return () => { document.body.style.overflow = 'unset'; };
	}, [isMobileMenuOpen]);

	const navLinks = (isMobile = false) => (
		<ul className={`${isMobile ? 'divide-y divide-white/10' : 'hidden md:flex md:gap-7 lg:gap-12 text-secondary text-lg *:hover:text-white *:active:text-white *:duration-100 lg:text-base'}`}>
			{navigationData.map((navItem, index) => {
				const sectionId = navItem.href.replace(/^#/, "");
				const isActive = activeSection === sectionId;
				return (
					<li key={index}>
						<a 
							href={`${import.meta.env.BASE_URL}${navItem.href}`} 
							onClick={isMobile ? handleMobileNavClick : undefined}
							aria-current={isActive ? "location" : undefined}
							className={
								isMobile
									? `group flex items-center justify-between py-3.5 px-2 rounded-xl hover:bg-white/5 transition-all text-2xl font-medium ${isActive ? "text-additional bg-white/5" : "text-white"}`
									: `transition-colors ${isActive ? "text-white font-medium" : ""}`
							}
						>
							{t(navItem.labelKey)}
							{isMobile && <Icon icon="solar:arrow-right-up-linear" width="22" className="opacity-50 group-hover:opacity-100 group-hover:translate-x-1 group-hover:-translate-y-1 transition-all duration-300" />}
						</a>
					</li>
				);
			})}
			{user && (
				<li>
					<Link 
						to="/0/admin" 
						onClick={isMobile ? handleMobileNavClick : undefined} 
						className={`transition-all flex items-center gap-2 ${isMobile ? 'group justify-between py-3.5 px-2 rounded-xl hover:bg-white/5 text-2xl font-medium text-white' : 'text-additional hover:text-white'}`}
					>
						<span>{t("header.dashboard")}</span>
						{isMobile && <Icon icon="solar:arrow-right-up-linear" width="22" className="opacity-50 group-hover:opacity-100 group-hover:translate-x-1 group-hover:-translate-y-1 transition-all duration-300" />}
					</Link>
				</li>
			)}
		</ul>
	);

	return (
		<>
			<a
				href="#about"
				className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[120] focus:px-4 focus:py-2 focus:rounded-xl focus:bg-additional focus:text-stone-950 focus:text-sm focus:font-medium"
			>
				Skip to content
			</a>
			<header
				id="main-header"
				className={`sticky top-0 z-[60] w-full border-b py-4 md:py-5 transition-all duration-300 ease-in-out ${
					isVisible ? "translate-y-0 opacity-100" : "-translate-y-full opacity-0"
				} ${
					isScrolled 
					? "bg-primary/90 backdrop-blur-xl shadow-2xl border-white/10" 
					: "bg-transparent border-transparent"
				}`}
			>
				<div className="container mx-auto px-3 md:px-12 lg:px-14 flex justify-between items-center gap-3">
					<div className="dev-name hidden md:flex items-center gap-1.5 flex-1 min-w-0">
						<h1 className="text-lg md:text-xl lg:text-base font-medium text-white shrink-0">
							Zaki R,
						</h1>
						<RollingRole className="text-secondary text-sm sm:text-base" />
					</div>
					<nav className="flex items-center justify-between md:justify-end w-full md:w-auto gap-3 sm:gap-4 shrink-0">
						{navLinks()}
						{children}
						<button 
							onClick={toggleMobileMenu} 
							className="md:hidden w-10 h-10 flex items-center justify-center text-secondary hover:text-white transition-colors"
							aria-label="Open navigation menu"
						>
							<Icon icon="hugeicons:menu-01" width="24" />
						</button>
					</nav>
				</div>
			</header>

			{/* MOBILE DRAWER BACKDROP */}
			<div
				onClick={closeMobileMenu}
				aria-hidden={!isMobileMenuOpen}
				className={`md:hidden fixed inset-0 bg-black/60 backdrop-blur-sm z-[95] transition-opacity duration-300 ${
					isMobileMenuOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
				}`}
			/>

			{/* MOBILE SIDE DRAWER */}
			<nav
				aria-hidden={!isMobileMenuOpen}
				className={`md:hidden fixed top-0 right-0 bottom-0 w-[80%] max-w-sm bg-stone-950/95 backdrop-blur-2xl border-l border-white/10 shadow-2xl z-[100] transition-transform duration-300 ease-out ${
					isMobileMenuOpen ? "translate-x-0" : "translate-x-full"
				}`}
			>
				<div className="flex flex-col h-full p-6">
					<div className="flex justify-between items-center gap-3 mb-10 pb-4 border-b border-white/10">
						<div className="flex flex-col min-w-0">
							<h2 className="text-xl font-medium text-white">Zaki R</h2>
							<RollingRole className="text-sm text-secondary" />
						</div>
						<button onClick={closeMobileMenu} aria-label="Close navigation menu" className="w-10 h-10 flex items-center justify-center bg-white/5 rounded-xl text-white hover:bg-white/10 transition-all shrink-0">
							<Icon icon="line-md:close" width="22" />
						</button>
					</div>
					<div className="flex-1 overflow-y-auto">
						{navLinks(true)}
					</div>
				</div>
			</nav>
		</>
	);
};

export default MainHeader;
