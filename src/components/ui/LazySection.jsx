/* eslint-disable react/prop-types */
import { Suspense, useEffect, useRef, useState } from "react";

const SECTION_ORDER = ["tech-stack", "workflow", "projects", "certificates", "contact"];

const shouldEagerRenderForTarget = (id, targetId) => {
	if (!id || !targetId) return false;
	if (id === targetId) return true;
	const idIdx = SECTION_ORDER.indexOf(id);
	const targetIdx = SECTION_ORDER.indexOf(targetId);
	return idIdx !== -1 && targetIdx !== -1 && idIdx <= targetIdx;
};

const LazySection = ({ id, minHeight = 280, children }) => {
	const [shouldRender, setShouldRender] = useState(() => {
		if (typeof window === "undefined") return false;
		const hashTarget = window.location.hash.replace("#", "");
		const returnSection = sessionStorage.getItem("home_return_section");
		return (
			shouldEagerRenderForTarget(id, hashTarget) ||
			shouldEagerRenderForTarget(id, returnSection)
		);
	});
	const containerRef = useRef(null);

	useEffect(() => {
		if (shouldRender) return;

		const handleHashChange = () => {
			const hashTarget = window.location.hash.replace("#", "");
			if (shouldEagerRenderForTarget(id, hashTarget)) {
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

