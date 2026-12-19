import { describe, it, expect } from "vitest";
import {
    validateEmailKey,
    validateTestimonialFieldKey,
    validateTestimonialFormKeys,
} from "../testimonialValidation";

describe("testimonialValidation", () => {
    it("allows optional email when not required", () => {
        expect(validateEmailKey("", { required: false })).toBe("");
        expect(validateEmailKey("", { required: true })).toBe("emailRequired");
    });

    it("clamps rating and validates testimonial fields", () => {
        expect(validateTestimonialFieldKey("name", "A")).toBe("nameMin");
        expect(validateTestimonialFieldKey("message", "Too short")).toBe("messageMin");
        expect(validateTestimonialFieldKey("rating", 10)).toBe("ratingInvalid");

        const { errorKeys, sanitized } = validateTestimonialFormKeys({
            name: "  Budi Santoso ",
            email: "",
            message: "Great collaboration and fast delivery!",
            rating: 5,
        });

        expect(errorKeys).toEqual({});
        expect(sanitized.name).toBe("Budi Santoso");
        expect(sanitized.rating).toBe(5);
    });
});

