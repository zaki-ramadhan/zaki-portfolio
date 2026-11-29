/* eslint-disable react/prop-types */
import { Icon } from "@iconify-icon/react";
import { useTranslation } from "react-i18next";
import { useState, useEffect } from "react";
import { navigationData } from "@utils/navigationData";
import { useAuth } from "../utils/useAuth";
import { Link } from "react-router-dom";
import RollingRole from "./RollingRole";

const MainHeader = ({ children }) => {
	const { t } = useTranslation();
	const { user } = useAuth();
	const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
	const [isScrolled, setIsScrolled] = useState(false);
	const [isVisible, setIsVisible] = useState(true);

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

	useEffect(() => {
		if (isMobileMenuOpen) {
			document.body.style.overflow = 'hidden';
		} else {
			document.body.style.overflow = 'unset';
		}
		return () => { document.body.style.overflow = 'unset'; };
	}, [isMobileMenuOpen]);

	const navLinks = (isMobile = false) => (
		<ul className={`${isMobile ? 'space-y-2.5' : 'hidden md:flex md:gap-7 lg:gap-12 text-secondary text-lg *:hover:text-white *:active:text-white *:duration-100 lg:text-base'}`}>
			{navigationData.map((navItem, index) => (
				<li key={index}>
					<a 
						href={`${import.meta.env.BASE_URL}${navItem.href}`} 
						onClick={isMobile ? closeMobileMenu : undefined}
						className={isMobile ? "group flex items-center justify-between py-3.5 px-4 rounded-2xl bg-white/5 hover:bg-white/10 transition-all font-medium text-white/90 hover:text-white" : ""}
					>
						{t(navItem.labelKey)}
						{isMobile && <Icon icon="solar:arrow-right-up-linear" width="20" className="opacity-40 group-hover:opacity-100 group-hover:translate-x-1 group-hover:-translate-y-1 transition-all duration-300" />}
					</a>
				</li>
			))}
			{user && (
				<li>
					<Link 
						to="/0/admin" 
						onClick={isMobile ? closeMobileMenu : undefined} 
						className={`text-additional hover:text-white transition-all flex items-center gap-2 ${isMobile ? 'group justify-between py-3.5 px-4 rounded-2xl bg-white/5 hover:bg-white/10 font-medium' : ''}`}
					>
						<div className="flex items-center gap-2">
							<Icon icon="solar:shield-user-linear" width={isMobile ? "20" : "18"} />
							{t("header.dashboard")}
						</div>
						{isMobile && <Icon icon="solar:arrow-right-up-linear" width="20" className="opacity-40 group-hover:opacity-100 group-hover:translate-x-1 group-hover:-translate-y-1 transition-all duration-300" />}
					</Link>
				</li>
			)}
		</ul>
	);

	return (
		<>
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
				<div className="container mx-auto px-5 md:px-12 lg:px-14 flex justify-between items-center">
					<div className="dev-name flex items-center gap-1.5 min-w-0">
						<h1 className="text-lg md:text-xl lg:text-base font-medium text-white shrink-0">
							Zaki R,
						</h1>
						<RollingRole className="text-secondary text-sm sm:text-base" />
					</div>
					<nav className="flex items-center gap-4">
						{navLinks()}
						{children}
						<button 
							onClick={toggleMobileMenu} 
							className="md:hidden p-2 text-secondary hover:text-white transition-colors"
						>
							<Icon icon="hugeicons:menu-01" width="24" />
						</button>
					</nav>
				</div>
			</header>

			{/* MOBILE MENU */}
			<nav className={`fixed inset-0 bg-primary/98 backdrop-blur-2xl z-[100] transition-transform duration-500 ease-in-out ${isMobileMenuOpen ? 'translate-y-0' : '-translate-y-full'}`}>
				<div className="flex flex-col h-full p-6">
					<div className="flex justify-between items-center mb-12">
						<div className="flex flex-col">
							<h2 className="text-xl font-medium text-white">Zaki R</h2>
							<RollingRole className="text-sm text-secondary" />
						</div>
						<button onClick={closeMobileMenu} className="p-3 bg-white/5 rounded-full text-white hover:bg-white/10 transition-all"><Icon icon="line-md:close" width="24" /></button>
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
