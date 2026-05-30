import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../utils/firebase';
import { Icon } from '@iconify-icon/react';
import { Document, Page, pdfjs } from 'react-pdf';
import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';

// Set worker source for react-pdf
pdfjs.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

const CertificateDetail = () => {
    const { id } = useParams();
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
                const docRef = doc(db, "certificates", id);
                const docSnap = await getDoc(docRef);
                if (docSnap.exists()) {
                    setCert({ id: docSnap.id, ...docSnap.data() });
                } else {
                    console.error("No such document!");
                    navigate('/');
                }
            } catch (error) {
                console.error("Error getting document:", error);
                navigate('/');
            } finally {
                setLoading(false);
            }
        };
        fetchCert();
    }, [id, navigate]);

    const isImage = cert?.fileType === 'image' || (cert?.fileUrl && cert?.fileUrl.match(/\.(jpeg|jpg|gif|png|webp)$/i));
    const normalizedFileUrl = cert?.fileUrl ? (cert.fileUrl.startsWith('http:') ? cert.fileUrl.replace('http:', 'https:') : cert.fileUrl) : '';

    useEffect(() => {
        if (!loading && cert && !isImage && normalizedFileUrl) {
            fetch(normalizedFileUrl)
                .then(res => {
                    if (!res.ok) {
                        if (res.status === 401 || res.status === 403) setUseFallback(true);
                        throw new Error(`Fetch failed with status: ${res.status}`);
                    }
                    return res.blob();
                })
                .then(blob => {
                    const url = URL.createObjectURL(blob);
                    setFileBlob(url);
                    setUseFallback(false);
                })
                .catch(err => {
                    console.error("Blob fetch error:", err);
                    setFileBlob(normalizedFileUrl);
                    if (normalizedFileUrl.includes('cloudinary.com')) setUseFallback(true);
                });
        }
        return () => {
            if (fileBlob && typeof fileBlob === 'string' && fileBlob.startsWith('blob:')) {
                URL.revokeObjectURL(fileBlob);
            }
        };
    }, [loading, cert, normalizedFileUrl, isImage, fileBlob]);

    useEffect(() => {
        const updateWidth = () => {
            if (containerRef.current) {
                const availableWidth = containerRef.current.offsetWidth - 48;
                setContainerWidth(Math.max(availableWidth, 280));
            }
        };

        if (cert) {
            updateWidth();
            window.addEventListener('resize', updateWidth);
            return () => window.removeEventListener('resize', updateWidth);
        }
    }, [cert]);

    function onDocumentLoadSuccess({ numPages }) {
        setNumPages(numPages);
        setUseFallback(false);
    }

    if (loading) return (
        <div className="min-h-screen bg-stone-950 flex flex-col items-center justify-center text-white gap-4">
            <div className="w-12 h-12 border-4 border-emerald-500/20 border-t-emerald-500 rounded-full animate-spin"></div>
            <p className="font-Archivo animate-pulse text-stone-500 text-sm font-bold">Preparing viewer...</p>
        </div>
    );

    return (
        <div className="min-h-screen bg-stone-950 text-white font-Archivo flex flex-col selection:bg-additional/30">
            {/* Header Toolbar */}
            <header className="sticky top-0 z-50 w-full bg-stone-900/80 backdrop-blur-2xl border-b border-white/5 p-4 md:px-8 flex items-center justify-between shadow-2xl">
                <div className="flex items-center gap-4 flex-1 min-w-0 mr-4">
                    <button 
                        onClick={() => navigate(-1)}
                        className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-stone-400 hover:text-white hover:bg-stone-800 transition-all active:scale-95 shrink-0"
                    >
                        <Icon icon="solar:alt-arrow-left-linear" width="22" />
                    </button>
                    <div className="flex flex-col min-w-0 flex-1">
                        <h1 className="text-base md:text-lg font-bold truncate">{cert.title}</h1>
                        <p className="text-sm text-stone-500 font-bold">{cert.issuer}</p>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    {!isImage && !useFallback && numPages > 1 && (
                        <div className="hidden md:flex items-center gap-1 bg-black/40 rounded-xl p-1 border border-white/5">
                            <button
                                disabled={pageNumber <= 1}
                                onClick={() => setPageNumber(p => Math.max(p - 1, 1))}
                                className="w-9 h-9 flex items-center justify-center rounded-lg hover:bg-white/5 disabled:opacity-20 text-white transition-all"
                            >
                                <Icon icon="solar:alt-arrow-left-linear" width="20" />
                            </button>
                            <span className="text-xs font-bold px-3 min-w-[70px] text-center text-stone-400">
                                {pageNumber} / {numPages}
                            </span>
                            <button
                                disabled={pageNumber >= numPages}
                                onClick={() => setPageNumber(p => Math.min(p + 1, numPages))}
                                className="w-9 h-9 flex items-center justify-center rounded-lg hover:bg-white/5 disabled:opacity-20 text-white transition-all"
                            >
                                <Icon icon="solar:alt-arrow-right-linear" width="20" />
                            </button>
                        </div>
                    )}
                    
                    <a 
                        href={normalizedFileUrl} 
                        download 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="w-10 h-10 md:w-11 md:h-11 flex items-center justify-center rounded-xl md:rounded-2xl bg-additional text-stone-950 hover:shadow-[0_0_20px_rgba(var(--additional-rgb),0.3)] transition-all active:scale-95"
                    >
                        <Icon icon="solar:download-minimalistic-bold" width="22" md:width="24" />
                    </a>
                </div>
            </header>

            {/* Main Content Area */}
            <main 
                ref={containerRef}
                className="flex-1 overflow-y-auto bg-stone-950 relative flex flex-col items-center pt-2 md:pt-6"
            >
                {/* Floating Pagination for Mobile */}
                {!isImage && !useFallback && numPages > 1 && (
                    <div className="md:hidden sticky top-2 z-40 bg-stone-900/90 backdrop-blur-xl border border-white/10 rounded-2xl p-1 flex items-center gap-2 shadow-2xl mb-4 mx-auto w-fit">
                        <button
                            disabled={pageNumber <= 1}
                            onClick={() => setPageNumber(p => Math.max(p - 1, 1))}
                            className="w-10 h-10 flex items-center justify-center rounded-xl bg-white/5 text-white disabled:opacity-20"
                        >
                            <Icon icon="solar:alt-arrow-left-linear" width="22" />
                        </button>
                        <span className="text-sm font-bold px-2">{pageNumber} / {numPages}</span>
                        <button
                            disabled={pageNumber >= numPages}
                            onClick={() => setPageNumber(p => Math.min(p + 1, numPages))}
                            className="w-10 h-10 flex items-center justify-center rounded-xl bg-white/5 text-white disabled:opacity-20"
                        >
                            <Icon icon="solar:alt-arrow-right-linear" width="22" />
                        </button>
                    </div>
                )}

                <div className="w-full max-w-5xl px-4 md:px-10 flex flex-col items-center justify-start pb-40">
                    {isImage ? (
                        <div className="relative group bg-white/[0.02] p-2 md:p-4 rounded-[24px] md:rounded-[32px] border border-white/10 shadow-2xl flex items-center justify-center w-full">
                            <img 
                                src={normalizedFileUrl} 
                                alt={cert.title} 
                                className="max-w-full h-auto rounded-[16px] md:rounded-[24px] shadow-2xl"
                            />
                        </div>
                    ) : useFallback ? (
                        <div className="w-full min-h-[500px] md:min-h-[80vh] rounded-[24px] md:rounded-[32px] overflow-hidden bg-stone-900 shadow-2xl border border-white/10 p-1">
                            <iframe
                                src={`https://docs.google.com/viewer?url=${encodeURIComponent(normalizedFileUrl)}&embedded=true`}
                                className="w-full h-full border-none rounded-[20px] md:rounded-[28px]"
                                title="PDF Fallback Viewer"
                            />
                        </div>
                    ) : (
                        <div className="pdf-wrapper relative shadow-2xl bg-white/[0.02] p-2 md:p-4 rounded-[24px] md:rounded-[32px] border border-white/10 w-full flex items-center justify-center">
                            <Document
                                file={normalizedFileUrl}
                                onLoadSuccess={onDocumentLoadSuccess}
                                onLoadError={() => setUseFallback(true)}
                                loading={
                                    <div className="flex flex-col items-center justify-center py-20 text-stone-400 gap-5">
                                        <div className="w-12 h-12 border-4 border-emerald-500/20 border-t-emerald-500 rounded-full animate-spin"></div>
                                        <span className="text-sm font-bold font-Archivo text-stone-500">Loading certificate...</span>
                                    </div>
                                }
                            >
                                <Page 
                                    pageNumber={pageNumber} 
                                    width={containerWidth}
                                    className="max-w-full shadow-2xl"
                                    renderTextLayer={false}
                                    renderAnnotationLayer={false}
                                />
                            </Document>
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
};

export default CertificateDetail;
