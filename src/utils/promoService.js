import { doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "./firebase";

const PROMO_COLLECTION = "site_config";
const PROMO_DOC_ID = "promo_modal";
const DISMISS_PREFIX = "promo_modal_dismissed_";

const hashString = (input = "") => {
    let hash = 2166136261;
    for (let i = 0; i < input.length; i += 1) {
        hash ^= input.charCodeAt(i);
        hash = Math.imul(hash, 16777619);
    }
    return (hash >>> 0).toString(36);
};

export const getPromoContentKey = (config) => {
    if (!config) return "empty";
    const steps = Array.isArray(config.steps)
        ? config.steps.map((s) => ({
              title_en: s?.title_en || "",
              title_id: s?.title_id || "",
              desc_en: s?.desc_en || "",
              desc_id: s?.desc_id || "",
              image: s?.image || "",
          }))
        : [];
    const signature = JSON.stringify({
        imageMode: config.imageMode || "single",
        sharedImage: config.sharedImage || "",
        steps,
    });
    return `${config.version || 1}_${hashString(signature)}`;
};

export const fetchPromoConfig = async () => {
    const snap = await getDoc(doc(db, PROMO_COLLECTION, PROMO_DOC_ID));
    if (!snap.exists()) return null;
    return snap.data();
};

export const savePromoConfig = async (sanitized, { bumpVersion = false } = {}) => {
    const nextVersion = bumpVersion ? Date.now() : (Number(sanitized.version) || 1);
    const payload = {
        ...sanitized,
        version: nextVersion,
        updatedAt: new Date().toISOString(),
    };
    await setDoc(doc(db, PROMO_COLLECTION, PROMO_DOC_ID), payload, { merge: true });
    return payload;
};

export const isPromoDismissed = (key = "1") => {
    try {
        return sessionStorage.getItem(`${DISMISS_PREFIX}${key}`) === "1";
    } catch {
        return false;
    }
};

export const dismissPromo = (key = "1") => {
    try {
        sessionStorage.setItem(`${DISMISS_PREFIX}${key}`, "1");
    } catch {
        // Ignore storage quota/privacy mode errors
    }
};

