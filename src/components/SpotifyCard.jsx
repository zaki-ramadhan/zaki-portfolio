import { useState, useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { Icon } from "@iconify-icon/react";
import { doc, onSnapshot } from "firebase/firestore";
import { db } from "../utils/firebase";
import Card from "./Card";

const CURATED_TRACKS = [
    { title: "Synthwave Coding Session", artist: "Zaki's Vibe", album: "Focus Loop", duration: 180, cover: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=250&auto=format&fit=crop&q=80", url: "#" },
    { title: "Lofi Study Beats", artist: "Chilled Cow", album: "Late Night Code", duration: 240, cover: "https://images.unsplash.com/photo-1518609878373-06d740f60d8b?w=250&auto=format&fit=crop&q=80", url: "#" },
    { title: "Cyberpunk Hacker Vibe", artist: "Neo Tokyo", album: "Matrix Compile", duration: 210, cover: "https://images.unsplash.com/photo-1508739773434-c26b3d09e071?w=250&auto=format&fit=crop&q=80", url: "#" }
];

const SpotifyCard = () => {
    const { t } = useTranslation();
    const [liveData, setLiveData] = useState(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
    const [simulatedProgress, setSimulatedProgress] = useState(0);
    const progressInterval = useRef(null);

    // 1. Real-time Firebase Sync for Live Mode
    useEffect(() => {
        const docRef = doc(db, "status", "spotify");
        const unsubscribe = onSnapshot(docRef, (docSnap) => {
            if (docSnap.exists()) {
                const data = docSnap.data();
                setLiveData(data);
                setIsPlaying(data.isPlaying || false);
            } else {
                setLiveData(null); // Fallback to simulation
            }
        }, (error) => {
            console.error("Firestore Spotify listener error:", error);
            setLiveData(null);
        });

        return () => unsubscribe();
    }, []);

    // Active track details
    const activeTrack = liveData 
        ? {
            title: liveData.title || "Coding in Silence",
            artist: liveData.artist || "Deep Focus",
            cover: liveData.albumArt || "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=250&auto=format&fit=crop&q=80",
            duration: liveData.duration || 180,
            url: liveData.songUrl || "#",
            isLive: true
          }
        : {
            ...CURATED_TRACKS[currentTrackIndex],
            isLive: false
          };

    // 2. Simulated Progress Bar & Equalizer ticking when playing
    useEffect(() => {
        if (isPlaying) {
            progressInterval.current = setInterval(() => {
                setSimulatedProgress(prev => {
                    if (prev >= 100) {
                        if (!activeTrack.isLive) {
                            // Cycle to next track in offline simulation
                            setCurrentTrackIndex(curr => (curr + 1) % CURATED_TRACKS.length);
                            return 0;
                        }
                        return 0;
                    }
                    return prev + (100 / activeTrack.duration);
                });
            }, 1000);
        } else {
            clearInterval(progressInterval.current);
        }

        return () => clearInterval(progressInterval.current);
    }, [isPlaying, activeTrack.duration, activeTrack.isLive]);

    // Format progress percentages to MM:SS
    const formatTime = (percent) => {
        const currentSeconds = Math.floor((percent / 100) * activeTrack.duration);
        const mins = Math.floor(currentSeconds / 60);
        const secs = currentSeconds % 60;
        return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
    };

    const formatDuration = (secs) => {
        const mins = Math.floor(secs / 60);
        const remSecs = secs % 60;
        return `${mins}:${remSecs < 10 ? '0' : ''}${remSecs}`;
    };

    const handlePlayPause = () => {
        // Only allow manual toggle if NOT in Live Admin Mode (so users can interact offline)
        if (!liveData) {
            setIsPlaying(!isPlaying);
        }
    };

    const handleNext = () => {
        if (!liveData) {
            setSimulatedProgress(0);
            setCurrentTrackIndex(curr => (curr + 1) % CURATED_TRACKS.length);
            setIsPlaying(true);
        }
    };

    return (
        <Card
            id="spotify"
            typeCard="spotify-card"
            setBgColor="bg-stone-900/30"
            className="flex-1 lg:basis-1/3 border border-white/10 backdrop-blur-md rounded-3xl relative overflow-hidden group transition-all duration-500"
        >
            {/* CSS Animation Styles - Self-contained Micro-Frontend scoping */}
            <style dangerouslySetInnerHTML={{__html: `
                @keyframes spin-vinyl {
                    from { transform: rotate(0deg); }
                    to { transform: rotate(360deg); }
                }
                @keyframes bounce-equalizer {
                    0%, 100% { height: 6px; }
                    50% { height: 28px; }
                }
                .vinyl-spin {
                    animation: spin-vinyl 15s linear infinite;
                }
                .equalizer-bar {
                    animation: bounce-equalizer 1.2s ease-in-out infinite;
                }
                .eq-bar-1 { animation-delay: 0.1s; }
                .eq-bar-2 { animation-delay: 0.3s; }
                .eq-bar-3 { animation-delay: 0.6s; }
                .eq-bar-4 { animation-delay: 0.2s; }
                .eq-bar-5 { animation-delay: 0.4s; }
            `}} />

            {/* Disk & Equalizer Area */}
            <div className="flex flex-col items-center gap-6 mt-2 relative z-10">
                <div className="relative w-40 h-40 flex items-center justify-center shrink-0">
                    {/* Outer shadow decoration */}
                    <div className="absolute inset-0 bg-[#1DB954]/5 rounded-full blur-xl group-hover:bg-[#1DB954]/10 transition-colors duration-500" />
                    
                    {/* Vinyl Disc Body */}
                    <div className={`w-full h-full rounded-full bg-stone-950 border border-white/10 flex items-center justify-center shadow-2xl relative overflow-hidden ${isPlaying ? 'vinyl-spin' : ''}`}>
                        <img 
                            src={activeTrack.cover} 
                            alt="album cover" 
                            className="w-20 h-20 rounded-full object-cover z-10 border-2 border-stone-900 select-none"
                        />
                        {/* Grooves on vinyl */}
                        <div className="absolute inset-2 border border-white/5 rounded-full" />
                        <div className="absolute inset-6 border border-white/5 rounded-full" />
                        <div className="absolute inset-10 border border-white/5 rounded-full" />
                    </div>
                </div>

                {/* Song Meta Information */}
                <div className="text-center max-w-full px-2">
                    <h3 className="font-Archivo text-lg md:text-xl font-bold text-white truncate max-w-64 mx-auto group-hover:text-[#1DB954] transition-colors duration-300">
                        {activeTrack.title}
                    </h3>
                    <p className="text-base md:text-lg font-Archivo font-medium text-stone-400 truncate mt-1">
                        {activeTrack.artist}
                    </p>
                </div>
            </div>

            {/* Progress & Music Controls */}
            <div className="flex flex-col gap-4 mt-6 relative z-10">
                {/* Progress bar */}
                <div className="flex flex-col gap-1.5">
                    <div className="w-full h-1 bg-stone-800 rounded-full overflow-hidden relative border border-white/10">
                        <div 
                            className="h-full bg-gradient-to-r from-[#1DB954] to-emerald-400 transition-all duration-1000 rounded-full"
                            style={{ width: `${simulatedProgress}%` }}
                        />
                    </div>
                    <div className="flex items-center justify-between text-sm md:text-base font-mono text-stone-500">
                        <span>{formatTime(simulatedProgress)}</span>
                        <span>{formatDuration(activeTrack.duration)}</span>
                    </div>
                </div>

                {/* Control Panel */}
                <div className="flex items-center justify-between bg-black/20 p-2.5 rounded-2xl border border-white/10">
                    {/* Visualizer bars on the left */}
                    <div className="flex items-end gap-1 w-14 h-8 shrink-0 pl-1.5">
                        {[1, 2, 3, 4, 5].map(i => (
                            <span 
                                key={i} 
                                className={`w-[3px] bg-[#1DB954] rounded-full shrink-0 ${isPlaying ? `equalizer-bar eq-bar-${i}` : 'h-1.5'}`} 
                            />
                        ))}
                    </div>

                    {/* Navigation controls */}
                    <div className="flex items-center gap-3 justify-center">
                        {!activeTrack.isLive && (
                            <button 
                                onClick={handleNext}
                                className="w-9 h-9 rounded-xl bg-white/5 border border-white/10 text-stone-400 hover:text-white flex items-center justify-center active:scale-95 transition-all cursor-pointer"
                                title="Next Track"
                            >
                                <Icon icon="solar:skip-forward-bold" width="18" />
                            </button>
                        )}
                        <button 
                            onClick={handlePlayPause}
                            className={`w-11 h-11 rounded-xl flex items-center justify-center text-stone-950 active:scale-95 transition-all shadow-md ${liveData ? 'bg-stone-800 text-stone-500 cursor-not-allowed border border-white/5' : 'bg-white hover:bg-stone-200 cursor-pointer'}`}
                            disabled={!!liveData}
                            title={liveData ? "Controlled by live broadcast" : isPlaying ? "Pause" : "Play"}
                        >
                            <Icon icon={isPlaying ? "solar:pause-bold" : "solar:play-bold"} width="22" />
                        </button>
                    </div>

                    {/* External Link button */}
                    <div className="w-14 flex justify-end pr-1.5 shrink-0">
                        {activeTrack.url && activeTrack.url !== "#" ? (
                            <a 
                                href={activeTrack.url} 
                                target="_blank" 
                                rel="noopener noreferrer" 
                                className="w-9 h-9 rounded-xl bg-white/5 border border-white/5 text-stone-400 hover:text-[#1DB954] hover:border-[#1DB954]/20 flex items-center justify-center transition-all"
                                title={t("spotifyWidget.browseTrack")}
                            >
                                <Icon icon="solar:arrow-right-up-linear" width="18" />
                            </a>
                        ) : (
                            <span className="w-9 h-9 rounded-xl bg-white/3 text-stone-600 flex items-center justify-center select-none cursor-not-allowed">
                                <Icon icon="solar:lock-broken" width="16" />
                            </span>
                        )}
                    </div>
                </div>
            </div>
        </Card>
    );
};

export default SpotifyCard;
