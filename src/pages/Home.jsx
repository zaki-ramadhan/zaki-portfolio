import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import TopHeader from "../components/TopHeader.jsx";
import MainHeader from "../components/MainHeader.jsx";
import DropdownLanguages from "../components/DropdownLanguages";
import Cards from "../components/Cards.jsx";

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
        if (hash) {
            ignoreScrollClearUntilRef.current = Date.now() + 900;
            const element = document.getElementById(hash.replace('#', ''));
            if (element) {
                setTimeout(() => {
                    element.scrollIntoView({ behavior: 'smooth' });
                }, 100);
            }
        }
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
        </div>
    );
};

export default Home;
