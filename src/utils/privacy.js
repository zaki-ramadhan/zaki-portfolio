/**
 * Mask each word by keeping the first and last character (e.g. "Imelda Putri" -> "I****a P***i").
 */
export const maskClientName = (name = "") => {
	const words = String(name).trim().split(/\s+/).filter(Boolean);
	if (words.length === 0) return "Client";
	return words
		.map((word) => {
			if (word.length <= 2) return `${word[0]}*`;
			if (word.length === 3) return `${word[0]}*${word[2]}`;
			const middleStars = "*".repeat(Math.min(word.length - 2, 4));
			return `${word[0]}${middleStars}${word[word.length - 1]}`;
		})
		.join(" ");
};

const PUBLIC_EMAIL_DOMAINS = new Set([
	"gmail.com",
	"yahoo.com",
	"yahoo.co.id",
	"outlook.com",
	"hotmail.com",
	"icloud.com",
	"live.com",
	"proton.me",
	"protonmail.com",
]);

const maskSegment = (segment = "") => {
	if (segment.length <= 2) return `${segment[0] || "*"}*`;
	if (segment.length <= 5) return `${segment.slice(0, 2)}${"*".repeat(segment.length - 2)}`;
	return `${segment.slice(0, 2)}${"*".repeat(Math.min(segment.length - 4, 4))}${segment.slice(-2)}`;
};

/**
 * Mask email local-part (2 start + 2 end for >=6 chars) and non-public domains.
 */
export const maskEmail = (email = "") => {
	const trimmed = String(email).trim();
	const atIdx = trimmed.indexOf("@");
	if (atIdx <= 0) return "";
	const local = trimmed.slice(0, atIdx);
	const domain = trimmed.slice(atIdx + 1).toLowerCase();
	const maskedLocal = maskSegment(local);

	if (PUBLIC_EMAIL_DOMAINS.has(domain)) {
		return `${maskedLocal}@${domain}`;
	}

	const dotIdx = domain.lastIndexOf(".");
	if (dotIdx <= 0) {
		return `${maskedLocal}@${maskSegment(domain)}`;
	}
	const domainName = domain.slice(0, dotIdx);
	const tld = domain.slice(dotIdx);
	const maskedDomain = domainName.length <= 2
		? `${domainName[0] || "*"}*`
		: `${domainName.slice(0, 2)}${"*".repeat(Math.min(Math.max(domainName.length - 2, 2), 4))}`;
	return `${maskedLocal}@${maskedDomain}${tld}`;
};

export const maskInlineEmails = (text = "") =>
	String(text).replace(/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi, "[redacted]");
