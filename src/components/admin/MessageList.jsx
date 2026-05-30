/* eslint-disable react/prop-types */
import { useState, useMemo } from "react";
import { Icon } from "@iconify-icon/react";

const MessageList = ({ messages, onDelete, fetching }) => {
    const [searchTerm, setSearchTerm] = useState("");
    const [sortOrder, setSortOrder] = useState("desc"); // 'desc' | 'asc'

    const filteredMessages = useMemo(() => {
        let results = [...messages];
        
        // Filter
        if (searchTerm.trim()) {
            const lowSearch = searchTerm.toLowerCase();
            results = results.filter(msg => 
                msg.name?.toLowerCase().includes(lowSearch) ||
                msg.email?.toLowerCase().includes(lowSearch) ||
                msg.message?.toLowerCase().includes(lowSearch)
            );
        }

        // Sort
        results.sort((a, b) => {
            const dateA = a.createdAt?.toDate ? a.createdAt.toDate() : new Date(a.createdAt);
            const dateB = b.createdAt?.toDate ? b.createdAt.toDate() : new Date(b.createdAt);
            return sortOrder === "desc" ? dateB - dateA : dateA - dateB;
        });

        return results;
    }, [messages, searchTerm, sortOrder]);

    if (fetching) return (
        <div className="flex flex-col items-center justify-center py-20 text-stone-500">
            <div className="w-10 h-10 border-2 border-stone-800 border-t-additional rounded-full animate-spin mb-4"></div>
            <p className="text-sm font-medium">Loading messages...</p>
        </div>
    );

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 px-2">
                <div className="flex flex-col">
                    <h3 className="text-xl font-bold text-white flex items-center gap-2">
                        Incoming Messages 
                        <span className="text-sm bg-stone-800 px-2.5 py-0.5 rounded-lg text-stone-500 font-bold border border-white/5">
                            {filteredMessages.length}
                        </span>
                    </h3>
                    <p className="text-stone-500 text-sm font-medium mt-0.5">Manage your inquiries and feedback</p>
                </div>

                <div className="flex items-center gap-3 w-full md:w-fit h-[50px]">
                    <div className="relative flex-1 md:w-80 h-full">
                        <Icon icon="solar:magnifer-broken" className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-500" width="18" />
                        <input 
                            type="text"
                            placeholder="Search messages..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full h-full bg-stone-900 border border-white/10 rounded-2xl pl-11 pr-10 text-[15px] font-medium text-white outline-none focus:border-emerald-500/50 focus:ring-4 focus:ring-emerald-500/5 transition-all placeholder:text-stone-600"
                        />
                        {searchTerm && (
                            <button 
                                onClick={() => setSearchTerm("")}
                                className="absolute right-3.5 top-1/2 -translate-y-[42%] text-stone-500 hover:text-white transition-colors flex items-center justify-center"
                            >
                                <Icon icon="solar:close-circle-bold" width="18" />
                            </button>
                        )}
                    </div>
                    
                    <button 
                        onClick={() => setSortOrder(prev => prev === 'desc' ? 'asc' : 'desc')}
                        className={`h-full w-[50px] shrink-0 rounded-xl flex items-center justify-center border transition-all active:scale-95 ${
                            sortOrder === 'asc' 
                            ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' 
                            : 'bg-stone-900 border-white/10 text-stone-400 hover:text-white hover:bg-stone-800'
                        }`}
                        title={sortOrder === 'desc' ? 'Sort by Oldest' : 'Sort by Newest'}
                    >
                        <Icon 
                            icon={sortOrder === 'desc' ? "solar:sort-from-top-to-bottom-bold-duotone" : "solar:sort-from-bottom-to-top-bold-duotone"} 
                            width="22" 
                        />
                    </button>
                </div>
            </div>
            
            {filteredMessages.length === 0 ? (
                <div className="py-24 flex flex-col items-center justify-center text-stone-600 gap-4 bg-stone-900/10 rounded-[40px] border border-dashed border-white/5">
                    <div className="w-20 h-20 rounded-full bg-stone-800/30 flex items-center justify-center border border-dashed border-white/5">
                        <Icon icon={searchTerm ? "solar:magnifer-zoom-out-broken" : "solar:letter-opened-bold"} width="40" className="text-stone-500" />
                    </div>
                    <div className="text-center">
                        <p className="text-lg font-bold text-stone-400">
                            {searchTerm ? "No Match Found" : "No Messages Yet"}
                        </p>
                        <p className="text-sm">
                            {searchTerm ? "Try searching with different keywords." : "Your inbox is currently empty. Incoming inquiries will appear here."}
                        </p>
                    </div>
                </div>
            ) : (
                <div className="grid gap-4">
                    {filteredMessages.map((msg) => (
                        <div 
                            key={msg.id} 
                            className="group bg-stone-900/40 backdrop-blur-md border border-white/5 p-6 rounded-3xl hover:border-additional/20 transition-all duration-300 relative overflow-hidden"
                        >
                            <div className="flex justify-between items-start mb-4">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-full bg-additional/10 flex items-center justify-center text-additional text-lg font-black italic">
                                        {msg.name?.charAt(0).toUpperCase()}
                                    </div>
                                    <div className="flex flex-col min-w-0">
                                        <h4 className="font-bold text-white text-[15px] md:text-base leading-tight truncate">{msg.name}</h4>
                                        <span className="text-[15px] md:text-base text-stone-500 font-medium truncate">{msg.email}</span>
                                    </div>
                                </div>
                                <button 
                                    onClick={() => onDelete(msg.id)}
                                    className="w-9 h-9 shrink-0 flex items-center justify-center rounded-xl bg-red-500/10 text-red-500 opacity-0 group-hover:opacity-100 transition-all hover:bg-red-500 hover:text-white"
                                >
                                    <Icon icon="solar:trash-bin-minimalistic-bold" width="18" />
                                </button>
                            </div>
                            
                            <div className="bg-black/20 p-4 rounded-2xl border border-white/5 mb-3 overflow-hidden">
                                <p className="text-[15px] md:text-base text-stone-300 leading-relaxed whitespace-pre-wrap break-words font-medium">
                                    {msg.message}
                                </p>
                            </div>

                            <div className="flex items-center justify-between text-[11px] md:text-xs uppercase tracking-widest font-black text-stone-500 px-1">
                                {(() => {
                                    const raw = msg.createdAt;
                                    const d = raw?.toDate ? raw.toDate() : raw ? new Date(raw) : null;
                                    if (!d || isNaN(d)) return <span className="col-span-2">—</span>;
                                    return (
                                        <>
                                            <span>{d.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                                            <span>{d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                        </>
                                    );
                                })()}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default MessageList;
