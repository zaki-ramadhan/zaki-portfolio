import { describe, it, expect } from "vitest";
import {
    sanitizeText,
    sanitizeYear,
    formatExperiencePeriod,
    sortExperiencesNewest,
} from "../experienceValidation";

describe("experienceValidation", () => {
    it("sanitizes text and year values", () => {
        expect(sanitizeText("  <i>Frontend</i>\n  Dev  ")).toBe("Frontend Dev");
        expect(sanitizeYear("20ab26xyz")).toBe("2026");
    });

    it("formats experience period for EN and ID", () => {
        expect(formatExperiencePeriod({ startYear: "2024", isCurrent: true }, "en")).toBe("2024 - Present");
        expect(formatExperiencePeriod({ startYear: "2024", isCurrent: true }, "id")).toBe("2024 - Sekarang");
        expect(formatExperiencePeriod({ startYear: "2023", endYear: "2025", isCurrent: false }, "en")).toBe("2023 - 2025");
    });

    it("sorts current roles first, then newest end/start year", () => {
        const sorted = sortExperiencesNewest([
            { id: "old", startYear: "2021", endYear: "2022", isCurrent: false },
            { id: "current", startYear: "2024", isCurrent: true },
            { id: "recent", startYear: "2023", endYear: "2024", isCurrent: false },
        ]);
        expect(sorted.map((item) => item.id)).toEqual(["current", "recent", "old"]);
    });
});

