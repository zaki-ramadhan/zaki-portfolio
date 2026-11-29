import { compressImage } from "./imageCompressor";

export const uploadToCloudinary = async (
    file,
    { uploadPreset, resourceType = "image", compress = true, compressionOptions } = {}
) => {
    const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
    if (!cloudName || !uploadPreset) {
        throw new Error("Cloudinary configuration is missing.");
    }

    const fileToUpload = compress
        ? await compressImage(file, compressionOptions)
        : file;

    const uploadData = new FormData();
    uploadData.append("file", fileToUpload);
    uploadData.append("upload_preset", uploadPreset);

    const response = await fetch(
        `https://api.cloudinary.com/v1_1/${cloudName}/${resourceType}/upload`,
        { method: "POST", body: uploadData }
    );

    if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData?.error?.message || "Cloudinary upload failed");
    }

    return response.json();
};

export const isImageAsset = (url = "", fileType = "") =>
    fileType === "image" || Boolean(url?.match(/\.(jpeg|jpg|gif|png|webp)$/i));

export const isCloudinaryPdf = (url = "") =>
    Boolean(url?.includes("cloudinary.com") && url.toLowerCase().endsWith(".pdf"));

export const getCloudinaryPdfSnapshot = (url = "") =>
    isCloudinaryPdf(url) ? url.replace(/\.pdf$/i, ".jpg") : url;


