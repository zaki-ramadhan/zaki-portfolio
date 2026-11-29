const COMPRESSIBLE_TYPES = new Set([
    "image/png",
    "image/jpeg",
    "image/jpg",
    "image/webp",
]);

const loadImage = (url) =>
    new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = () => reject(new Error("Failed to decode image"));
        img.src = url;
    });

const MIME_EXT = {
    "image/webp": "webp",
    "image/jpeg": "jpg",
    "image/png": "png",
};

export const compressImage = async (
    file,
    { maxWidth = 1920, maxHeight = 1920, quality = 0.88, mimeType = "image/webp", forceConvert = false } = {}
) => {
    const sourceType = file?.type?.toLowerCase();
    if (!file || !COMPRESSIBLE_TYPES.has(sourceType)) {
        return file;
    }

    const targetMime = MIME_EXT[mimeType] ? mimeType : "image/webp";
    const targetExt = MIME_EXT[targetMime];

    const objectUrl = URL.createObjectURL(file);
    try {
        const img = await loadImage(objectUrl);
        const scale = Math.min(1, maxWidth / img.width, maxHeight / img.height);
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));

        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext("2d");
        if (!ctx) return file;

        ctx.drawImage(img, 0, 0, width, height);

        const blob = await new Promise((resolve) =>
            canvas.toBlob(resolve, targetMime, quality)
        );

        if (!blob) return file;
        if (!forceConvert && sourceType !== "image/webp" && blob.size >= file.size) {
            return file;
        }
        if (!forceConvert && targetMime === sourceType && blob.size >= file.size) {
            return file;
        }

        const baseName = file.name.replace(/\.[^/.]+$/, "") || "image";
        return new File([blob], `${baseName}.${targetExt}`, {
            type: targetMime,
            lastModified: Date.now(),
        });
    } catch {
        return file;
    } finally {
        URL.revokeObjectURL(objectUrl);
    }
};

export const compressImageToWebp = (file, options = {}) =>
    compressImage(file, { ...options, mimeType: "image/webp" });

