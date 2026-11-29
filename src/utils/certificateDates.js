const SHORT_MONTHS = {
    en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
    id: ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"],
};

const FULL_MONTHS = {
    en: [
        "January", "February", "March", "April", "May", "June",
        "July", "August", "September", "October", "November", "December",
    ],
    id: [
        "Januari", "Februari", "Maret", "April", "Mei", "Juni",
        "Juli", "Agustus", "September", "Oktober", "November", "Desember",
    ],
};

const normalizeLang = (lang = "en") => (String(lang).startsWith("id") ? "id" : "en");

export const getCertificateMonthOptions = (lang = "en") => {
    const l = normalizeLang(lang);
    return FULL_MONTHS[l].map((label, idx) => ({
        value: idx + 1,
        label,
        shortLabel: SHORT_MONTHS[l][idx],
    }));
};

export const getCertificateYear = (cert) => {
    const raw = cert?.date ?? cert?.validFrom ?? "";
    const match = String(raw).match(/\d{4}/);
    return match ? parseInt(match[0], 10) : 0;
};

export const getCertificateMonth = (cert) => {
    const m = Number(cert?.month);
    return Number.isInteger(m) && m >= 1 && m <= 12 ? m : 0;
};

export const formatCertificateDate = (cert, lang = "en", { includeValidity = false } = {}) => {
    if (includeValidity && cert?.validFrom && cert?.validUntil) {
        return `${cert.validFrom} – ${cert.validUntil}`;
    }
    const year = cert?.date ? String(cert.date) : "";
    const monthNum = getCertificateMonth(cert);
    if (!monthNum) return year;
    const l = normalizeLang(lang);
    const shortMonth = SHORT_MONTHS[l][monthNum - 1];
    return year ? `${shortMonth} ${year}` : shortMonth;
};

export const sortCertificatesByYear = (certs = [], order = "desc") =>
    [...certs].sort((a, b) => {
        const yearDiff = getCertificateYear(b) - getCertificateYear(a);
        if (yearDiff !== 0) return order === "asc" ? -yearDiff : yearDiff;
        const monthDiff = getCertificateMonth(b) - getCertificateMonth(a);
        if (monthDiff !== 0) return order === "asc" ? -monthDiff : monthDiff;
        const createdDiff = new Date(b?.createdAt || 0).getTime() - new Date(a?.createdAt || 0).getTime();
        if (createdDiff !== 0) return order === "asc" ? -createdDiff : createdDiff;
        return (a?.title || "").localeCompare(b?.title || "");
    });

