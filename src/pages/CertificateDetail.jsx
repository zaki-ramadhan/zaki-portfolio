import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Icon } from '@iconify-icon/react';
import { Document, Page, pdfjs } from 'react-pdf';
import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';
import FadeContent from '../components/animations/FadeContent';
import BlurText from '../components/animations/BlurText';
import { useCertificateDetail } from '../hooks/useCertificateDetail';

// Set worker source for react-pdf
pdfjs.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

const CertificateDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const {
        cert,
        loading,
        numPages,
        pageNumber,
        setPageNumber,
        containerWidth,
        useFallback,
        setUseFallback,
        containerRef,
        isImage,
        normalizedFileUrl,
        onDocumentLoadSuccess,
    } = useCertificateDetail(id);
    const [imgError, setImgError] = useState(false);

    useEffect(() => {
        setImgError(false);
    }, [normalizedFileUrl]);

    if (loading) return (
        <div className="min-h-screen bg-stone-950 flex flex-col items-center justify-center text-white gap-4">
            <div className="w-12 h-12 border-4 border-emerald-500/20 border-t-emerald-500 rounded-full animate-spin"></div>
            <p className="font-Archivo animate-pulse text-stone-400 text-sm font-medium">Preparing viewer...</p>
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
                        <BlurText as="h1" text={cert.title} immediate className="text-base md:text-lg font-medium truncate" />
                        <p className="text-sm text-stone-400 font-medium">{cert.issuer}</p>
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
                            <span className="text-xs font-medium px-3 min-w-[70px] text-center text-stone-400">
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
            <FadeContent immediate className="flex-1 overflow-y-auto bg-stone-950 relative flex flex-col items-center pt-2 md:pt-6">
            <main 
                ref={containerRef}
                className="w-full flex-1 flex flex-col items-center"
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
                        <span className="text-sm font-medium px-2">{pageNumber} / {numPages}</span>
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
                            {imgError || !normalizedFileUrl ? (
                                <div className="flex flex-col items-center justify-center gap-3 py-20 text-stone-400 text-center">
                                    <Icon icon="solar:gallery-wide-linear" width="40" className="text-stone-500" />
                                    <p className="text-sm font-medium">Image preview unavailable</p>
                                    {normalizedFileUrl && (
                                        <a
                                            href={normalizedFileUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs text-white transition-colors"
                                        >
                                            Open Original File
                                        </a>
                                    )}
                                </div>
                            ) : (
                                <img 
                                    src={normalizedFileUrl} 
                                    alt={cert.title} 
                                    onError={() => setImgError(true)}
                                    className="max-w-full h-auto rounded-[16px] md:rounded-[24px] shadow-2xl"
                                />
                            )}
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
                                        <span className="text-sm font-medium font-Archivo text-stone-400">Loading certificate...</span>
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
            </FadeContent>
        </div>
    );
};

export default CertificateDetail;
