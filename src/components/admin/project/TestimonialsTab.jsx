/* eslint-disable react/prop-types */
import { useEffect } from "react";
import { Icon } from "@iconify-icon/react";
import { useAdminTestimonials } from "../../../hooks/admin/useAdminTestimonials";
import AutoResizeTextarea from "../../ui/AutoResizeTextarea";

const StarRating = ({ value, onChange, readOnly = false, size = 24 }) => (
    <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map(star => (
            <button
                key={star}
                type="button"
                disabled={readOnly}
                onClick={() => onChange?.(star)}
                className={`transition-transform ${readOnly ? 'cursor-default' : 'hover:scale-125 cursor-pointer'}`}
            >
                <Icon
                    icon={star <= value ? "solar:star-bold" : "solar:star-linear"}
                    width={size}
                    className={star <= value ? "text-amber-400" : "text-stone-400"}
                />
            </button>
        ))}
        <span className="text-sm font-medium text-stone-400 ml-1">{value}/5</span>
    </div>
);

const TestimonialsTab = ({ projectId, showNotify }) => {
    const {
        testimonials, loading, submitting,
        form, setForm,
        fetchTestimonials, addTestimonial, deleteTestimonial,
    } = useAdminTestimonials(showNotify);

    useEffect(() => {
        if (projectId) fetchTestimonials(projectId);
    }, [projectId, fetchTestimonials]);

    if (!projectId) return (
        <div className="flex flex-col items-center justify-center py-16 text-stone-400 gap-3">
            <Icon icon="solar:lock-keyhole-bold" width="40" className="opacity-40" />
            <p className="text-sm font-medium text-center">Save the project first<br />before adding testimonials.</p>
        </div>
    );

    return (
        <div className="space-y-6 animate-in slide-in-from-left duration-300">
            {/* Add Form */}
            <div className="bg-stone-800/40 rounded-2xl p-5 border border-white/8 space-y-4">
                <h3 className="text-sm font-medium text-stone-300 flex items-center gap-2">
                    <Icon icon="solar:chat-square-like-bold" width="18" className="text-additional" />
                    Add Testimonial
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-2">
                        <label className="block text-xs text-stone-500 font-medium">Name<span className="text-red-500">*</span></label>
                        <input
                            value={form.name}
                            onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
                            placeholder="Client name"
                            className="w-full bg-stone-900/60 border border-white/8 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-additional/40 focus:ring-2 focus:ring-additional/8 transition-all placeholder:text-stone-400"
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="block text-xs text-stone-500 font-medium">Email</label>
                        <input
                            type="email"
                            value={form.email}
                            onChange={e => setForm(p => ({ ...p, email: e.target.value }))}
                            placeholder="client@email.com"
                            className="w-full bg-stone-900/60 border border-white/8 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-additional/40 focus:ring-2 focus:ring-additional/8 transition-all placeholder:text-stone-400"
                        />
                    </div>
                </div>

                <div className="space-y-2">
                    <label className="block text-xs text-stone-500 font-medium">Message<span className="text-red-500">*</span></label>
                    <AutoResizeTextarea
                        value={form.message}
                        onChange={e => setForm(p => ({ ...p, message: e.target.value }))}
                        placeholder="What the client said…"
                        rows={3}
                        maxLength={500}
                        className="w-full bg-stone-900/60 border border-white/8 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-additional/40 focus:ring-2 focus:ring-additional/8 transition-all placeholder:text-stone-400"
                    />
                </div>

                <div className="space-y-2">
                    <label className="block text-xs text-stone-500 font-medium">Rating</label>
                    <StarRating value={form.rating} onChange={v => setForm(p => ({ ...p, rating: v }))} />
                </div>

                <button
                    type="button"
                    disabled={submitting}
                    onClick={() => addTestimonial(projectId)}
                    className="w-full py-3 rounded-xl bg-additional/10 hover:bg-additional/20 text-additional border border-additional/20 font-medium text-sm transition-all active:scale-95 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {submitting
                        ? <><div className="w-4 h-4 border-2 border-additional/30 border-t-additional rounded-full animate-spin" /><span>Saving…</span></>
                        : <><Icon icon="lucide:plus" width="18" /><span>Add Testimonial</span></>
                    }
                </button>
            </div>

            {/* List */}
            <div className="space-y-3">
                <p className="text-xs text-stone-500 font-medium">
                    {loading ? "Loading…" : `${testimonials.length} Testimonial${testimonials.length !== 1 ? 's' : ''}`}
                </p>

                {loading && (
                    <div className="flex justify-center py-8">
                        <div className="w-8 h-8 border-2 border-additional/20 border-t-additional rounded-full animate-spin" />
                    </div>
                )}

                {!loading && testimonials.length === 0 && (
                    <div className="flex flex-col items-center py-10 text-stone-400 gap-2">
                        <Icon icon="solar:chat-square-broken" width="36" className="opacity-30" />
                        <p className="text-xs font-medium">No testimonials yet</p>
                    </div>
                )}

                {testimonials.map(t => (
                    <div key={t.id} className="bg-stone-900/50 border border-white/5 rounded-2xl p-4 flex gap-3 group">
                        <div
                            className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-medium text-sm shrink-0"
                            style={{ backgroundColor: t.avatarColor }}
                        >
                            {t.initials}
                        </div>
                        <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-2">
                                <div>
                                    <p className="text-sm font-medium text-stone-200">{t.name}</p>
                                    {t.email && <p className="text-xs text-stone-500">{t.email}</p>}
                                </div>
                                <button
                                    type="button"
                                    onClick={() => deleteTestimonial(projectId, t.id)}
                                    aria-label="Delete review"
                                    className="opacity-0 group-hover:opacity-100 w-9 h-9 rounded-xl bg-stone-800 text-stone-400 hover:bg-red-500 hover:text-white flex items-center justify-center transition-all shadow-xl active:scale-90 shrink-0 cursor-pointer"
                                >
                                    <Icon icon="solar:trash-bin-minimalistic-bold" width="16" className="pointer-events-none" />
                                </button>
                            </div>
                            <StarRating value={t.rating} readOnly size={14} />
                            <p className="text-sm text-stone-400 mt-1.5 leading-relaxed">{t.message}</p>
                            <p className="text-xs text-stone-400 mt-1">{new Date(t.createdAt).toLocaleDateString('id-ID', { day:'numeric', month:'short', year:'numeric' })}</p>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default TestimonialsTab;
