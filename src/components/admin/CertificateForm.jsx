/* eslint-disable react/prop-types */
import { useState, useEffect, useRef } from "react";
import { Icon } from "@iconify-icon/react";

// Sub-components
import CertificateInfoTab from "./certificate/CertificateInfoTab";
import CertificateFileTab from "./certificate/CertificateFileTab";
import CertificateStyleTab from "./certificate/CertificateStyleTab";
import AdminFormSubmit from "./ui/AdminFormSubmit";
import { handleEnterNavigation } from "../../utils/formKeyboard";

const CertificateForm = ({ 
    formData,
    onInputChange,
    handleSubmit,
    uploading,
    setCertificateFile,
    certificateFile,
    suggestions,
    certSuggestions,
    errors = {}
}) => {
    const fileInputRef = useRef(null);
    const [previewUrl, setPreviewUrl] = useState(null);
    const [activeTab, setActiveTab] = useState("content");

    useEffect(() => {
        setActiveTab("content");
    }, [formData.id]);

    useEffect(() => {
        if (!certificateFile) { setPreviewUrl(null); return; }
        if (certificateFile.type.startsWith('image/')) {
            const url = URL.createObjectURL(certificateFile);
            setPreviewUrl(url);
            return () => URL.revokeObjectURL(url);
        }
    }, [certificateFile]);

    // Simple URL Validation Helper
    const isUrl = (string) => {
        try {
            new URL(string);
            return true;
        } catch {
            return false;
        }
    };

    return (
        <form onSubmit={handleSubmit} onKeyDown={handleEnterNavigation} className="w-full min-w-0 max-w-full min-h-full flex flex-col">
            <div className="px-6 py-4 border-b border-white/5 bg-stone-900/30">
                <div className="flex p-1 bg-black/40 rounded-2xl w-full">
                    {[
                        { id: 'content', icon: 'solar:document-text-bold', label: 'Info' },
                        { id: 'file', icon: 'solar:file-bold', label: 'File' },
                        { id: 'styling', icon: 'solar:palette-bold', label: 'Style' }
                    ].map(tab => (
                        <button
                            key={tab.id}
                            type="button"
                            onClick={() => setActiveTab(tab.id)}
                            className={`relative flex-1 flex items-center justify-center gap-2.5 py-3 rounded-xl text-sm font-medium transition-all duration-300 ${activeTab === tab.id ? 'bg-stone-800 text-white shadow-lg ring-1 ring-white/10' : 'text-stone-500 hover:text-stone-300'}`}
                        >
                            <Icon icon={tab.icon} width="18" />
                            <span className="hidden sm:inline">{tab.label}</span>
                        </button>
                    ))}
                </div>
            </div>

            <div className="p-6 flex-1 overflow-y-auto scrollbar-none space-y-6">
                {activeTab === 'content' && (
                    <CertificateInfoTab 
                        formData={formData} 
                        onInputChange={onInputChange} 
                        errors={errors} 
                        isUrl={isUrl} 
                        suggestions={suggestions}
                        certSuggestions={certSuggestions}
                    />
                )}
                {activeTab === 'file' && (
                    <CertificateFileTab 
                        errors={errors} 
                        fileInputRef={fileInputRef} 
                        setCertificateFile={setCertificateFile} 
                        certificateFile={certificateFile} 
                        formData={formData} 
                        previewUrl={previewUrl} 
                    />
                )}
                {activeTab === 'styling' && (
                    <CertificateStyleTab
                        formData={formData}
                        onInputChange={onInputChange}
                        usedColors={certSuggestions?.colors || []}
                        certificateFile={certificateFile}
                        previewUrl={previewUrl}
                    />
                )}
            </div>

            <AdminFormSubmit uploading={uploading} label={formData.id ? "Update Certificate" : "Add Certificate"} />
        </form>
    );
};

export default CertificateForm;
