/* eslint-disable react/prop-types */
import { useRef, useState } from "react";
import { Icon } from "@iconify-icon/react";
import ProtectedImage from "../../ui/ProtectedImage";

const MediaTab = ({
    previewUrl,
    setImageFile,
    errors,
    formData,
    imageFile,
    galleryItems = [],
    addExtraImages,
    removeGalleryItem,
    reorderGalleryItems,
}) => {
    const fileInputRef = useRef(null);
    const extraInputRef = useRef(null);
    const [dragIndex, setDragIndex] = useState(null);
    const [dragOverIndex, setDragOverIndex] = useState(null);

    const handleDrop = (targetIdx) => {
        if (dragIndex === null || dragIndex === targetIdx) {
            setDragIndex(null);
            setDragOverIndex(null);
            return;
        }
        reorderGalleryItems?.(dragIndex, targetIdx);
        setDragIndex(null);
        setDragOverIndex(null);
    };

    const renderGalleryItem = (item, idx) => {
        const url = item.kind === "existing" ? item.url : item.previewUrl;
        const isNew = item.kind === "new";
        const isDragging = dragIndex === idx;
        const isDragOver = dragOverIndex === idx && !isDragging;

        return (
            <div
                key={item.id}
                draggable
                onDragStart={() => setDragIndex(idx)}
                onDragOver={(e) => {
                    e.preventDefault();
                    if (dragIndex !== null) setDragOverIndex(idx);
                }}
                onDragLeave={() => setDragOverIndex((prev) => (prev === idx ? null : prev))}
                onDrop={(e) => {
                    e.preventDefault();
                    handleDrop(idx);
                }}
                onDragEnd={() => {
                    setDragIndex(null);
                    setDragOverIndex(null);
                }}
                className={`relative aspect-video rounded-2xl overflow-hidden border bg-stone-900 group cursor-grab active:cursor-grabbing transition-all ${
                    isDragging
                        ? "opacity-45 scale-[0.97] border-additional/60"
                        : isDragOver
                            ? "border-additional ring-2 ring-additional/40 scale-[1.02]"
                            : isNew
                                ? "border-additional/40"
                                : "border-white/10"
                }`}
            >
                <ProtectedImage src={url} autoFit alt="" wrapperClassName="w-full h-full pointer-events-none" className="w-full h-full" />
                <button
                    type="button"
                    onClick={(e) => {
                        e.stopPropagation();
                        removeGalleryItem?.(idx);
                    }}
                    className="absolute top-1.5 right-1.5 z-20 w-7 h-7 rounded-full bg-red-500/90 hover:bg-red-500 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                    aria-label="Remove image"
                >
                    <Icon icon="lucide:x" width="16" className="pointer-events-none" />
                </button>
            </div>
        );
    };

    return (
        <div className="space-y-6 animate-in slide-in-from-right duration-300">
            <div className={`space-y-2 p-1 rounded-2xl transition-all ${errors.image ? 'bg-red-500/10 ring-4 ring-red-500/5 animate-shake' : ''}`}>
                <label className="block text-sm text-stone-400 font-medium ml-1">
                    Card Preview Image<span className="text-red-500">*</span>
                </label>

                <div
                    onClick={() => fileInputRef.current?.click()}
                    className="relative group cursor-pointer"
                >
                    {previewUrl || formData.preview ? (
                        <div className="relative w-full aspect-video rounded-3xl overflow-hidden border border-white/10 bg-stone-950/70 shadow-lg group-hover:border-additional/30 transition-all">
                            <ProtectedImage src={previewUrl || formData.preview} autoFit wrapperClassName="w-full h-full" className="w-full h-full" alt="Preview" />
                            <div className="absolute inset-0 z-20 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-2 backdrop-blur-[2px]">
                                <Icon icon="solar:camera-rotate-bold" className="text-white text-3xl" />
                                <span className="text-white text-sm font-medium">Replace Image</span>
                            </div>
                        </div>
                    ) : (
                        <div className="w-full h-64 border-2 border-dashed border-white/5 rounded-3xl flex flex-col items-center justify-center text-stone-400 bg-stone-800/20 hover:bg-stone-800/40 hover:border-white/10 transition-all">
                            <Icon icon="solar:camera-add-broken" width="48" />
                            <span className="text-sm mt-3 font-medium">Click to Upload Image</span>
                            <p className="text-sm mt-1 text-stone-500 opacity-60">Recommended: 16:9 aspect ratio</p>
                        </div>
                    )}

                    {(previewUrl || imageFile) && (
                        <button
                            type="button"
                            onClick={(e) => {
                                e.stopPropagation();
                                setImageFile(null);
                            }}
                            className="absolute -top-3 -right-3 w-10 h-10 rounded-full bg-red-500 text-white flex items-center justify-center shadow-2xl hover:bg-red-600 transition-colors z-20 active:scale-90"
                        >
                            <Icon icon="solar:trash-bin-minimalistic-bold" width="20" />
                        </button>
                    )}
                </div>
            </div>

            <div className="space-y-3 pt-4 border-t border-white/5">
                <div className="flex items-center justify-between px-1">
                    <label className="text-sm text-stone-400 font-medium">
                        Project Gallery
                    </label>
                    <span className="text-sm text-stone-400">
                        {galleryItems.length} total
                    </span>
                </div>

                <input
                    type="file"
                    ref={extraInputRef}
                    accept="image/*"
                    multiple
                    onChange={(e) => {
                        addExtraImages?.(e.target.files);
                        e.target.value = "";
                    }}
                    className="hidden"
                />

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {galleryItems.map((item, idx) => renderGalleryItem(item, idx))}

                    <button
                        type="button"
                        onClick={() => extraInputRef.current?.click()}
                        className="aspect-video rounded-2xl border-2 border-dashed border-white/10 hover:border-additional/40 bg-stone-800/20 hover:bg-stone-800/40 flex flex-col items-center justify-center gap-1.5 text-stone-400 hover:text-white transition-all cursor-pointer"
                    >
                        <Icon icon="solar:gallery-add-linear" width="22" />
                        <span className="text-sm font-medium">Add Images</span>
                    </button>
                </div>
            </div>

            <div className="bg-emerald-500/5 border border-emerald-500/10 p-4 rounded-2xl flex gap-3 text-emerald-500/80">
                <Icon icon="solar:info-circle-bold" width="20" className="flex-shrink-0" />
                <p className="text-sm leading-relaxed">
                    Images will be automatically optimized and hosted on Cloudinary for maximum loading speed.
                </p>
            </div>
            <input
                type="file"
                ref={fileInputRef}
                accept="image/*"
                onChange={(e) => setImageFile(e.target.files[0])}
                className="hidden"
            />
        </div>
    );
};

export default MediaTab;
