import { pdfjs } from "react-pdf";
import { GROQ_MODELS, requestAiJson, resolveAiApiKey } from "./aiClient";
import {
    EXPERIENCE_TYPES,
    MAX_HIGHLIGHT_LEN,
    MAX_HIGHLIGHTS,
    sanitizeText,
    sanitizeYear,
} from "./experienceValidation";

pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

export const MAX_EXPERIENCE_FILE_SIZE = 10 * 1024 * 1024;
export const ACCEPTED_EXPERIENCE_FILES = ".pdf,image/*,.txt,.md";

const GROQ_VISION_MODELS = [
    "meta-llama/llama-4-scout-17b-16e-instruct",
    "meta-llama/llama-4-maverick-17b-128e-instruct",
];

const fileToDataUrl = (file) =>
    new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ""));
        reader.onerror = () => reject(new Error("Failed to read file."));
        reader.readAsDataURL(file);
    });

const sanitizeHighlightList = (list) => {
    if (!Array.isArray(list)) return [];
    return list
        .map((item) => sanitizeText(String(item || "").replace(/^[-•*]\s*/, "")))
        .filter(Boolean)
        .slice(0, MAX_HIGHLIGHTS)
        .map((item) => item.slice(0, MAX_HIGHLIGHT_LEN));
};

const normalizeExtractedExperience = (raw = {}) => {
    const roleEn = sanitizeText(raw.role_en);
    const roleId = sanitizeText(raw.role_id) || roleEn;
    const org = sanitizeText(raw.org);
    const matchedType = EXPERIENCE_TYPES.find(
        (t) => t.toLowerCase() === String(raw.type || "").trim().toLowerCase()
    );
    const startYear = sanitizeYear(raw.startYear);
    const isCurrent = Boolean(raw.isCurrent);
    const endYear = isCurrent ? "" : sanitizeYear(raw.endYear);
    const highlightsEn = sanitizeHighlightList(raw.highlights_en);
    const highlightsId = sanitizeHighlightList(raw.highlights_id);

    return {
        role_en: roleEn,
        role_id: roleId,
        org,
        type: matchedType || "Freelance",
        startYear,
        endYear,
        isCurrent,
        highlights_en: highlightsEn,
        highlights_id: highlightsId.length > 0 ? highlightsId : highlightsEn,
    };
};

const EXTRACTION_PROMPT = [
    "Extract ALL work, internship, freelance, or organization experiences from the provided document and return ONLY a valid JSON object.",
    'Return this exact JSON structure: { "experiences": [ ... ] }',
    "Each item in the experiences array must have:",
    '- "role_en": string (job title/role in English)',
    '- "role_id": string (job title/role in Indonesian)',
    '- "org": string (company, client, or organization name)',
    `- "type": one of ${EXPERIENCE_TYPES.map((t) => `"${t}"`).join(", ")}`,
    '- "startYear": string (4-digit year, e.g. "2024", or "" if unknown)',
    '- "endYear": string (4-digit year, or "" if ongoing/unknown)',
    '- "isCurrent": boolean (true if currently active / Present)',
    `- "highlights_en": array of up to ${MAX_HIGHLIGHTS} concise bullet points in English (max ${MAX_HIGHLIGHT_LEN} chars each)`,
    `- "highlights_id": array of up to ${MAX_HIGHLIGHTS} concise bullet points in Indonesian (max ${MAX_HIGHLIGHT_LEN} chars each)`,
].join("\n");

const normalizeExtractedList = (parsed) => {
    const rawList = Array.isArray(parsed)
        ? parsed
        : Array.isArray(parsed?.experiences)
            ? parsed.experiences
            : Array.isArray(parsed?.items)
                ? parsed.items
                : Array.isArray(parsed?.data)
                    ? parsed.data
                    : parsed && typeof parsed === "object"
                        ? [parsed]
                        : [];

    const normalized = rawList
        .map(normalizeExtractedExperience)
        .filter((item) => item.role_en || item.org);

    if (normalized.length === 0) {
        throw new Error("No experience entries detected in this document.");
    }
    return normalized;
};

/**
 * Check if an extracted experience already exists in the database list.
 */
export const isExperienceInDatabase = (candidate, existingExperiences = []) => {
    const cRole = sanitizeText(candidate?.role_en).toLowerCase();
    const cOrg = sanitizeText(candidate?.org).toLowerCase();
    const cStart = sanitizeYear(candidate?.startYear);

    return existingExperiences.some((existing) => {
        const eRoleEn = sanitizeText(existing?.role_en).toLowerCase();
        const eRoleId = sanitizeText(existing?.role_id).toLowerCase();
        const eOrg = sanitizeText(existing?.org).toLowerCase();
        const eStart = sanitizeYear(existing?.startYear);

        const roleMatch = Boolean(cRole) && (eRoleEn === cRole || eRoleId === cRole || eRoleEn.includes(cRole) || cRole.includes(eRoleEn));
        const orgMatch = !cOrg || !eOrg ? true : (eOrg === cOrg || eOrg.includes(cOrg) || cOrg.includes(eOrg));
        const yearMatch = !cStart || !eStart || eStart === cStart;

        return roleMatch && orgMatch && yearMatch;
    });
};

