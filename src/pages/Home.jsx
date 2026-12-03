import { lazy, Suspense, useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import TopHeader from "../components/TopHeader.jsx";
import MainHeader from "../components/MainHeader.jsx";
import DropdownLanguages from "../components/DropdownLanguages";
import Cards from "../components/Cards.jsx";

const PromoModal = lazy(() => import("../components/promo/PromoModal.jsx"));

const Home = () => {
    const { hash } = useLocation();
    const ignoreScrollClearUntilRef = useRef(0);

    useEffect(() => {
        const returnSection = sessionStorage.getItem("home_return_section");
        if (!returnSection) return;
        sessionStorage.removeItem("home_return_section");

        let attempts = 0;
        const scrollToTarget = () => {
            const el = document.getElementById(returnSection);
            if (el && el.tagName === "SECTION") {
                el.scrollIntoView({ behavior: "instant", block: "start" });
                return;
            }
            if (attempts < 20) {
                attempts += 1;
                setTimeout(scrollToTarget, 60);
            } else if (el) {
                el.scrollIntoView({ behavior: "instant", block: "start" });
            }
        };

        const raf = requestAnimationFrame(scrollToTarget);
        return () => cancelAnimationFrame(raf);
    }, []);

    useEffect(() => {
        if (!hash) return;
        const targetId = hash.replace("#", "");
        if (!targetId) return;

        ignoreScrollClearUntilRef.current = Date.now() + 2600;
        let attempts = 0;
        let timerId = null;
        let hasInitialScrolled = false;
        let userInterrupted = false;
        let resizeObserver = null;

        const stopTracking = () => {
            userInterrupted = true;
            resizeObserver?.disconnect();
            resizeObserver = null;
        };

        const alignToTarget = (behavior) => {
            if (userInterrupted) return;
            const element = document.getElementById(targetId);
            if (!element) return;
            const topOffset = Math.abs(element.getBoundingClientRect().top);
            if (!hasInitialScrolled || topOffset > 16) {
                element.scrollIntoView({ behavior, block: "start" });
            }
        };

        const startResizeTracking = () => {
            if (typeof ResizeObserver === "undefined" || userInterrupted) return;
            resizeObserver = new ResizeObserver(() => {
                if (!hasInitialScrolled || userInterrupted) return;
                alignToTarget("auto");
            });
            resizeObserver.observe(document.body);
        };

        const scrollToHash = () => {
            if (userInterrupted) return;
            const element = document.getElementById(targetId);
            if (element && element.tagName === "SECTION") {
                alignToTarget("smooth");
                hasInitialScrolled = true;
                startResizeTracking();
                return;
            }
            if (attempts < 35) {
                attempts += 1;
                timerId = setTimeout(scrollToHash, 60);
            } else if (element) {
                alignToTarget("smooth");
                hasInitialScrolled = true;
                startResizeTracking();
            }
        };

        const settleTimeout = setTimeout(stopTracking, 2600);
        window.addEventListener("wheel", stopTracking, { passive: true, once: true });
        window.addEventListener("touchmove", stopTracking, { passive: true, once: true });
        timerId = setTimeout(scrollToHash, 80);

        return () => {
            clearTimeout(timerId);
            clearTimeout(settleTimeout);
            stopTracking();
            window.removeEventListener("wheel", stopTracking);
            window.removeEventListener("touchmove", stopTracking);
        };
    }, [hash]);

    useEffect(() => {
        const clearHashOnManualScroll = () => {
            if (Date.now() < ignoreScrollClearUntilRef.current) return;
            if (window.location.hash) {
                window.history.replaceState(null, "", window.location.pathname + window.location.search);
            }
        };
        window.addEventListener("wheel", clearHashOnManualScroll, { passive: true });
        window.addEventListener("touchmove", clearHashOnManualScroll, { passive: true });
        return () => {
            window.removeEventListener("wheel", clearHashOnManualScroll);
            window.removeEventListener("touchmove", clearHashOnManualScroll);
        };
    }, []);

    return (
        <div id="home">
            <TopHeader />
            <MainHeader>
                <DropdownLanguages/>
            </MainHeader>
            <Cards />
            <Suspense fallback={null}>
                <PromoModal />
            </Suspense>
        </div>
    );
};

export default Home;
