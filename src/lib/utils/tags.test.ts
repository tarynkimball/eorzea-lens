import { expect, test } from "vitest";
import { normalizeTag, parseTags, serializeTags } from "./tags";

test("parsing trims entries and keeps case", () => {
	expect(parseTags(" Sky , ,Blue Sea,")).toEqual(["Sky", "Blue Sea"]);
});

test("normalization trims and lowercases", () => {
	expect(normalizeTag(" Blue Sea ")).toBe("blue sea");
});

test("serialization keeps the first occurrence of each normalized tag", () => {
	expect(serializeTags([" Sun ", "Fog", "sun", ""])).toBe("sun,fog");
});
