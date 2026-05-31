import { useState, useEffect } from "react";
import { Icon } from "@iconify-icon/react";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "../../utils/firebase";

const SpotifyStatusForm = ({ showNotify }) => {
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [formData, setFormData] = useState({
        isPlaying: false,
        title: "",
        artist: "",
        albumArt: "",
        songUrl: "",
        duration: 180
    });

    // Fetch existing status on mount
    useEffect(() => {
        const fetchStatus = async () => {
            setLoading(true);
            try {
                const docSnap = await getDoc(doc(db, "status", "spotify"));
                if (docSnap.exists()) {
                    setFormData(docSnap.data());
                }
            } catch (error) {
                console.error("Error fetching Spotify status:", error);
                showNotify("Failed to fetch Spotify status", "error");
            } finally {
                setLoading(false);
            }
        };

        fetchStatus();
    }, [showNotify]);

    const handleInputChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === "checkbox" ? checked : name === "duration" ? Number(value) : value
        }));
    };

    const handleTogglePlaying = () => {
        setFormData(prev => ({
            ...prev,
            isPlaying: !prev.isPlaying
        }));
    };

    const handleSave = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            await setDoc(doc(db, "status", "spotify"), {
                ...formData,
                updatedAt: new Date().toISOString()
            });
            showNotify("Spotify live broadcast updated!");
        } catch (error) {
            console.error("Error saving Spotify status:", error);
            showNotify("Failed to update status", "error");
        } finally {
            setSaving(false);
        }
    };

    const handleClearStatus = async () => {
        setSaving(true);
        try {
            const offlineState = {
                isPlaying: false,
                title: "",
                artist: "",
                albumArt: "",
                songUrl: "",
                duration: 180
            };
            await setDoc(doc(db, "status", "spotify"), offlineState);
            setFormData(offlineState);
            showNotify("Live status cleared (offline)");
        } catch (error) {
            console.error("Error clearing status:", error);
            showNotify("Failed to clear status", "error");
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="bg-stone-900/50 backdrop-blur-xl p-8 rounded-3xl border border-white/10 animate-pulse flex flex-col items-center justify-center gap-3">
                <div className="w-8 h-8 border-2 border-emerald-500/30 border-t-emerald-500 rounded-full animate-spin"></div>
                <p className="text-stone-400 text-sm font-Archivo">Loading Broadcast Panel...</p>
            </div>
        );
    }

    return (
        <form onSubmit={handleSave} className="bg-stone-900/50 backdrop-blur-xl p-0 overflow-hidden rounded-3xl border border-white/10 animate-in fade-in duration-500 h-fit">
            {/* Header */}
            <div className="p-6 border-b border-white/5 bg-stone-900/30 flex items-center justify-between">
                <div>
                    <h2 className="text-xl font-bold text-stone-200 font-Archivo">
                        Spotify Broadcast Vibe
                    </h2>
                    <p className="text-stone-500 text-xs font-Archivo mt-1">
                        Control what visitors see you are listening to in real-time.
                    </p>
                </div>
                <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                    <Icon icon="solar:transmission-bold" width="22" className={formData.isPlaying ? "animate-pulse" : ""} />
                </div>
            </div>

            {/* Form Fields */}
            <div className="p-6 space-y-5 font-Archivo">
                {/* Playing/Paused Toggle */}
                <div className="flex items-center justify-between p-4 bg-black/35 rounded-2xl border border-white/5">
                    <div className="flex flex-col gap-0.5">
                        <span className="text-sm font-bold text-stone-300">Live Status</span>
                        <span className="text-stone-500 text-[12px]">
                            {formData.isPlaying ? "Equalizer animated, vinyl spinning" : "Quiet mode / simulated lofi fallback"}
                        </span>
                    </div>
                    <button
                        type="button"
                        onClick={handleTogglePlaying}
                        className={`w-14 h-8 rounded-full p-1 transition-all duration-300 flex items-center relative ${formData.isPlaying ? 'bg-emerald-500 justify-end' : 'bg-stone-800 justify-start'}`}
                    >
                        <span className="w-6 h-6 rounded-full bg-stone-950 shadow-md transform transition-transform" />
                    </button>
                </div>

                {/* Track Title */}
                <div className="flex flex-col gap-2">
                    <label className="text-sm font-bold text-stone-400 flex items-center gap-2">
                        <Icon icon="solar:music-note-bold" width="16" />
                        <span>Track Title</span>
                    </label>
                    <input
                        type="text"
                        name="title"
                        value={formData.title}
                        onChange={handleInputChange}
                        placeholder="e.g., Chill Lofi Study Beats"
                        className="w-full bg-stone-950/80 border border-white/10 rounded-xl py-3.5 px-4 text-sm font-medium outline-none focus:ring-1 focus:ring-emerald-500/50 focus:border-emerald-500/30 transition-all placeholder:text-stone-600 text-white"
                        required={formData.isPlaying}
                    />
                </div>

                {/* Artist Name */}
                <div className="flex flex-col gap-2">
                    <label className="text-sm font-bold text-stone-400 flex items-center gap-2">
                        <Icon icon="solar:user-bold" width="16" />
                        <span>Artist / Album</span>
                    </label>
                    <input
                        type="text"
                        name="artist"
                        value={formData.artist}
                        onChange={handleInputChange}
                        placeholder="e.g., Lofi Boy / Chill Focus"
                        className="w-full bg-stone-950/80 border border-white/10 rounded-xl py-3.5 px-4 text-sm font-medium outline-none focus:ring-1 focus:ring-emerald-500/50 focus:border-emerald-500/30 transition-all placeholder:text-stone-600 text-white"
                        required={formData.isPlaying}
                    />
                </div>

                {/* Album Cover Art URL */}
                <div className="flex flex-col gap-2">
                    <label className="text-sm font-bold text-stone-400 flex items-center gap-2">
                        <Icon icon="solar:gallery-bold" width="16" />
                        <span>Album Art Image URL</span>
                    </label>
                    <input
                        type="url"
                        name="albumArt"
                        value={formData.albumArt}
                        onChange={handleInputChange}
                        placeholder="e.g., https://domain.com/image.jpg"
                        className="w-full bg-stone-950/80 border border-white/10 rounded-xl py-3.5 px-4 text-sm font-medium outline-none focus:ring-1 focus:ring-emerald-500/50 focus:border-emerald-500/30 transition-all placeholder:text-stone-600 text-white"
                    />
                </div>

                {/* Song Link URL */}
                <div className="flex flex-col gap-2">
                    <label className="text-sm font-bold text-stone-400 flex items-center gap-2">
                        <Icon icon="solar:link-round-bold" width="16" />
                        <span>Spotify Song Link (URL)</span>
                    </label>
                    <input
                        type="url"
                        name="songUrl"
                        value={formData.songUrl}
                        onChange={handleInputChange}
                        placeholder="e.g., https://open.spotify.com/track/..."
                        className="w-full bg-stone-950/80 border border-white/10 rounded-xl py-3.5 px-4 text-sm font-medium outline-none focus:ring-1 focus:ring-emerald-500/50 focus:border-emerald-500/30 transition-all placeholder:text-stone-600 text-white"
                    />
                </div>

                {/* Song Duration */}
                <div className="flex flex-col gap-2">
                    <label className="text-sm font-bold text-stone-400 flex items-center gap-2">
                        <Icon icon="solar:clock-square-bold" width="16" />
                        <span>Duration (Seconds)</span>
                    </label>
                    <input
                        type="number"
                        name="duration"
                        value={formData.duration}
                        onChange={handleInputChange}
                        placeholder="180"
                        min="1"
                        className="w-full bg-stone-950/80 border border-white/10 rounded-xl py-3.5 px-4 text-sm font-medium outline-none focus:ring-1 focus:ring-emerald-500/50 focus:border-emerald-500/30 transition-all placeholder:text-stone-600 text-white"
                        required
                    />
                </div>
            </div>

            {/* Footer Actions */}
            <div className="p-6 border-t border-white/5 bg-stone-900/30 space-y-3 font-Archivo">
                <button
                    type="submit"
                    disabled={saving}
                    className={`group relative overflow-hidden w-full py-4 rounded-2xl font-semibold transition-all duration-500 border border-emerald-500/20 ${saving ? 'cursor-not-allowed bg-stone-800 text-stone-500' : 'bg-stone-950 text-white hover:border-emerald-500/40 active:scale-95'}`}
                >
                    <span className="relative z-10 flex items-center justify-center gap-3">
                        {saving ? (
                            <>
                                <div className="w-5 h-5 border-2 border-emerald-500/30 border-t-emerald rounded-full animate-spin"></div>
                                <span>Broadcasting...</span>
                            </>
                        ) : (
                            <>
                                <Icon icon="solar:transmission-bold" width="20" />
                                <span>Broadcast Live Vibe</span>
                            </>
                        )}
                    </span>
                    {!saving && (
                        <div className="absolute inset-0 bg-radial-[at_50%_150%] from-emerald-500/30 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                    )}
                </button>

                <button
                    type="button"
                    onClick={handleClearStatus}
                    disabled={saving}
                    className="w-full py-4 rounded-2xl bg-stone-850 hover:bg-red-500/10 text-stone-500 hover:text-red-400 font-semibold transition-all border border-white/5 hover:border-red-500/20 active:scale-95 flex items-center justify-center gap-3 cursor-pointer"
                >
                    <Icon icon="solar:plug-circle-bold" width="20" />
                    <span>Clear Live Status (Offline)</span>
                </button>
            </div>
        </form>
    );
};

export default SpotifyStatusForm;
