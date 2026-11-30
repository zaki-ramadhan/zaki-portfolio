import { useState, useEffect, useRef } from "react";
import { Icon } from "@iconify-icon/react";
import { useTranslation } from "react-i18next";
import { contactData } from "@utils/contactData";

const TopHeader = () => {
	const { t } = useTranslation();
	const [visible, setVisible] = useState(false);
	const [lastScrollY, setLastScrollY] = useState(0);
	const [closed, setClosed] = useState(false); // State untuk manual close
	const headerRef = useRef(null);

	useEffect(() => {
		if (closed) {
			document.documentElement.style.setProperty("--top-header-offset", "0px");
			return;
		}

		const handleScroll = () => {
			const currentScrollY = window.scrollY;
			const height = headerRef.current ? `${headerRef.current.offsetHeight}px` : "36px";

			if (currentScrollY <= 50) {
				setVisible(false);
				document.documentElement.style.setProperty("--top-header-offset", "0px");
			} else if (currentScrollY > lastScrollY + 12 && currentScrollY > 90) {
				setVisible(true); // Scroll down, show
				document.documentElement.style.setProperty("--top-header-offset", height);
			} else if (currentScrollY < lastScrollY - 12) {
				setVisible(false); // Scroll up, hide
				document.documentElement.style.setProperty("--top-header-offset", "0px");
			}

			setLastScrollY(currentScrollY);
		};

		window.addEventListener("scroll", handleScroll);
		return () => {
			window.removeEventListener("scroll", handleScroll);
		};
	}, [lastScrollY, closed]);

	const handleOpenContact = () => {
		if (contactData.whatsappShortUrl) {
			window.open(contactData.whatsappShortUrl, "_blank", "noopener,noreferrer");
			return;
		}
		if (contactData.phoneNumber) {
			const message = t(contactData.whatsappMessageKey);
			const url = `https://wa.me/${contactData.phoneNumber}?text=${encodeURIComponent(message)}`;
			window.open(url, "_blank", "noopener,noreferrer");
			return;
		}
		document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" });
	};

	return (
		<div
			ref={headerRef}
			className={`w-full bg-green-500 text-white outline-[1.3px] outline-green-700 font-medium text-sm py-1.5 text-center flex justify-center items-center fixed top-0 left-0 z-[100] transition-transform duration-300 ${
				visible &&
				!closed
					? "translate-y-0"
					: "-translate-y-[110%]"
			}`}
		>
			{/* Tombol Close */}
			<button
				type="button"
				aria-label={t("common.close", { defaultValue: "Close banner" })}
				onClick={() => setClosed(true)}
				className="absolute right-4 top-2.5 text-white hover:text-gray-600 active:text-gray-600 transition-all font-Archivo"
			>
				<Icon
					icon="mdi:close"
					className="text-xl -translate-y-1"
				/>
			</button>
			<button
				type="button"
				onClick={handleOpenContact}
				className="flex text-base md:text-sm items-center gap-2 hover:underline font-Archivo cursor-pointer"
			>
				{t(contactData.contactTextKey)}
				<Icon
					icon="mdi:open-in-new"
					className="text-base"
				/>
			</button>
		</div>
	);
};

export default TopHeader;
