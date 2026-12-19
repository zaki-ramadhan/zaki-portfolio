import { doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "./firebase";

const SITE_CONFIG_COLLECTION = "site_config";
const CV_DOC_ID = "cv_settings";

export const fetchCvSettings = async () => {
    const snap = await getDoc(doc(db, SITE_CONFIG_COLLECTION, CV_DOC_ID));
    if (!snap.exists()) return { cvEnabled: true };
    const data = snap.data();
    return { cvEnabled: data?.cvEnabled !== false };
};

export const saveCvEnabled = async (enabled) => {
    const payload = {
        cvEnabled: Boolean(enabled),
        updatedAt: new Date().toISOString(),
    };
    await setDoc(doc(db, SITE_CONFIG_COLLECTION, CV_DOC_ID), payload, { merge: true });
    return payload;
};

