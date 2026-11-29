import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../utils/firebase";

export const useCertificateDetail = (id) => {
    const navigate = useNavigate();
    const [cert, setCert] = useState(null);
    const [loading, setLoading] = useState(true);
    const [numPages, setNumPages] = useState(null);
    const [pageNumber, setPageNumber] = useState(1);
    const [containerWidth, setContainerWidth] = useState(0);
    const [fileBlob, setFileBlob] = useState(null);
    const [useFallback, setUseFallback] = useState(false);
    const containerRef = useRef(null);

    useEffect(() => {
        const fetchCert = async () => {
            try {
                const docSnap = await getDoc(doc(db, "certificates", id));
                if (docSnap.exists()) {
                    setCert({ id: docSnap.id, ...docSnap.data() });
                } else {
                    console.error("No such document!");
                    navigate("/");
                }
            } catch (error) {
                console.error("Error getting document:", error);
                navigate("/");
            } finally {
                setLoading(false);
            }
        };
        fetchCert();
    }, [id, navigate]);

    const isImage =
        cert?.fileType === "image" ||
        Boolean(cert?.fileUrl && cert.fileUrl.match(/\.(jpeg|jpg|gif|png|webp)$/i));
    const normalizedFileUrl = cert?.fileUrl
        ? cert.fileUrl.startsWith("http:")
            ? cert.fileUrl.replace("http:", "https:")
            : cert.fileUrl
        : "";

    useEffect(() => {
        if (!loading && cert && !isImage && normalizedFileUrl) {
            fetch(normalizedFileUrl)
                .then((res) => {
                    if (!res.ok) {
                        if (res.status === 401 || res.status === 403) setUseFallback(true);
                        throw new Error(`Fetch failed with status: ${res.status}`);
                    }
                    return res.blob();
                })
                .then((blob) => {
                    setFileBlob(URL.createObjectURL(blob));
                    setUseFallback(false);
                })
                .catch((err) => {
                    console.error("Blob fetch error:", err);
                    setFileBlob(normalizedFileUrl);
                    if (normalizedFileUrl.includes("cloudinary.com")) setUseFallback(true);
                });
        }
        return () => {
            if (fileBlob && typeof fileBlob === "string" && fileBlob.startsWith("blob:")) {
                URL.revokeObjectURL(fileBlob);
            }
        };
    }, [loading, cert, normalizedFileUrl, isImage, fileBlob]);

    useEffect(() => {
        const updateWidth = () => {
            if (containerRef.current) {
                setContainerWidth(Math.max(containerRef.current.offsetWidth - 48, 280));
            }
        };
        if (cert) {
            updateWidth();
            window.addEventListener("resize", updateWidth);
            return () => window.removeEventListener("resize", updateWidth);
        }
    }, [cert]);

    const onDocumentLoadSuccess = ({ numPages: loadedPages }) => {
        setNumPages(loadedPages);
        setUseFallback(false);
    };

    return {
        cert,
        loading,
        numPages,
        pageNumber,
        setPageNumber,
        containerWidth,
        fileBlob,
        useFallback,
        setUseFallback,
        containerRef,
        isImage,
        normalizedFileUrl,
        onDocumentLoadSuccess,
    };
};

