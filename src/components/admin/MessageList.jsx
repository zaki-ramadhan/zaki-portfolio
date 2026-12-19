/* eslint-disable react/prop-types */
import { useState, useMemo } from "react";
import { Icon } from "@iconify-icon/react";
import ListControls from "./ui/ListControls";
import BorderHighlight from "../ui/BorderHighlight";
import { handleSpotlightMove } from "../../utils/spotlight";

const SORT_OPTIONS = [
    { value: "date-desc", label: "Newest First" },
    { value: "date-asc", label: "Oldest First" },
];

const MessageList = ({ messages, onDelete, fetching }) => {
    const [search, setSearch] = useState("");
    const [sort, setSort] = useState("date-desc");

    const filteredMessages = useMemo(() => {
        let results = [...messages];

        if (search.trim()) {
            const lowSearch = search.toLowerCase();
            results = results.filter(
                (msg) =>
                    msg.name?.toLowerCase().includes(lowSearch) ||
                    msg.email?.toLowerCase().includes(lowSearch) ||
                    msg.message?.toLowerCase().includes(lowSearch)
            );
        }

        results.sort((a, b) => {
            const dateA = a.createdAt?.toDate ? a.createdAt.toDate() : new Date(a.createdAt);
            const dateB = b.createdAt?.toDate ? b.createdAt.toDate() : new Date(b.createdAt);
            return sort === "date-desc" ? dateB - dateA : dateA - dateB;
        });

        return results;
    }, [messages, search, sort]);

    if (fetching) return (
        <div className="flex flex-col items-center justify-center py-20 text-stone-500">
            <div className="w-10 h-10 border-2 border-stone-800 border-t-additional rounded-full animate-spin mb-4"></div>
            <p className="text-sm font-medium">Loading messages...</p>
        </div>
    );

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-3 mb-9">
                <h3 className="text-xl font-medium text-white flex items-center gap-2">
                    Incoming Messages
                    <span className="text-stone-400 text-lg font-medium">
                        ({search ? `${filteredMessages.length}/${messages.length}` : messages.length})
                    </span>
                </h3>

                <ListControls
                    search={search}
                    onSearch={setSearch}
                    sort={sort}
                    onSort={setSort}
                    sortOptions={SORT_OPTIONS}
                    placeholder="Search messages…"
                />
            </div>

            {filteredMessages.length === 0 ? (
                <div className="py-24 flex flex-col items-center justify-center text-stone-400 gap-4 bg-stone-900/10 rounded-[40px] border border-dashed border-white/5">
                    <div className="w-20 h-20 rounded-full bg-stone-800/30 flex items-center justify-center border border-dashed border-white/5">
                        <Icon icon={search ? "solar:magnifer-zoom-out-broken" : "solar:letter-opened-bold"} width="40" className="text-stone-500" />
                    </div>
                    <div className="text-center">
                        <p className="text-lg font-medium text-stone-200">
                            {search ? "No Match Found" : "No Messages Yet"}
                        </p>
                        <p className="mt-1 text-base text-stone-300">
                            {search ? "Try searching with different keywords." : "Your inbox is currently empty. Incoming inquiries will appear here."}
                        </p>
                    </div>
                </div>
            ) : (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {filteredMessages.map((msg) => (
                        <div 
                            key={msg.id} 
                            onMouseMove={handleSpotlightMove}
                            className="group bg-stone-900/40 backdrop-blur-md border border-white/5 p-5 rounded-3xl hover:border-white/15 transition-all duration-300 relative overflow-hidden flex flex-col"
                        >
                            <BorderHighlight groupClass="group-hover:opacity-100" size={220} />
                            <div className="flex justify-between items-start gap-2 mb-4">
                                <div className="flex flex-col min-w-0 flex-1">
                                    <h4 className="font-medium text-white text-[15px] md:text-base leading-tight truncate">{msg.name}</h4>
                                    <span className="text-sm text-stone-400 font-normal truncate mt-0.5">{msg.email}</span>
                                </div>
                                <button 
                                    type="button"
                                    onClick={() => onDelete(msg.id)}
                                    aria-label="Delete message"
                                    className="w-9 h-9 shrink-0 rounded-xl bg-stone-800 text-stone-400 hover:bg-red-500 hover:text-white opacity-0 group-hover:opacity-100 transition-all flex items-center justify-center shadow-xl active:scale-90 cursor-pointer"
                                >
                                    <Icon icon="solar:trash-bin-minimalistic-bold" width="16" className="pointer-events-none" />
                                </button>
                            </div>
                            
                            <p className="text-[15px] md:text-base text-stone-300 leading-relaxed whitespace-pre-wrap break-words font-normal mb-4 flex-1">
                                {msg.message}
                            </p>

                            <div className="flex items-center justify-between text-sm font-medium text-stone-400 pt-3 border-t border-white/5 mt-auto">
                                {(() => {
                                    const raw = msg.createdAt;
                                    const d = raw?.toDate ? raw.toDate() : raw ? new Date(raw) : null;
                                    if (!d || isNaN(d)) return <span className="col-span-2">-</span>;
                                    return (
                                        <>
                                            <span>{d.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                                            <span>{d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false })}</span>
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
