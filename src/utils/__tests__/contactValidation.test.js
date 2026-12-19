import { describe, it, expect } from "vitest";
import {
    sanitizeContactField,
    validateContactFieldKey,
    validateContactFormKeys,
} from "../contactValidation";

describe("contactValidation", () => {
    it("sanitizes HTML tags, control chars, and normalizes email", () => {
        expect(sanitizeContactField("name", "  <b>Zaki</b>\u0007  Ramadhan  ")).toBe("Zaki Ramadhan");
        expect(sanitizeContactField("email", "  Zaki@Example.ID\r\n ")).toBe("zaki@example.id");
    });

    it("validates name length bounds", () => {
        expect(validateContactFieldKey("name", "   ")).toBe("nameRequired");
        expect(validateContactFieldKey("name", "Al")).toBe("nameMin");
        expect(validateContactFieldKey("name", "A".repeat(81))).toBe("nameMax");
        expect(validateContactFieldKey("name", "Zaki Ramadhan")).toBe("");
    });

    it("validates email format, typos, and disposable domains", () => {
        expect(validateContactFieldKey("email", "")).toBe("emailRequired");
        expect(validateContactFieldKey("email", "invalid-email")).toBe("emailInvalid");
        expect(validateContactFieldKey("email", "user@gmial.com")).toBe("emailTypo");
        expect(validateContactFieldKey("email", "user@mailinator.com")).toBe("emailDisposable");
        expect(validateContactFieldKey("email", "zaki@company.co.id")).toBe("");
    });

    it("validates message length bounds and returns sanitized payload", () => {
        expect(validateContactFieldKey("message", "")).toBe("messageRequired");
        expect(validateContactFieldKey("message", "Halo")).toBe("messageMin");
        expect(validateContactFieldKey("message", "a".repeat(1001))).toBe("messageMax");

        const { errorKeys, sanitized } = validateContactFormKeys({
            name: "  Zaki  Ramadhan ",
            email: " Zaki@Company.COM ",
            message: "  <script>alert(1)</script>Hello, I want to collaborate on a web app!  ",
        });

        expect(errorKeys).toEqual({});
        expect(sanitized).toEqual({
            name: "Zaki Ramadhan",
            email: "zaki@company.com",
            message: "alert(1)Hello, I want to collaborate on a web app!",
        });
    });
});

