/* eslint-disable react/prop-types */
import { useState, useEffect } from 'react';
import { Document, Page, pdfjs } from 'react-pdf';
import { Icon } from '@iconify-icon/react';

// Configure the worker - using a stable CDN version matching the react-pdf requirements
pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

const PDFPreview = ({ file, url, width = 300, className = "" }) => {
    const [numPages, setNumPages] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    function onDocumentLoadSuccess({ numPages }) {
        setNumPages(numPages);
        setLoading(false);
    }

    function onDocumentLoadError(err) {
        console.error("PDF Load Error:", err);
        setError(err.message);
        setLoading(false);
    }

    // Determine the source
    const source = file || url;

    if (!source) return null;

    return (
        <div className={`relative overflow-hidden flex items-center justify-center bg-stone-950/50 min-h-[100px] ${className}`}>
            <style>{`
                .react-pdf__Document {
                    max-width: 100% !important;
                    display: flex !important;
                    justify-content: center !important;
                    align-items: center !important;
                }
                .react-pdf__Page {
                    max-width: 100% !important;
                    height: auto !important;
                }
                .react-pdf__Page__canvas {
                    max-width: 100% !important;
                    height: auto !important;
                    display: block !important;
                }
            `}</style>
            
            {loading && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-stone-900/40 backdrop-blur-sm z-10">
                    <div className="w-8 h-8 border-2 border-additional/30 border-t-additional rounded-full animate-spin"></div>
                    <span className="text-xs font-black text-stone-500 uppercase tracking-widest">Rendering PDF...</span>
                </div>
            )}

            {error && (
                <div className="flex flex-col items-center gap-2 p-6 text-red-400">
                    <Icon icon="solar:danger-bold" width="32" />
                    <span className="text-xs font-bold text-center">Failed to load preview</span>
                </div>
            )}

            <Document 
                file={source} 
                onLoadSuccess={onDocumentLoadSuccess}
                onLoadError={onDocumentLoadError}
                loading={null}
            >
                <Page 
                    pageNumber={1} 
                    width={width}
                    renderTextLayer={false} 
                    renderAnnotationLayer={false}
                    className="shadow-2xl max-w-full"
                    loading={null}
                />
            </Document>

            {numPages > 1 && (
                <div className="absolute bottom-3 right-3 px-2 py-1 bg-black/60 backdrop-blur-md rounded-lg text-xs font-black text-white/70 border border-white/5 uppercase tracking-tighter">
                    {numPages} Pages
                </div>
            )}
        </div>
    );
};

export default PDFPreview;