const extractPdfForGroq = async (file) => {
    const buffer = await file.arrayBuffer();
    const pdf = await pdfjs.getDocument({ data: buffer }).promise;
    const maxPages = Math.min(pdf.numPages, 5);
    const pageTexts = [];

    for (let i = 1; i <= maxPages; i++) {
        const page = await pdf.getPage(i);
        const content = await page.getTextContent();
        const line = content.items.map((item) => item.str).join(" ").trim();
        if (line) pageTexts.push(line);
    }

    const combinedText = pageTexts.join("\n").trim();
    if (combinedText.length >= 20) {
        return { text: combinedText, imageUrl: null };
    }

    // Fallback for scanned PDFs: render page 1 to JPEG for vision model
    const firstPage = await pdf.getPage(1);
    const viewport = firstPage.getViewport({ scale: 1.5 });
    const canvas = document.createElement("canvas");
    canvas.width = viewport.width;
    canvas.height = viewport.height;
    await firstPage.render({ canvasContext: canvas.getContext("2d"), viewport }).promise;
    return { text: "", imageUrl: canvas.toDataURL("image/jpeg", 0.9) };
};

const callGroqExtraction = async ({ apiKey, models, messages }) => {
    const parsed = await requestAiJson({
        apiKey,
        groqModels: models,
        groqMessages: messages,
        temperature: 0.15,
        timeoutMs: 20000,
    });
    return normalizeExtractedList(parsed);
};

const extractWithGroq = async ({ apiKey, file, isTextFile, isPDF }) => {
    if (isTextFile) {
        const textContent = (await file.text()).trim();
        if (!textContent) throw new Error("The attached text file is empty.");
        return callGroqExtraction({
            apiKey,
            models: GROQ_MODELS,
            messages: [
                { role: "system", content: EXTRACTION_PROMPT },
                { role: "user", content: `Document content:\n${textContent.slice(0, 20000)}` },
            ],
        });
    }

    let imageUrl = null;
    if (isPDF) {
        const pdfData = await extractPdfForGroq(file);
        if (pdfData.text) {
            return callGroqExtraction({
                apiKey,
                models: GROQ_MODELS,
                messages: [
                    { role: "system", content: EXTRACTION_PROMPT },
                    { role: "user", content: `Document content:\n${pdfData.text.slice(0, 20000)}` },
                ],
            });
        }
        imageUrl = pdfData.imageUrl;
    } else {
        imageUrl = await fileToDataUrl(file);
    }

    return callGroqExtraction({
        apiKey,
        models: GROQ_VISION_MODELS,
        messages: [
            {
                role: "user",
                content: [
                    { type: "text", text: EXTRACTION_PROMPT },
                    { type: "image_url", image_url: { url: imageUrl } },
                ],
            },
        ],
    });
};

/**
 * Extract structured experience fields from a PDF, image, or text file using Gemini or Groq.
 */
export const extractExperienceFromFile = async (file) => {
    if (!file) throw new Error("Please select a file first.");
    if (file.size > MAX_EXPERIENCE_FILE_SIZE) {
        throw new Error("File size exceeds 10MB limit.");
    }

    const mimeType = file.type || "";
    const isTextFile = mimeType.startsWith("text/") || /\.(txt|md)$/i.test(file.name);
    const isPDF = mimeType === "application/pdf" || /\.pdf$/i.test(file.name);
    const isImage = mimeType.startsWith("image/");

    if (!isTextFile && !isPDF && !isImage) {
        throw new Error("Unsupported file type. Use PDF, image, or TXT/MD.");
    }

    const apiKey = await resolveAiApiKey();
    if (!apiKey) {
        throw new Error("AI API key is required. Set it via AI Translate settings.");
    }

    if (apiKey.startsWith("gsk_")) {
        return extractWithGroq({ apiKey, file, isTextFile, isPDF });
    }

    const parts = [{ text: EXTRACTION_PROMPT }];
    if (isTextFile) {
        const textContent = (await file.text()).trim();
        if (!textContent) throw new Error("The attached text file is empty.");
        parts.push({ text: `Document content:\n${textContent.slice(0, 20000)}` });
    } else {
        const dataUrl = await fileToDataUrl(file);
        const commaIdx = dataUrl.indexOf(",");
        const base64Data = commaIdx >= 0 ? dataUrl.slice(commaIdx + 1) : dataUrl;
        parts.push({ inlineData: { mimeType: mimeType || "application/pdf", data: base64Data } });
    }

    const parsed = await requestAiJson({
        apiKey,
        geminiContents: [{ role: "user", parts }],
        temperature: 0.15,
        timeoutMs: 25000,
        disableThinking: false,
    });
    return normalizeExtractedList(parsed);
};
