/**
 * Cloudflare Worker: Signed Cloudinary asset deletion proxy for authenticated Firebase admins.
 * Required Secrets:
 *   CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET, FIREBASE_API_KEY
 * Optional Var:
 *   ALLOWED_ORIGIN (comma-separated origins, or "*" for any)
 */

const buildCorsHeaders = (request, env) => {
    const reqOrigin = request.headers.get("Origin") || "";
    const allowed = String(env.ALLOWED_ORIGIN || "*")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
    const allowOrigin = allowed.includes("*")
        ? "*"
        : allowed.includes(reqOrigin)
            ? reqOrigin
            : allowed[0] || "";

    return {
        "Access-Control-Allow-Origin": allowOrigin,
        "Access-Control-Allow-Methods": "POST, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type, Authorization",
    };
};

const jsonResponse = (body, status, corsHeaders) =>
    new Response(JSON.stringify(body), {
        status,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
    });

const verifyFirebaseAdmin = async (idToken, firebaseApiKey) => {
    if (!idToken || !firebaseApiKey) return false;
    const res = await fetch(
        `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(firebaseApiKey)}`,
        {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ idToken }),
        }
    );
    if (!res.ok) return false;
    const data = await res.json().catch(() => null);
    return Array.isArray(data?.users) && data.users.length > 0;
};

const parseCloudinaryUrl = (rawUrl, expectedCloud) => {
    try {
        const parsed = new URL(rawUrl);
        if (parsed.hostname !== "res.cloudinary.com") return null;
        const parts = parsed.pathname.split("/").filter(Boolean);
        // Expected: /<cloud_name>/<resource_type>/upload/(v1234/)?<public_id>.<ext>
        const cloudName = parts[0];
        const resourceType = parts[1];
        const uploadIdx = parts.indexOf("upload");
        if (cloudName !== expectedCloud || uploadIdx === -1) return null;
        if (!["image", "video", "raw"].includes(resourceType)) return null;

        let tail = parts.slice(uploadIdx + 1);
        if (tail[0] && /^v\d+$/.test(tail[0])) {
            tail = tail.slice(1);
        }
        if (tail.length === 0) return null;

        const joined = decodeURIComponent(tail.join("/"));
        const publicId = resourceType === "raw"
            ? joined
            : joined.replace(/\.[^/.]+$/, "");
        return publicId ? { resourceType, publicId } : null;
    } catch {
        return null;
    }
};

const sha1Hex = async (input) => {
    const bytes = new TextEncoder().encode(input);
    const digest = await crypto.subtle.digest("SHA-1", bytes);
    return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
};

const destroyAsset = async (asset, env) => {
    const timestamp = Math.floor(Date.now() / 1000);
    const signature = await sha1Hex(
        `public_id=${asset.publicId}&timestamp=${timestamp}${env.CLOUDINARY_API_SECRET}`
    );

    const form = new FormData();
    form.append("public_id", asset.publicId);
    form.append("timestamp", String(timestamp));
    form.append("api_key", env.CLOUDINARY_API_KEY);
    form.append("signature", signature);

    const res = await fetch(
        `https://api.cloudinary.com/v1_1/${env.CLOUDINARY_CLOUD_NAME}/${asset.resourceType}/destroy`,
        { method: "POST", body: form }
    );
    return res.json().catch(() => ({ result: "error" }));
};

export default {
    async fetch(request, env) {
        const corsHeaders = buildCorsHeaders(request, env);

        if (request.method === "OPTIONS") {
            return new Response(null, { status: 204, headers: corsHeaders });
        }
        if (request.method !== "POST") {
            return jsonResponse({ error: "Method not allowed" }, 405, corsHeaders);
        }

        const authHeader = request.headers.get("Authorization") || "";
        const idToken = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
        const isAuthorized = await verifyFirebaseAdmin(idToken, env.FIREBASE_API_KEY);
        if (!isAuthorized) {
            return jsonResponse({ error: "Unauthorized" }, 401, corsHeaders);
        }

        const body = await request.json().catch(() => ({}));
        const rawUrls = Array.isArray(body.urls) ? body.urls : body.url ? [body.url] : [];
        const uniqueUrls = Array.from(new Set(rawUrls.filter((u) => typeof u === "string" && u.trim())));
        const assets = uniqueUrls
            .map((u) => parseCloudinaryUrl(u, env.CLOUDINARY_CLOUD_NAME))
            .filter(Boolean);

        const results = await Promise.all(assets.map((asset) => destroyAsset(asset, env)));
        return jsonResponse({ deleted: results.length, results }, 200, corsHeaders);
    },
};

