import { doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "./firebase";

const PROMO_COLLECTION = "site_config";
const PROMO_DOC_ID = "promo_modal";
const DISMISS_PREFIX = "promo_modal_dismissed_v_";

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

export const isPromoDismissed = (version = 1) => {
    try {
        return localStorage.getItem(`${DISMISS_PREFIX}${version}`) === "1";
    } catch {
        return false;
    }
};

export const dismissPromo = (version = 1) => {
    try {
        localStorage.setItem(`${DISMISS_PREFIX}${version}`, "1");
    } catch {
        // Ignore storage quota/privacy mode errors
    }
};

