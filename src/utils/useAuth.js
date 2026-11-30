import { useState, useEffect } from "react";

const ACTIVITY_KEY = "admin_last_activity";
export const SESSION_EXPIRED_KEY = "admin_session_expired";
const IDLE_TIMEOUT_MS = 2 * 60 * 60 * 1000; // 2 hours of inactivity

export const useAuth = () => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let cancelled = false;
        let unsubscribe = () => {};
        let removeActivityListeners = () => {};
        let interval = null;
        let idleHandle = null;
        let lastStamp = 0;

        const activityEvents = ["mousedown", "keydown", "touchstart", "scroll"];

        const startAuthListener = async () => {
            const [{ onAuthStateChanged, signOut }, { auth }] = await Promise.all([
                import("firebase/auth"),
                import("./firebaseAuth"),
            ]);
            if (cancelled) return;

            const stampActivity = () => {
                const now = Date.now();
                if (now - lastStamp < 15_000) return;
                lastStamp = now;
                if (auth.currentUser) {
                    sessionStorage.setItem(ACTIVITY_KEY, String(now));
                }
            };

            const expireSession = () => {
                sessionStorage.removeItem(ACTIVITY_KEY);
                sessionStorage.setItem(SESSION_EXPIRED_KEY, "1");
                signOut(auth);
                setUser(null);
            };

            unsubscribe = onAuthStateChanged(auth, (currentUser) => {
                if (currentUser) {
                    const lastActivity = sessionStorage.getItem(ACTIVITY_KEY);
                    if (!lastActivity) {
                        const now = Date.now();
                        lastStamp = now;
                        sessionStorage.setItem(ACTIVITY_KEY, String(now));
                        setUser(currentUser);
                    } else {
                        const elapsed = Date.now() - parseInt(lastActivity, 10);
                        if (elapsed > IDLE_TIMEOUT_MS) {
                            expireSession();
                        } else {
                            setUser(currentUser);
                        }
                    }
                } else {
                    sessionStorage.removeItem(ACTIVITY_KEY);
                    setUser(null);
                }
                setLoading(false);
            });

            activityEvents.forEach((evt) => window.addEventListener(evt, stampActivity, { passive: true }));
            removeActivityListeners = () => {
                activityEvents.forEach((evt) => window.removeEventListener(evt, stampActivity));
            };

            interval = setInterval(() => {
                const lastActivity = sessionStorage.getItem(ACTIVITY_KEY);
                if (lastActivity && Date.now() - parseInt(lastActivity, 10) > IDLE_TIMEOUT_MS) {
                    expireSession();
                }
            }, 60_000);
        };

        const isAuthRoute =
            typeof window !== "undefined" &&
            (window.location.pathname.includes("/admin") || window.location.pathname.includes("/login"));

        if (isAuthRoute) {
            startAuthListener();
        } else if (typeof window !== "undefined" && "requestIdleCallback" in window) {
            idleHandle = window.requestIdleCallback(() => startAuthListener(), { timeout: 3000 });
        } else {
            idleHandle = setTimeout(() => startAuthListener(), 2500);
        }

        return () => {
            cancelled = true;
            unsubscribe();
            if (interval) clearInterval(interval);
            if (idleHandle !== null && typeof window !== "undefined") {
                if ("cancelIdleCallback" in window && !isAuthRoute) {
                    window.cancelIdleCallback(idleHandle);
                } else {
                    clearTimeout(idleHandle);
                }
            }
            removeActivityListeners();
        };
    }, []);

    return { user, loading };
};
