import {
    Timestamp,
    addDoc,
    collection,
    deleteDoc,
    doc,
    getDoc,
    getDocs,
    orderBy,
    query,
    runTransaction,
    serverTimestamp,
    updateDoc,
    where,
    writeBatch,
} from "firebase/firestore";
import { db } from "./firebase";

const generateInviteToken = () => {
    const bytes = new Uint8Array(18);
    crypto.getRandomValues(bytes);
    return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
};

export const toTimestampMillis = (ts) => {
    if (!ts) return null;
    if (typeof ts.toMillis === "function") return ts.toMillis();
    const ms = new Date(ts).getTime();
    return Number.isFinite(ms) ? ms : null;
};

export const isTimestampExpired = (expiresAt) => {
    const ms = toTimestampMillis(expiresAt);
    return Boolean(ms && Date.now() > ms);
};

export const buildInviteUrl = (token) => {
    const base = import.meta.env.BASE_URL || "/";
    const normalizedBase = base.endsWith("/") ? base : `${base}/`;
    return `${window.location.origin}${normalizedBase}feedback/${token}`;
};

/**
 * Denormalize approved testimonial summary onto the project document for cards.
 */
export const syncProjectPreview = async (projectId) => {
    try {
        const q = query(
            collection(db, "projects", projectId, "testimonials"),
            orderBy("createdAt", "desc")
        );
        const snap = await getDocs(q);
        const approved = snap.docs
            .map((d) => d.data())
            .filter((item) => item.approved !== false);
        const latest = approved[0] || null;
        const avgRating = approved.length
            ? Math.round((approved.reduce((s, t) => s + (t.rating || 5), 0) / approved.length) * 10) / 10
            : null;

        await updateDoc(doc(db, "projects", projectId), {
            testimonialPreview: latest
                ? { name: latest.name, message: latest.message, rating: latest.rating }
                : null,
            testimonialCount: approved.length,
            testimonialAvgRating: avgRating,
        });
    } catch (err) {
        console.error("syncProjectPreview failed:", err);
    }
};

export const fetchProjectTestimonials = async (projectId) => {
    const q = query(
        collection(db, "projects", projectId, "testimonials"),
        orderBy("createdAt", "desc")
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
};

export const createAdminTestimonial = async (projectId, sanitized) => {
    const data = {
        ...sanitized,
        approved: true,
        source: "admin",
        createdAt: new Date().toISOString(),
    };
    await addDoc(collection(db, "projects", projectId, "testimonials"), data);
    await syncProjectPreview(projectId);
};

export const setTestimonialApproval = async (projectId, testimonialId, approved) => {
    await updateDoc(doc(db, "projects", projectId, "testimonials", testimonialId), {
        approved: Boolean(approved),
    });
    await syncProjectPreview(projectId);
};

export const deleteProjectTestimonial = async (projectId, testimonialId) => {
    await deleteDoc(doc(db, "projects", projectId, "testimonials", testimonialId));
    await syncProjectPreview(projectId);
};

export const fetchProjectInvites = async (projectId) => {
    const q = query(
        collection(db, "testimonial_invites"),
        where("projectId", "==", projectId)
    );
    const snap = await getDocs(q);
    return snap.docs
        .map((d) => ({ id: d.id, ...d.data() }))
        .sort((a, b) => String(b.createdAt || "").localeCompare(String(a.createdAt || "")));
};

export const createTestimonialInvite = async ({ projectId, projectTitle = "", expiryDays = 7 }) => {
    const token = generateInviteToken();
    const expiresAt = expiryDays > 0
        ? Timestamp.fromDate(new Date(Date.now() + expiryDays * 86400000))
        : null;

    const payload = {
        projectId,
        projectTitle: String(projectTitle || "").trim(),
        used: false,
        expiresAt,
        createdAt: new Date().toISOString(),
    };

    const existingSnap = await getDocs(
        query(collection(db, "testimonial_invites"), where("projectId", "==", projectId))
    );

    const batch = writeBatch(db);
    let replacedActive = false;
    existingSnap.docs.forEach((d) => {
        const data = d.data();
        if (!data.used) {
            if (!isTimestampExpired(data.expiresAt)) replacedActive = true;
            batch.delete(d.ref);
        }
    });
    batch.set(doc(db, "testimonial_invites", token), payload);
    await batch.commit();

    return { invite: { id: token, ...payload }, replacedActive };
};

export const revokeTestimonialInvite = async (token) => {
    await deleteDoc(doc(db, "testimonial_invites", token));
};

export const getFeedbackInviteContext = async (token) => {
    if (!token || !/^[a-f0-9]{16,64}$/i.test(token)) {
        return { status: "not_found" };
    }

    const inviteSnap = await getDoc(doc(db, "testimonial_invites", token));
    if (!inviteSnap.exists()) return { status: "not_found" };

    const invite = { id: inviteSnap.id, ...inviteSnap.data() };
    if (invite.used) return { status: "used", invite };
    if (isTimestampExpired(invite.expiresAt)) return { status: "expired", invite };

    let project = null;
    try {
        const projectSnap = await getDoc(doc(db, "projects", invite.projectId));
        if (projectSnap.exists()) {
            const p = projectSnap.data();
            project = {
                id: projectSnap.id,
                title: p.name_en || p.name_id || p.name || p.title || invite.projectTitle || "",
                name_en: p.name_en || p.name || p.title || invite.projectTitle || "",
                name_id: p.name_id || p.name || p.title || invite.projectTitle || "",
                desc_en: p.desc_en || p.desc || "",
                desc_id: p.desc_id || p.desc || "",
                thumbnail: p.preview || p.images?.[0] || p.image || p.thumbnail || "",
                category: p.category || "",
            };
        }
    } catch {
        project = { id: invite.projectId, title: invite.projectTitle || "" };
    }

    return { status: "ready", invite, project };
};

/**
 * Atomically mark the invite as used and create a pending client testimonial.
 */
export const submitClientTestimonial = async (token, sanitized) => {
    const inviteRef = doc(db, "testimonial_invites", token);

    await runTransaction(db, async (tx) => {
        const inviteSnap = await tx.get(inviteRef);
        if (!inviteSnap.exists()) {
            throw new Error("INVITE_NOT_FOUND");
        }
        const invite = inviteSnap.data();
        if (invite.used) {
            throw new Error("INVITE_USED");
        }
        if (isTimestampExpired(invite.expiresAt)) {
            throw new Error("INVITE_EXPIRED");
        }

        const testimonialRef = doc(collection(db, "projects", invite.projectId, "testimonials"));
        tx.update(inviteRef, {
            used: true,
            usedAt: serverTimestamp(),
        });
        tx.set(testimonialRef, {
            ...sanitized,
            approved: false,
            source: "client_invite",
            inviteToken: token,
            createdAt: new Date().toISOString(),
        });
    });
};

