import { useState, useCallback, useMemo } from 'react';
import { db } from '../../utils/firebase';
import { collection, addDoc, getDocs, doc, query, orderBy, updateDoc } from "firebase/firestore";
import { deleteCloudinaryAssets, uploadToCloudinary } from '../../utils/cloudinaryUpload';
import { sortCertificatesByYear } from '../../utils/portfolioService';


const MIN_CERT_YEAR = 2023;
const getDefaultCertYear = () => String(Math.max(MIN_CERT_YEAR, new Date().getFullYear()));

export const useAdminCertificates = (showNotify) => {
    const [certificates, setCertificates] = useState([]);
    const [uploading, setUploading] = useState(false);
    const [fetching, setFetching] = useState(false);
    const [formData, setFormData] = useState({
        title: "",
        issuer: "",
        month: "",
        date: getDefaultCertYear(),
        credentialId: "",
        validFrom: "",
        validUntil: "",
        credentialUrl: "",
        category: "Frontend",
        fileUrl: "",
        fileType: "image",
        skills: [],
        color: "#61DAFB"
    });
    const [file, setFile] = useState(null);
    const [techInput, setTechInput] = useState("");
    const [techColor, setTechColor] = useState("#61DAFB");

    const fetchCertificates = useCallback(async () => {
        setFetching(true);
        try {
            const q = query(collection(db, "certificates"), orderBy("date", "desc"));
            const querySnapshot = await getDocs(q);
            const certsData = sortCertificatesByYear(
                querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })),
                "desc"
            );
            setCertificates(certsData);
        } catch (error) {
            console.error("Error fetching certificates:", error);
            showNotify("Failed to fetch certificates database", "error");
        } finally {
            setFetching(false);
        }
    }, [showNotify]);

    const resetForm = useCallback(() => {
        setFormData({
            title: "", issuer: "", month: "", date: getDefaultCertYear(),
            credentialId: "", validFrom: "", validUntil: "",
            credentialUrl: "", category: "Frontend",
            fileUrl: "", fileType: "image",
            skills: [], color: "#61DAFB"
        });
        setFile(null);
    }, []);

    const handleInputChange = useCallback((e) => {
        const { name, value } = e.target;
        if (name === "reset_form") { resetForm(); return; }
        // skills passed as array from InfoTab tag input
        setFormData(prev => ({ ...prev, [name]: value }));
    }, [resetForm]);

    const handleAddSkill = useCallback((skill) => {
        if (skill) {
            setFormData(prev => ({
                ...prev,
                skills: [...prev.skills, skill.split(':').pop()]
            }));
            setTechInput("");
        }
    }, []);

    const removeSkill = useCallback((index) => {
        setFormData(prev => ({ ...prev, skills: prev.skills.filter((_, i) => i !== index) }));
    }, []);

    const uploadFile = async (file) => {
        const isImage = file.type.startsWith('image/');
        const isDocument = ["application/pdf", "application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"].includes(file.type) || 
                          file.name.toLowerCase().match(/\.(pdf|doc|docx)$/);
        
        // Using 'image' resource_type for PDFs and Docs often works better in Cloudinary for public viewing
        const resourceType = (isImage || isDocument) ? 'image' : 'raw';
        const fileType = isImage ? 'image' : 'document';

        const uploadPreset = isImage
            ? (import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET || import.meta.env.VITE_CLOUDINARY_CERT_UPLOAD_PRESET)
            : (import.meta.env.VITE_CLOUDINARY_CERT_UPLOAD_PRESET || import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET);

        const data = await uploadToCloudinary(file, {
            uploadPreset,
            resourceType,
            compress: isImage,
        });
        return { url: data.secure_url, type: fileType, format: data.format };
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const yearNum = Number(formData.date);
        if (!Number.isFinite(yearNum) || yearNum < MIN_CERT_YEAR) {
            showNotify(`Year must be at least ${MIN_CERT_YEAR}`, "error");
            return;
        }
        const validFromNum = formData.validFrom ? Number(formData.validFrom) : null;
        const validUntilNum = formData.validUntil ? Number(formData.validUntil) : null;
        if (validFromNum !== null && validFromNum < yearNum) {
            showNotify(`Validity start year cannot be earlier than ${yearNum}`, "error");
            return;
        }
        const minEndYear = validFromNum ?? yearNum;
        if (validUntilNum !== null && validUntilNum < minEndYear) {
            showNotify(`Validity end year cannot be earlier than ${minEndYear}`, "error");
            return;
        }
        setUploading(true);
        try {
            let { fileUrl, fileType } = formData;
            let fileFormat = formData.format ?? null;
            if (file) {
                const uploaded = await uploadFile(file);
                fileUrl = uploaded.url;
                fileType = uploaded.type;
                fileFormat = uploaded.format ?? null;
            }

            const certToSave = {
                ...formData,
                category: formData.category,
                // Skills: always an array of strings
                skills: Array.isArray(formData.skills) ? formData.skills : [],
                // Optional fields: only include if non-empty
                credentialId: formData.credentialId?.trim() || null,
                month: formData.month ? Number(formData.month) : null,
                validFrom: formData.validFrom ? Number(formData.validFrom) : null,
                validUntil: formData.validUntil ? Number(formData.validUntil) : null,
                fileUrl,
                fileType,
                ...(fileFormat && { format: fileFormat }),
                updatedAt: new Date().toISOString()
            };
            // Strip null optional fields so Firestore stays clean
            Object.keys(certToSave).forEach(k => certToSave[k] === null && delete certToSave[k]);

            if (formData.id) {
                const prevCert = certificates.find((c) => c.id === formData.id);
                await updateDoc(doc(db, "certificates", formData.id), certToSave);
                if (prevCert?.fileUrl && prevCert.fileUrl !== fileUrl) {
                    deleteCloudinaryAssets([prevCert.fileUrl]);
                }
                showNotify("Certificate updated!");
            } else {
                await addDoc(collection(db, "certificates"), {
                    ...certToSave,
                    createdAt: new Date().toISOString()
                });
                showNotify("Certificate added!");
            }

            localStorage.removeItem("portfolio_certificates");
            resetForm();
            fetchCertificates();
        } catch (error) {
            showNotify(error.message, "error");
        } finally {
            setUploading(false);
        }
    };

    const suggestions = useMemo(() => ({
        categories: Array.from(new Set(certificates.map(c => c.category).filter(Boolean))),
        skills: Array.from(new Set(certificates.flatMap(c => c.skills || []).filter(Boolean))),
        colors: Array.from(new Set(certificates.map(c => c.color).filter(Boolean)))
    }), [certificates]);

    return {
        certificates,
        setCertificates,
        formData,
        setFormData,
        file,
        setFile,
        uploading,
        fetching,
        fetchCertificates,
        handleInputChange,
        handleSubmit,
        handleAddSkill,
        removeSkill,
        resetForm,
        suggestions,
        techInput,
        setTechInput,
        techColor,
        setTechColor
    };
};
