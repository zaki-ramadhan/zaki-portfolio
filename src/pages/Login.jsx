import { useState, useEffect, useCallback } from "react";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "../utils/firebaseAuth";
import { useNavigate } from "react-router-dom";
import { Icon } from "@iconify-icon/react";
import AdminToasts from "../components/admin/ui/AdminToasts";
import AnimatedContent from "../components/animations/AnimatedContent";
import BlurText from "../components/animations/BlurText";
import { handleEnterNavigation } from "../utils/formKeyboard";
import { SESSION_EXPIRED_KEY } from "../utils/useAuth";

const Login = () => {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [notifications, setNotifications] = useState([]);
    const navigate = useNavigate();

    const showNotify = useCallback((message, type = "success") => {
        const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
        setNotifications((prev) => [{ id, message, type }, ...prev].slice(0, 4));
    }, []);

    const dismissNotify = useCallback((id) => {
        setNotifications((prev) => prev.filter((item) => item.id !== id));
    }, []);

    useEffect(() => {
        if (sessionStorage.getItem(SESSION_EXPIRED_KEY)) {
            sessionStorage.removeItem(SESSION_EXPIRED_KEY);
            showNotify("Session expired due to inactivity. Please sign in again.", "error");
        }
    }, [showNotify]);

    const handleLogin = async (e) => {
        e.preventDefault();
        setIsLoading(true);

        try {
            await signInWithEmailAndPassword(auth, email, password);
            showNotify("Access Granted. Redirecting...");
            setTimeout(() => navigate("/0/admin"), 1000);
        } catch (err) {
            showNotify("Invalid credentials. Access denied.", "error");
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-stone-950 p-4 font-Archivo">
            {/* Toast Notification - Moved outside to prevent stacking context issues */}
            <AdminToasts notifications={notifications} onDismiss={dismissNotify} />

            <AnimatedContent immediate distance={20} className="relative w-full max-w-md overflow-hidden rounded-3xl p-[1.5px] bg-white/10 shadow-2xl">
                <span
                    aria-hidden="true"
                    className="pointer-events-none absolute left-1/2 top-1/2 aspect-square w-[220%] -translate-x-1/2 -translate-y-1/2 animate-[spin_4.5s_linear_infinite]"
                    style={{
                        background:
                            "conic-gradient(from 0deg, transparent 0deg 260deg, rgba(196, 177, 172, 0.35) 305deg, #c4b1ac 340deg, #ffffff 355deg, transparent 360deg)",
                    }}
                />
                <div className="relative z-10 w-full bg-stone-900/95 backdrop-blur-xl p-8 rounded-[22.5px]">
                    <BlurText as="h1" text="Admin Access" immediate className="text-3xl font-medium text-white mb-6 text-center" />
                    <p className="text-stone-400 text-center mb-8 text-sm">Secure entry for project management</p>

                <form onSubmit={handleLogin} onKeyDown={handleEnterNavigation} className="space-y-6">
                    <div className="space-y-2">
                        <label className="block text-sm font-medium text-stone-300 ml-1">Email</label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            autoComplete="username"
                            className="w-full bg-stone-800/50 border border-white/5 rounded-2xl p-4 text-white placeholder-stone-400 focus:outline-none focus:ring-1 focus:ring-additional transition-all"
                            placeholder="name@example.com"
                            required
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="block text-sm font-medium text-stone-300 ml-1">Password</label>
                        <div className="relative">
                            <input
                                type={showPassword ? "text" : "password"}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                autoComplete="current-password"
                                className="w-full bg-stone-800/50 border border-white/5 rounded-2xl p-4 pr-12 text-white placeholder-stone-400 focus:outline-none focus:ring-1 focus:ring-additional transition-all"
                                placeholder="••••••••"
                                required
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword((prev) => !prev)}
                                aria-label={showPassword ? "Hide password" : "Show password"}
                                className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 flex items-center justify-center rounded-xl text-stone-400 hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
                            >
                                <Icon icon={showPassword ? "solar:eye-closed-bold" : "solar:eye-bold"} width="20" />
                            </button>
                        </div>
                    </div>
                    <button
                        type="submit"
                        disabled={isLoading}
                        className={`group relative overflow-hidden w-full font-medium h-14 rounded-2xl transition-all duration-500 border mt-4 ${
                            isLoading
                                ? "cursor-not-allowed bg-stone-800 border-white/5 text-stone-500"
                                : "cursor-pointer bg-stone-950 border-additional/30 hover:bg-additional hover:border-additional text-white hover:text-stone-950 active:scale-[0.99] shadow-lg shadow-black/80 hover:shadow-additional/25"
                        }`}
                    >
                        {!isLoading && (
                            <>
                                <div className="pointer-events-none absolute inset-0 bg-radial-[at_50%_130%] from-additional/70 via-additional/15 to-transparent group-hover:opacity-0 transition-opacity duration-500" />
                                <span
                                    aria-hidden="true"
                                    className="pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-white/25 to-transparent animate-shiny-sweep group-hover:[animation-play-state:paused] group-hover:opacity-0 transition-opacity duration-300"
                                />
                            </>
                        )}

                        <div className="relative z-10 flex items-center justify-center gap-2">
                            {isLoading ? (
                                <>
                                    <div className="w-4 h-4 border-2 border-additional/30 border-t-additional rounded-full animate-spin"></div>
                                    <span>Verifying...</span>
                                </>
                            ) : (
                                <>
                                    <Icon icon="solar:lock-password-bold" width="20" className="text-additional group-hover:text-stone-950 transition-colors duration-500" />
                                    <span>Sign In</span>
                                </>
                            )}
                        </div>
                    </button>
                </form>
                </div>
            </AnimatedContent>
        </div>
    );
};

export default Login;
