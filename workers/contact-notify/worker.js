/**
 * Cloudflare Worker: Email notification relay (Resend) for Let's Talk contact form.
 * Required Secrets:
 *   RESEND_API_KEY, NOTIFY_TO_EMAIL
 * Optional Var:
 *   NOTIFY_FROM_EMAIL (defaults to "Portfolio Contact <onboarding@resend.dev>")
 *   ALLOWED_ORIGIN (comma-separated origins, or "*" for any)
 */

const buildCorsHeaders = (request, env) => {
    const reqOrigin = request.headers.get("Origin") || "";
    const allowed = String(env.ALLOWED_ORIGIN || "*")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
    const isWildcard = allowed.includes("*");
    const isAllowed = isWildcard || (reqOrigin && allowed.includes(reqOrigin));
    const allowOrigin = isWildcard ? "*" : isAllowed ? reqOrigin : allowed[0] || "";

    return {
        isAllowed,
        headers: {
            "Access-Control-Allow-Origin": allowOrigin,
            "Access-Control-Allow-Methods": "POST, OPTIONS",
            "Access-Control-Allow-Headers": "Content-Type",
        },
    };
};

const jsonResponse = (body, status, corsHeaders) =>
    new Response(JSON.stringify(body), {
        status,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
    });

const escapeHtml = (str = "") =>
    String(str)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");

const isValidPayload = (data) => {
    if (!data || typeof data !== "object") return false;
    const name = String(data.name || "").trim();
    const email = String(data.email || "").trim();
    const message = String(data.message || "").trim();

    if (name.length < 3 || name.length > 80) return false;
    if (email.length < 5 || email.length > 120 || !/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(email)) return false;
    if (message.length < 10 || message.length > 1000) return false;
    return true;
};

export default {
    async fetch(request, env) {
        const { isAllowed, headers: corsHeaders } = buildCorsHeaders(request, env);

        if (request.method === "OPTIONS") {
            return new Response(null, { status: 204, headers: corsHeaders });
        }
        if (!isAllowed) {
            return jsonResponse({ error: "Forbidden origin" }, 403, corsHeaders);
        }
        if (request.method !== "POST") {
            return jsonResponse({ error: "Method not allowed" }, 405, corsHeaders);
        }
        if (!env.RESEND_API_KEY || !env.NOTIFY_TO_EMAIL) {
            return jsonResponse({ error: "Email notifier not configured" }, 500, corsHeaders);
        }

        const body = await request.json().catch(() => null);
        if (!isValidPayload(body)) {
            return jsonResponse({ error: "Invalid payload" }, 400, corsHeaders);
        }

        const name = body.name.trim();
        const email = body.email.trim();
        const message = body.message.trim();

        const emailRes = await fetch("https://api.resend.com/emails", {
            method: "POST",
            headers: {
                Authorization: `Bearer ${env.RESEND_API_KEY}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                from: env.NOTIFY_FROM_EMAIL || "Portfolio Contact <onboarding@resend.dev>",
                to: [env.NOTIFY_TO_EMAIL],
                reply_to: email,
                subject: `New Portfolio Message from ${name}`,
                html: [
                    "<h3>New Message from Let's Talk</h3>",
                    `<p><strong>Name:</strong> ${escapeHtml(name)}</p>`,
                    `<p><strong>Email:</strong> ${escapeHtml(email)}</p>`,
                    `<p><strong>Message:</strong></p>`,
                    `<p style="white-space:pre-line">${escapeHtml(message)}</p>`,
                ].join(""),
            }),
        });

        if (!emailRes.ok) {
            return jsonResponse({ error: "Upstream email delivery failed" }, 502, corsHeaders);
        }

        return jsonResponse({ ok: true }, 200, corsHeaders);
    },
};
