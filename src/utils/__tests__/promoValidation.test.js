import { describe, it, expect } from "vitest";
import { createDefaultPromoConfig, validatePromoConfig } from "../promoValidation";

describe("promoValidation", () => {
    it("requires at least 1 step and title/desc per step", () => {
        const empty = createDefaultPromoConfig();
        const result = validatePromoConfig(empty);

        expect(result.hasErrors).toBe(true);
        expect(result.errors.steps[0]).toEqual({
            title: "titleRequired",
            desc: "descRequired",
        });
    });

    it("fills missing locale fallback and sanitizes fields", () => {
        const result = validatePromoConfig({
            enabled: true,
            imageMode: "invalid_mode",
            sharedImage: " https://example.com/banner.webp ",
            version: 2,
            steps: [
                {
                    id: "step-1",
                    title_en: " <b>Special Offer</b> ",
                    title_id: "",
                    desc_en: "Get 20% off for your first project.",
                    desc_id: "",
                    image: "",
                },
            ],
        });

        expect(result.hasErrors).toBe(false);
        expect(result.sanitized.imageMode).toBe("single");
        expect(result.sanitized.sharedImage).toBe("https://example.com/banner.webp");
        expect(result.sanitized.steps[0].title_id).toBe("Special Offer");
        expect(result.sanitized.steps[0].desc_id).toBe("Get 20% off for your first project.");
    });
});

