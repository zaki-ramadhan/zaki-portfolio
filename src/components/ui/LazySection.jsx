/* eslint-disable react/prop-types */
import { Suspense, useEffect, useRef, useState } from "react";

const LazySection = ({ id, minHeight = 280, children }) => {
	const [shouldRender, setShouldRender] = useState(() => {
		if (typeof window === "undefined") return false;
		if (id && window.location.hash === `#${id}`) return true;
		const returnSection = sessionStorage.getItem("home_return_section");
		return returnSection === "certificates" && id !== "contact";
	});
	const containerRef = useRef(null);

	useEffect(() => {
		if (shouldRender) return;

		const handleHashChange = () => {
			if (id && window.location.hash === `#${id}`) {
				setShouldRender(true);
			}
		};
		window.addEventListener("hashchange", handleHashChange);

		const el = containerRef.current;
		if (!el || typeof IntersectionObserver === "undefined") {
			setShouldRender(true);
			return () => window.removeEventListener("hashchange", handleHashChange);
		}

		const observer = new IntersectionObserver(
			(entries) => {
				if (entries[0]?.isIntersecting) {
					setShouldRender(true);
					observer.disconnect();
				}
			},
			{ rootMargin: "350px 0px" }
		);
		observer.observe(el);

		return () => {
			observer.disconnect();
			window.removeEventListener("hashchange", handleHashChange);
		};
	}, [id, shouldRender]);

	if (shouldRender) {
		return (
			<Suspense fallback={<div id={id} style={{ minHeight }} aria-hidden="true" />}>
				{children}
			</Suspense>
		);
	}

	return <div ref={containerRef} id={id} style={{ minHeight }} aria-hidden="true" />;
};

export default LazySection;

